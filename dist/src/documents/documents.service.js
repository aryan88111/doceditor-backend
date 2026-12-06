"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const document_dto_1 = require("./dto/document.dto");
const file_parser_service_1 = require("./file-parser.service");
let DocumentsService = class DocumentsService {
    prisma;
    fileParser;
    constructor(prisma, fileParser) {
        this.prisma = prisma;
        this.fileParser = fileParser;
    }
    async list(userId, filter = document_dto_1.DocumentFilter.ALL) {
        const where = filter === document_dto_1.DocumentFilter.OWNED
            ? { ownerId: userId }
            : filter === document_dto_1.DocumentFilter.SHARED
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
    async create(userId, dto) {
        const title = dto.title?.trim() || 'Untitled Document';
        const content = (dto.content ?? file_parser_service_1.EMPTY_TIPTAP_DOC);
        const plainTextPreview = this.extractPlainTextPreview(content);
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
        return this.toDetailDto(doc, document_dto_1.EffectiveRole.OWNER);
    }
    async importFile(userId, file) {
        const { title, content } = await this.fileParser.parseToTipTapDoc(file);
        const plainTextPreview = this.extractPlainTextPreview(content);
        const doc = await this.prisma.document.create({
            data: {
                title,
                content: content,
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
        return this.toDetailDto(doc, document_dto_1.EffectiveRole.OWNER);
    }
    async findOne(userId, documentId) {
        const { doc, role } = await this.getDocumentWithAccess(userId, documentId);
        return this.toDetailDto(doc, role);
    }
    async update(userId, documentId, dto) {
        const { role } = await this.getDocumentWithAccess(userId, documentId);
        if (role === document_dto_1.EffectiveRole.VIEWER) {
            throw new common_1.ForbiddenException('Viewers cannot edit this document');
        }
        const data = {};
        if (dto.title !== undefined) {
            const trimmed = dto.title.trim();
            data.title = trimmed.length > 0 ? trimmed : 'Untitled Document';
        }
        if (dto.content !== undefined) {
            data.content = dto.content;
            data.plainTextPreview = this.extractPlainTextPreview(dto.content);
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
    async remove(userId, documentId) {
        const { role } = await this.getDocumentWithAccess(userId, documentId);
        if (role !== document_dto_1.EffectiveRole.OWNER) {
            throw new common_1.ForbiddenException('Only the document owner can delete this document');
        }
        await this.prisma.document.delete({ where: { id: documentId } });
    }
    async listShares(userId, documentId) {
        const { doc } = await this.getDocumentWithAccess(userId, documentId);
        return doc.shares.map((s) => ({
            id: s.id,
            userId: s.userId,
            role: s.role,
            user: s.user,
            createdAt: s.createdAt.toISOString(),
        }));
    }
    async grantShare(userId, documentId, dto) {
        const { role } = await this.getDocumentWithAccess(userId, documentId);
        if (role !== document_dto_1.EffectiveRole.OWNER) {
            throw new common_1.ForbiddenException('Only the document owner can manage sharing');
        }
        const targetEmail = dto.email.trim().toLowerCase();
        const targetUser = await this.prisma.user.findUnique({
            where: { email: targetEmail },
            select: { id: true, email: true, name: true },
        });
        if (!targetUser) {
            throw new common_1.NotFoundException(`No user found with email "${targetEmail}"`);
        }
        if (targetUser.id === userId) {
            throw new common_1.BadRequestException('You already own this document');
        }
        const prismaRole = dto.role === document_dto_1.ShareRoleDto.VIEWER ? client_1.ShareRole.VIEWER : client_1.ShareRole.EDITOR;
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
            role: share.role,
            user: share.user,
            createdAt: share.createdAt.toISOString(),
        };
    }
    async revokeShare(userId, documentId, targetUserId) {
        const { role } = await this.getDocumentWithAccess(userId, documentId);
        if (role !== document_dto_1.EffectiveRole.OWNER) {
            throw new common_1.ForbiddenException('Only the document owner can revoke access');
        }
        const existing = await this.prisma.documentShare.findUnique({
            where: {
                documentId_userId: { documentId, userId: targetUserId },
            },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Share record not found');
        }
        await this.prisma.documentShare.delete({
            where: {
                documentId_userId: { documentId, userId: targetUserId },
            },
        });
    }
    async getDocumentWithAccess(userId, documentId) {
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
            throw new common_1.NotFoundException('Document not found');
        }
        const share = doc.shares.find((s) => s.userId === userId);
        if (doc.ownerId !== userId && !share) {
            throw new common_1.ForbiddenException('You do not have access to this document');
        }
        const role = this.resolveRole(userId, doc.ownerId, share?.role);
        return { doc, role };
    }
    resolveRole(userId, ownerId, shareRole) {
        if (ownerId === userId)
            return document_dto_1.EffectiveRole.OWNER;
        if (shareRole === client_1.ShareRole.VIEWER)
            return document_dto_1.EffectiveRole.VIEWER;
        return document_dto_1.EffectiveRole.EDITOR;
    }
    toDetailDto(doc, role) {
        return {
            id: doc.id,
            title: doc.title,
            content: (doc.content ?? file_parser_service_1.EMPTY_TIPTAP_DOC),
            plainTextPreview: doc.plainTextPreview,
            sourceFileName: doc.sourceFileName,
            role,
            owner: doc.owner,
            shareCount: doc.shares.length,
            shares: doc.shares.map((s) => ({
                id: s.id,
                userId: s.userId,
                role: s.role,
                user: s.user,
                createdAt: s.createdAt.toISOString(),
            })),
            createdAt: doc.createdAt.toISOString(),
            updatedAt: doc.updatedAt.toISOString(),
        };
    }
    extractPlainTextPreview(node, maxLen = 180) {
        if (!node)
            return '';
        const chunks = [];
        const walk = (n) => {
            if (chunks.join(' ').length >= maxLen)
                return;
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
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        file_parser_service_1.FileParserService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map