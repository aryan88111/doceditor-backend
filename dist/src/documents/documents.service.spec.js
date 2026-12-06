"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const documents_service_1 = require("./documents.service");
const document_dto_1 = require("./dto/document.dto");
const file_parser_service_1 = require("./file-parser.service");
describe('DocumentsService RBAC & Sharing', () => {
    let service;
    let prismaMock;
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
                role: client_1.ShareRole.EDITOR,
                user: editor,
                createdAt: new Date(),
            },
            {
                id: 'share-2',
                documentId: 'doc-1',
                userId: viewer.id,
                role: client_1.ShareRole.VIEWER,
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
        service = new documents_service_1.DocumentsService(prismaMock, new file_parser_service_1.FileParserService());
    });
    it('returns OWNER role for document owner and VIEWER/EDITOR for shared users', async () => {
        const ownerRes = await service.findOne(owner.id, 'doc-1');
        const editorRes = await service.findOne(editor.id, 'doc-1');
        const viewerRes = await service.findOne(viewer.id, 'doc-1');
        expect(ownerRes.role).toBe(document_dto_1.EffectiveRole.OWNER);
        expect(editorRes.role).toBe(document_dto_1.EffectiveRole.EDITOR);
        expect(viewerRes.role).toBe(document_dto_1.EffectiveRole.VIEWER);
    });
    it('denies access to users without ownership or share', async () => {
        await expect(service.findOne(stranger.id, 'doc-1')).rejects.toThrow(common_1.ForbiddenException);
    });
    it('blocks VIEWER from updating document but allows EDITOR', async () => {
        await expect(service.update(viewer.id, 'doc-1', { title: 'Hacked' })).rejects.toThrow(common_1.ForbiddenException);
        const updated = await service.update(editor.id, 'doc-1', { title: 'Updated' });
        expect(updated.title).toBe('Updated');
    });
    it('blocks non-owner from deleting or sharing document', async () => {
        await expect(service.remove(editor.id, 'doc-1')).rejects.toThrow(common_1.ForbiddenException);
        await expect(service.grantShare(editor.id, 'doc-1', {
            email: stranger.email,
            role: document_dto_1.ShareRoleDto.VIEWER,
        })).rejects.toThrow(common_1.ForbiddenException);
    });
    it('rejects self-share and unknown user email', async () => {
        prismaMock.user.findUnique.mockResolvedValueOnce(owner);
        await expect(service.grantShare(owner.id, 'doc-1', {
            email: owner.email,
            role: document_dto_1.ShareRoleDto.EDITOR,
        })).rejects.toThrow(common_1.BadRequestException);
        prismaMock.user.findUnique.mockResolvedValueOnce(null);
        await expect(service.grantShare(owner.id, 'doc-1', {
            email: 'missing@ajaia.dev',
            role: document_dto_1.ShareRoleDto.VIEWER,
        })).rejects.toThrow(common_1.NotFoundException);
    });
});
//# sourceMappingURL=documents.service.spec.js.map