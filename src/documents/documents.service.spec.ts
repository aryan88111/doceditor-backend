import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ShareRole } from '@prisma/client';
import { DocumentsService } from './documents.service';
import { EffectiveRole, ShareRoleDto } from './dto/document.dto';
import { FileParserService } from './file-parser.service';

describe('DocumentsService RBAC & Sharing', () => {
  let service: DocumentsService;
  let prismaMock: {
    document: { findUnique: jest.Mock; update: jest.Mock; delete: jest.Mock };
    user: { findUnique: jest.Mock };
    documentShare: { upsert: jest.Mock; findUnique: jest.Mock; delete: jest.Mock };
  };

  const owner = { id: 'owner-1', email: 'alice@ajaia.dev', name: 'Alice' };
  const editor = { id: 'editor-1', email: 'bob@ajaia.dev', name: 'Bob' };
  const viewer = { id: 'viewer-1', email: 'carol@ajaia.dev', name: 'Carol' };
  const stranger = { id: 'stranger-1', email: 'eve@ajaia.dev', name: 'Eve' };

  const sampleDoc = {
    id: 'doc-1',
    title: 'Roadmap',
    content: { type: 'doc', content: [{ type: 'paragraph' }] },
    plainTextPreview: '',
    sourceFileName: null,
    ownerId: owner.id,
    owner,
    shares: [
      {
        id: 'share-1',
        documentId: 'doc-1',
        userId: editor.id,
        role: ShareRole.EDITOR,
        user: editor,
        createdAt: new Date(),
      },
      {
        id: 'share-2',
        documentId: 'doc-1',
        userId: viewer.id,
        role: ShareRole.VIEWER,
        user: viewer,
        createdAt: new Date(),
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    prismaMock = {
      document: {
        findUnique: jest.fn().mockResolvedValue(sampleDoc),
        update: jest.fn().mockResolvedValue({ ...sampleDoc, title: 'Updated' }),
        delete: jest.fn().mockResolvedValue(sampleDoc),
      },
      user: {
        findUnique: jest.fn(),
      },
      documentShare: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
    };
    service = new DocumentsService(prismaMock as never, new FileParserService());
  });

  it('returns OWNER role for document owner and VIEWER/EDITOR for shared users', async () => {
    const ownerRes = await service.findOne(owner.id, 'doc-1');
    const editorRes = await service.findOne(editor.id, 'doc-1');
    const viewerRes = await service.findOne(viewer.id, 'doc-1');

    expect(ownerRes.role).toBe(EffectiveRole.OWNER);
    expect(editorRes.role).toBe(EffectiveRole.EDITOR);
    expect(viewerRes.role).toBe(EffectiveRole.VIEWER);
  });

  it('denies access to users without ownership or share', async () => {
    await expect(service.findOne(stranger.id, 'doc-1')).rejects.toThrow(ForbiddenException);
  });

  it('blocks VIEWER from updating document but allows EDITOR', async () => {
    await expect(
      service.update(viewer.id, 'doc-1', { title: 'Hacked' }),
    ).rejects.toThrow(ForbiddenException);

    const updated = await service.update(editor.id, 'doc-1', { title: 'Updated' });
    expect(updated.title).toBe('Updated');
  });

  it('blocks non-owner from deleting or sharing document', async () => {
    await expect(service.remove(editor.id, 'doc-1')).rejects.toThrow(ForbiddenException);
    await expect(
      service.grantShare(editor.id, 'doc-1', {
        email: stranger.email,
        role: ShareRoleDto.VIEWER,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects self-share and unknown user email', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(owner);
    await expect(
      service.grantShare(owner.id, 'doc-1', {
        email: owner.email,
        role: ShareRoleDto.EDITOR,
      }),
    ).rejects.toThrow(BadRequestException);

    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.grantShare(owner.id, 'doc-1', {
        email: 'missing@ajaia.dev',
        role: ShareRoleDto.VIEWER,
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
