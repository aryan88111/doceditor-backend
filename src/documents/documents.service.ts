import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ShareRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateDocumentDto,
  DocumentDetailDto,
  DocumentFilter,
  DocumentListItemDto,
  DocumentShareItemDto,
  EffectiveRole,
  ShareDocumentDto,
  ShareRoleDto,
  UpdateDocumentDto,
} from './dto/document.dto';
import { EMPTY_TIPTAP_DOC, FileParserService, TipTapNode } from './file-parser.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileParser: FileParserService,
  ) {}

  async list(userId: string, filter: DocumentFilter = DocumentFilter.ALL): Promise<DocumentListItemDto[]> {
    const where: Prisma.DocumentWhereInput =
      filter === DocumentFilter.OWNED
        ? { ownerId: userId }
        : filter === DocumentFilter.SHARED
          ? { shares: { some: { userId } } }
          : {
              OR: [{ ownerId: userId }, { shares: { some: { userId } } }],
            };

    const docs = await this.prisma.document.findMany({
      where,
      include: {
        owner: { select: { id: true, email: true, name: true } },
        shares: { where: { userId }, select: { role: true } },
        _count: { select: { shares: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return docs.map((doc) => ({
      id: doc.id,
      title: doc.title,
      plainTextPreview: doc.plainTextPreview,
      sourceFileName: doc.sourceFileName,
      role: this.resolveRole(userId, doc.ownerId, doc.shares[0]?.role),
      owner: doc.owner,
      shareCount: doc._count.shares,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }));
  }

  async create(userId: string, dto: CreateDocumentDto): Promise<DocumentDetailDto> {
    const title = dto.title?.trim() || 'Untitled Document';
    const content = (dto.content ?? EMPTY_TIPTAP_DOC) as unknown as Prisma.InputJsonValue;
    const plainTextPreview = this.extractPlainTextPreview(content as unknown as TipTapNode);

    const doc = await this.prisma.document.create({
      data: {
        title,
        content,
        plainTextPreview,
        ownerId: userId,
      },
      include: {
        owner: { select: { id: true, email: true, name: true } },
        shares: {
          include: { user: { select: { id: true, email: true, name: true } } },
        },
      },
    });

    return this.toDetailDto(doc, EffectiveRole.OWNER);
  }

  async importFile(userId: string, file: Express.Multer.File): Promise<DocumentDetailDto> {
    const { title, content } = await this.fileParser.parseToTipTapDoc(file);
    const plainTextPreview = this.extractPlainTextPreview(content);

    const doc = await this.prisma.document.create({
      data: {
        title,
        content: content as unknown as Prisma.InputJsonValue,
        plainTextPreview,
        sourceFileName: file.originalname,
        ownerId: userId,
      },
      include: {
        owner: { select: { id: true, email: true, name: true } },
        shares: {
          include: { user: { select: { id: true, email: true, name: true } } },
        },
      },
    });

    return this.toDetailDto(doc, EffectiveRole.OWNER);
  }

  async findOne(userId: string, documentId: string): Promise<DocumentDetailDto> {
    const { doc, role } = await this.getDocumentWithAccess(userId, documentId);
    return this.toDetailDto(doc, role);
  }

  async update(
    userId: string,
    documentId: string,
    dto: UpdateDocumentDto,
  ): Promise<DocumentDetailDto> {
    const { role } = await this.getDocumentWithAccess(userId, documentId);
    if (role === EffectiveRole.VIEWER) {
      throw new ForbiddenException('Viewers cannot edit this document');
    }

    const data: Prisma.DocumentUpdateInput = {};
    if (dto.title !== undefined) {
      const trimmed = dto.title.trim();
      data.title = trimmed.length > 0 ? trimmed : 'Untitled Document';
    }
    if (dto.content !== undefined) {
      data.content = dto.content as unknown as Prisma.InputJsonValue;
      data.plainTextPreview = this.extractPlainTextPreview(dto.content as unknown as TipTapNode);
    }

    const updated = await this.prisma.document.update({
      where: { id: documentId },
      data,
      include: {
        owner: { select: { id: true, email: true, name: true } },
        shares: {
          include: { user: { select: { id: true, email: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return this.toDetailDto(updated, role);
  }

  async remove(userId: string, documentId: string): Promise<void> {
    const { role } = await this.getDocumentWithAccess(userId, documentId);
    if (role !== EffectiveRole.OWNER) {
      throw new ForbiddenException('Only the document owner can delete this document');
    }

    await this.prisma.document.delete({ where: { id: documentId } });
  }

  async listShares(userId: string, documentId: string): Promise<DocumentShareItemDto[]> {
    const { doc } = await this.getDocumentWithAccess(userId, documentId);
    return doc.shares.map((s) => ({
      id: s.id,
      userId: s.userId,
      role: s.role as unknown as ShareRoleDto,
      user: s.user,
      createdAt: s.createdAt.toISOString(),
    }));
  }

  async grantShare(
    userId: string,
    documentId: string,
    dto: ShareDocumentDto,
  ): Promise<DocumentShareItemDto> {
    const { role } = await this.getDocumentWithAccess(userId, documentId);
    if (role !== EffectiveRole.OWNER) {
      throw new ForbiddenException('Only the document owner can manage sharing');
    }

    const targetEmail = dto.email.trim().toLowerCase();
    const targetUser = await this.prisma.user.findUnique({
      where: { email: targetEmail },
      select: { id: true, email: true, name: true },
    });

    if (!targetUser) {
      throw new NotFoundException(`No user found with email "${targetEmail}"`);
    }

    if (targetUser.id === userId) {
      throw new BadRequestException('You already own this document');
    }

    const prismaRole = dto.role === ShareRoleDto.VIEWER ? ShareRole.VIEWER : ShareRole.EDITOR;

    const share = await this.prisma.documentShare.upsert({
      where: {
        documentId_userId: {
          documentId,
          userId: targetUser.id,
        },
      },
      update: { role: prismaRole },
      create: {
        documentId,
        userId: targetUser.id,
        role: prismaRole,
      },
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
    });

    return {
      id: share.id,
      userId: share.userId,
      role: share.role as unknown as ShareRoleDto,
      user: share.user,
      createdAt: share.createdAt.toISOString(),
    };
  }

  async revokeShare(userId: string, documentId: string, targetUserId: string): Promise<void> {
    const { role } = await this.getDocumentWithAccess(userId, documentId);
    if (role !== EffectiveRole.OWNER) {
      throw new ForbiddenException('Only the document owner can revoke access');
    }

    const existing = await this.prisma.documentShare.findUnique({
      where: {
        documentId_userId: { documentId, userId: targetUserId },
      },
    });
    if (!existing) {
      throw new NotFoundException('Share record not found');
    }

    await this.prisma.documentShare.delete({
      where: {
        documentId_userId: { documentId, userId: targetUserId },
      },
    });
  }

  private async getDocumentWithAccess(userId: string, documentId: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: {
        owner: { select: { id: true, email: true, name: true } },
        shares: {
          include: { user: { select: { id: true, email: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!doc) {
      throw new NotFoundException('Document not found');
    }

    const share = doc.shares.find((s) => s.userId === userId);
    if (doc.ownerId !== userId && !share) {
      throw new ForbiddenException('You do not have access to this document');
    }

    const role = this.resolveRole(userId, doc.ownerId, share?.role);
    return { doc, role };
  }

  private resolveRole(userId: string, ownerId: string, shareRole?: ShareRole): EffectiveRole {
    if (ownerId === userId) return EffectiveRole.OWNER;
    if (shareRole === ShareRole.VIEWER) return EffectiveRole.VIEWER;
    return EffectiveRole.EDITOR;
  }

  private toDetailDto(
    doc: {
      id: string;
      title: string;
      content: Prisma.JsonValue;
      plainTextPreview: string;
      sourceFileName: string | null;
      owner: { id: string; email: string; name: string };
      shares: Array<{
        id: string;
        userId: string;
        role: ShareRole;
        user: { id: string; email: string; name: string };
        createdAt: Date;
      }>;
      createdAt: Date;
      updatedAt: Date;
    },
    role: EffectiveRole,
  ): DocumentDetailDto {
    return {
      id: doc.id,
      title: doc.title,
      content: (doc.content ?? EMPTY_TIPTAP_DOC) as Record<string, unknown>,
      plainTextPreview: doc.plainTextPreview,
      sourceFileName: doc.sourceFileName,
      role,
      owner: doc.owner,
      shareCount: doc.shares.length,
      shares: doc.shares.map((s) => ({
        id: s.id,
        userId: s.userId,
        role: s.role as unknown as ShareRoleDto,
        user: s.user,
        createdAt: s.createdAt.toISOString(),
      })),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  extractPlainTextPreview(node: TipTapNode | null | undefined, maxLen = 180): string {
    if (!node) return '';
    const chunks: string[] = [];

    const walk = (n: TipTapNode) => {
      if (chunks.join(' ').length >= maxLen) return;
      if (n.text) {
        chunks.push(n.text);
      }
      if (Array.isArray(n.content)) {
        for (const child of n.content) {
          walk(child);
        }
      }
    };

    walk(node);
    const joined = chunks.join(' ').replace(/\s+/g, ' ').trim();
    return joined.length > maxLen ? `${joined.slice(0, maxLen).trim()}...` : joined;
  }
}
