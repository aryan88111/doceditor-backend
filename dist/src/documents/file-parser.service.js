"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileParserService = exports.MAX_UPLOAD_BYTES = exports.ALLOWED_EXTENSIONS = exports.EMPTY_TIPTAP_DOC = void 0;
const common_1 = require("@nestjs/common");
const mammoth = require("mammoth");
const marked_1 = require("marked");
const path = require("path");
exports.EMPTY_TIPTAP_DOC = {
    type: 'doc',
    content: [{ type: 'paragraph' }],
};
exports.ALLOWED_EXTENSIONS = new Set(['.txt', '.md', '.docx']);
exports.MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
let FileParserService = class FileParserService {
    async parseToTipTapDoc(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('No file uploaded');
        }
        if (file.size === 0) {
            throw new common_1.UnprocessableEntityException('Uploaded file is empty');
        }
        const ext = path.extname(file.originalname).toLowerCase();
        if (!exports.ALLOWED_EXTENSIONS.has(ext)) {
            throw new common_1.BadRequestException(`Unsupported file type "${ext || 'unknown'}". Allowed types: .txt, .md, .docx`);
        }
        const rawBaseName = path.basename(file.originalname, path.extname(file.originalname)).trim();
        const title = (rawBaseName || 'Imported Document').slice(0, 200);
        try {
            if (ext === '.txt') {
                const text = file.buffer.toString('utf-8');
                return { title, content: this.plainTextToTipTap(text) };
            }
            if (ext === '.md') {
                const markdown = file.buffer.toString('utf-8');
                const html = await marked_1.marked.parse(markdown, { async: true });
                return { title, content: this.htmlToTipTap(html) };
            }
            const result = await mammoth.convertToHtml({ buffer: file.buffer });
            return { title, content: this.htmlToTipTap(result.value) };
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException || error instanceof common_1.UnprocessableEntityException) {
                throw error;
            }
            throw new common_1.UnprocessableEntityException(`Could not parse ${ext} file. Ensure it is a valid, uncorrupted document.`);
        }
    }
    plainTextToTipTap(text) {
        const normalized = text.replace(/\r\n/g, '\n').trim();
        if (!normalized) {
            return exports.EMPTY_TIPTAP_DOC;
        }
        const paragraphs = normalized.split(/\n{2,}/);
        const content = paragraphs.map((para) => {
            const lines = para.split('\n');
            const inlineNodes = [];
            lines.forEach((line, idx) => {
                if (line.length > 0) {
                    inlineNodes.push({ type: 'text', text: line });
                }
                if (idx < lines.length - 1) {
                    inlineNodes.push({ type: 'hardBreak' });
                }
            });
            return inlineNodes.length > 0
                ? { type: 'paragraph', content: inlineNodes }
                : { type: 'paragraph' };
        });
        return { type: 'doc', content };
    }
    htmlToTipTap(html) {
        const cleaned = html.trim();
        if (!cleaned) {
            return exports.EMPTY_TIPTAP_DOC;
        }
        const blocks = [];
        const blockRegex = /<(h[1-6]|p|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;
        let match;
        let lastIndex = 0;
        while ((match = blockRegex.exec(cleaned)) !== null) {
            const tag = match[1].toLowerCase();
            const inner = match[2];
            lastIndex = blockRegex.lastIndex;
            if (tag.startsWith('h')) {
                const level = Math.min(3, Math.max(1, parseInt(tag.slice(1), 10) || 1));
                const inline = this.parseInlineHtml(inner);
                blocks.push({
                    type: 'heading',
                    attrs: { level },
                    ...(inline.length > 0 ? { content: inline } : {}),
                });
            }
            else if (tag === 'p') {
                const inline = this.parseInlineHtml(inner);
                blocks.push(inline.length > 0 ? { type: 'paragraph', content: inline } : { type: 'paragraph' });
            }
            else if (tag === 'ul' || tag === 'ol') {
                const listItems = this.parseListItems(inner);
                if (listItems.length > 0) {
                    blocks.push({
                        type: tag === 'ul' ? 'bulletList' : 'orderedList',
                        content: listItems,
                    });
                }
            }
        }
        if (blocks.length === 0) {
            const plain = this.stripTags(cleaned);
            return this.plainTextToTipTap(plain);
        }
        if (lastIndex < cleaned.length) {
            const trailing = this.stripTags(cleaned.slice(lastIndex)).trim();
            if (trailing) {
                blocks.push({ type: 'paragraph', content: [{ type: 'text', text: trailing }] });
            }
        }
        return { type: 'doc', content: blocks };
    }
    parseListItems(listHtml) {
        const items = [];
        const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
        let match;
        while ((match = liRegex.exec(listHtml)) !== null) {
            const inline = this.parseInlineHtml(match[1]);
            items.push({
                type: 'listItem',
                content: [
                    inline.length > 0
                        ? { type: 'paragraph', content: inline }
                        : { type: 'paragraph' },
                ],
            });
        }
        return items;
    }
    parseInlineHtml(html) {
        const nodes = [];
        const tokenRegex = /(<\/?(?:strong|b|em|i|u|br)\b[^>]*\/?>)/gi;
        const parts = html.split(tokenRegex);
        const activeMarks = new Set();
        for (const part of parts) {
            if (!part)
                continue;
            const lower = part.toLowerCase();
            if (/^<br\s*\/?>$/i.test(lower)) {
                nodes.push({ type: 'hardBreak' });
                continue;
            }
            if (/^<(strong|b)\b/i.test(lower)) {
                activeMarks.add('bold');
                continue;
            }
            if (/^<\/(strong|b)>$/i.test(lower)) {
                activeMarks.delete('bold');
                continue;
            }
            if (/^<(em|i)\b/i.test(lower)) {
                activeMarks.add('italic');
                continue;
            }
            if (/^<\/(em|i)>$/i.test(lower)) {
                activeMarks.delete('italic');
                continue;
            }
            if (/^<u\b/i.test(lower)) {
                activeMarks.add('underline');
                continue;
            }
            if (/^<\/u>$/i.test(lower)) {
                activeMarks.delete('underline');
                continue;
            }
            const text = this.decodeEntities(this.stripTags(part));
            if (text.length > 0) {
                const node = { type: 'text', text };
                if (activeMarks.size > 0) {
                    node.marks = Array.from(activeMarks).map((type) => ({ type }));
                }
                nodes.push(node);
            }
        }
        return nodes;
    }
    stripTags(input) {
        return input.replace(/<[^>]+>/g, '');
    }
    decodeEntities(input) {
        return input
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&nbsp;/g, ' ');
    }
};
exports.FileParserService = FileParserService;
exports.FileParserService = FileParserService = __decorate([
    (0, common_1.Injectable)()
], FileParserService);
//# sourceMappingURL=file-parser.service.js.map