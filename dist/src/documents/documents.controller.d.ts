import { AuthenticatedUser } from '../auth/current-user.decorator';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto, DocumentDetailDto, DocumentFilter, DocumentListItemDto, DocumentShareItemDto, ShareDocumentDto, UpdateDocumentDto } from './dto/document.dto';
export declare class DocumentsController {
    private readonly documentsService;
    constructor(documentsService: DocumentsService);
    list(user: AuthenticatedUser, filter?: DocumentFilter): Promise<DocumentListItemDto[]>;
    create(user: AuthenticatedUser, dto: CreateDocumentDto): Promise<DocumentDetailDto>;
    importFile(user: AuthenticatedUser, file: Express.Multer.File): Promise<DocumentDetailDto>;
    findOne(user: AuthenticatedUser, id: string): Promise<DocumentDetailDto>;
    update(user: AuthenticatedUser, id: string, dto: UpdateDocumentDto): Promise<DocumentDetailDto>;
    remove(user: AuthenticatedUser, id: string): Promise<void>;
    listShares(user: AuthenticatedUser, id: string): Promise<DocumentShareItemDto[]>;
    grantShare(user: AuthenticatedUser, id: string, dto: ShareDocumentDto): Promise<DocumentShareItemDto>;
    revokeShare(user: AuthenticatedUser, id: string, targetUserId: string): Promise<void>;
}
