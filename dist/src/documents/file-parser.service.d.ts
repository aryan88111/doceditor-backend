export interface TipTapNode {
    type: string;
    attrs?: Record<string, unknown>;
    marks?: Array<{
        type: string;
    }>;
    text?: string;
    content?: TipTapNode[];
}
export declare const EMPTY_TIPTAP_DOC: TipTapNode;
export declare const ALLOWED_EXTENSIONS: Set<string>;
export declare const MAX_UPLOAD_BYTES: number;
export declare class FileParserService {
    parseToTipTapDoc(file: Express.Multer.File): Promise<{
        title: string;
        content: TipTapNode;
    }>;
    plainTextToTipTap(text: string): TipTapNode;
    htmlToTipTap(html: string): TipTapNode;
    private parseListItems;
    private parseInlineHtml;
    private stripTags;
    private decodeEntities;
}
