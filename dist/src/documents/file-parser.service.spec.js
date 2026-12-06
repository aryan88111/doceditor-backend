"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const file_parser_service_1 = require("./file-parser.service");
describe('FileParserService', () => {
    let service;
    beforeEach(() => {
        service = new file_parser_service_1.FileParserService();
    });
    it('parses a .txt file into TipTap paragraphs', async () => {
        const file = {
            originalname: 'meeting-notes.txt',
            size: 32,
            buffer: Buffer.from('First paragraph.\n\nSecond paragraph.'),
        };
        const result = await service.parseToTipTapDoc(file);
        expect(result.title).toBe('meeting-notes');
        expect(result.content.type).toBe('doc');
        expect(result.content.content).toHaveLength(2);
        expect(result.content.content?.[0].content?.[0].text).toBe('First paragraph.');
    });
    it('parses a .md file preserving headings, bold, and bullet lists', async () => {
        const md = '# Project Plan\n\nThis is **bold** text.\n\n- Item A\n- Item B';
        const file = {
            originalname: 'project-plan.md',
            size: md.length,
            buffer: Buffer.from(md),
        };
        const result = await service.parseToTipTapDoc(file);
        expect(result.title).toBe('project-plan');
        const blocks = result.content.content ?? [];
        expect(blocks[0]).toMatchObject({
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: 'Project Plan' }],
        });
        expect(blocks[1]).toMatchObject({
            type: 'paragraph',
            content: [
                { type: 'text', text: 'This is ' },
                { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
                { type: 'text', text: ' text.' },
            ],
        });
        expect(blocks[2].type).toBe('bulletList');
        expect(blocks[2].content).toHaveLength(2);
    });
    it('rejects unsupported file extensions', async () => {
        const file = {
            originalname: 'malware.exe',
            size: 100,
            buffer: Buffer.from('binary'),
        };
        await expect(service.parseToTipTapDoc(file)).rejects.toThrow(common_1.BadRequestException);
    });
    it('rejects empty files', async () => {
        const file = {
            originalname: 'empty.txt',
            size: 0,
            buffer: Buffer.alloc(0),
        };
        await expect(service.parseToTipTapDoc(file)).rejects.toThrow(common_1.UnprocessableEntityException);
    });
});
//# sourceMappingURL=file-parser.service.spec.js.map