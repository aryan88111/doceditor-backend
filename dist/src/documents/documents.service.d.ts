import { PrismaService } from '../prisma/prisma.service';
import { CreateDocumentDto, DocumentDetailDto, DocumentFilter, DocumentListItemDto, DocumentShareItemDto, ShareDocumentDto, UpdateDocumentDto } from './dto/document.dto';
import { FileParserService, TipTapNode } from './file-parser.service';
export declare class DocumentsService {
    private readonly prisma;
    private readonly fileParser;
    constructor(prisma: PrismaService, fileParser: FileParserService);
    list(userId: string, filter?: DocumentFilter): Promise<DocumentListItemDto[]>;
    create(userId: string, dto: CreateDocumentDto): Promise<DocumentDetailDto>;
    importFile(userId: string, file: Express.Multer.File): Promise<DocumentDetailDto>;
    findOne(userId: string, documentId: string): Promise<DocumentDetailDto>;
    update(userId: string, documentId: string, dto: UpdateDocumentDto): Promise<DocumentDetailDto>;
    remove(userId: string, documentId: string): Promise<void>;
    listShares(userId: string, documentId: string): Promise<DocumentShareItemDto[]>;
    grantShare(userId: string, documentId: string, dto: ShareDocumentDto): Promise<DocumentShareItemDto>;
    revokeShare(userId: string, documentId: string, targetUserId: string): Promise<void>;
    private getDocumentWithAccess;
    private resolveRole;
    private toDetailDto;
    extractPlainTextPreview(node: TipTapNode | null | undefined, maxLen?: number): string;
}
