import { UserProfileDto } from '../../auth/dto/auth.dto';
export declare enum EffectiveRole {
    OWNER = "OWNER",
    EDITOR = "EDITOR",
    VIEWER = "VIEWER"
}
export declare enum ShareRoleDto {
    VIEWER = "VIEWER",
    EDITOR = "EDITOR"
}
export declare enum DocumentFilter {
    ALL = "all",
    OWNED = "owned",
    SHARED = "shared"
}
export declare class CreateDocumentDto {
    title?: string;
    content?: Record<string, unknown>;
}
export declare class UpdateDocumentDto {
    title?: string;
    content?: Record<string, unknown>;
}
export declare class ShareDocumentDto {
    email: string;
    role: ShareRoleDto;
}
export declare class DocumentShareItemDto {
    id: string;
    userId: string;
    role: ShareRoleDto;
    user: UserProfileDto;
    createdAt: string;
}
export declare class DocumentListItemDto {
    id: string;
    title: string;
    plainTextPreview: string;
    sourceFileName: string | null;
    role: EffectiveRole;
    owner: UserProfileDto;
    shareCount: number;
    createdAt: string;
    updatedAt: string;
}
export declare class DocumentDetailDto extends DocumentListItemDto {
    content: Record<string, unknown>;
    shares: DocumentShareItemDto[];
}
