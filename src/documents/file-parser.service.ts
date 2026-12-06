import {
  BadRequestException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import * as mammoth from 'mammoth';
import { marked } from 'marked';
import * as path from 'path';

export interface TipTapNode {
  type: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type: string }>;
  text?: string;
  content?: TipTapNode[];
}

export const EMPTY_TIPTAP_DOC: TipTapNode = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
};

export const ALLOWED_EXTENSIONS = new Set(['.txt', '.md', '.docx']);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class FileParserService {
  async parseToTipTapDoc(file: Express.Multer.File): Promise<{
    title: string;
    content: TipTapNode;
  }> {
    if (!file || !file.buffer) {
      throw new BadRequestException('No file uploaded');
    }

    if (file.size === 0) {
      throw new UnprocessableEntityException('Uploaded file is empty');
    }

    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      throw new BadRequestException(
        `Unsupported file type "${ext || 'unknown'}". Allowed types: .txt, .md, .docx`,
      );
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
        const html = await marked.parse(markdown, { async: true });
        return { title, content: this.htmlToTipTap(html) };
      }

      // .docx
      const result = await mammoth.convertToHtml({ buffer: file.buffer });
      return { title, content: this.htmlToTipTap(result.value) };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof UnprocessableEntityException) {
        throw error;
      }
      throw new UnprocessableEntityException(
        `Could not parse ${ext} file. Ensure it is a valid, uncorrupted document.`,
      );
    }
  }

  plainTextToTipTap(text: string): TipTapNode {
    const normalized = text.replace(/\r\n/g, '\n').trim();
    if (!normalized) {
      return EMPTY_TIPTAP_DOC;
    }

    const paragraphs = normalized.split(/\n{2,}/);
    const content: TipTapNode[] = paragraphs.map((para) => {
      const lines = para.split('\n');
      const inlineNodes: TipTapNode[] = [];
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

  /**
   * Lightweight HTML-to-TipTap JSON converter supporting headings (h1-h3),
   * paragraphs, bullet/ordered lists, and bold/italic/underline marks.
   */
  htmlToTipTap(html: string): TipTapNode {
    const cleaned = html.trim();
    if (!cleaned) {
      return EMPTY_TIPTAP_DOC;
    }

    const blocks: TipTapNode[] = [];
    const blockRegex = /<(h[1-6]|p|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    let match: RegExpExecArray | null;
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
      } else if (tag === 'p') {
        const inline = this.parseInlineHtml(inner);
        blocks.push(inline.length > 0 ? { type: 'paragraph', content: inline } : { type: 'paragraph' });
      } else if (tag === 'ul' || tag === 'ol') {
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
      // Fallback if HTML had no standard block tags
      const plain = this.stripTags(cleaned);
      return this.plainTextToTipTap(plain);
    }

    // Handle trailing bare text if any
    if (lastIndex < cleaned.length) {
      const trailing = this.stripTags(cleaned.slice(lastIndex)).trim();
      if (trailing) {
        blocks.push({ type: 'paragraph', content: [{ type: 'text', text: trailing }] });
      }
    }

    return { type: 'doc', content: blocks };
  }

  private parseListItems(listHtml: string): TipTapNode[] {
    const items: TipTapNode[] = [];
    const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
    let match: RegExpExecArray | null;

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

  private parseInlineHtml(html: string): TipTapNode[] {
    const nodes: TipTapNode[] = [];
    const tokenRegex = /(<\/?(?:strong|b|em|i|u|br)\b[^>]*\/?>)/gi;
    const parts = html.split(tokenRegex);
    const activeMarks = new Set<string>();

    for (const part of parts) {
      if (!part) continue;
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
        const node: TipTapNode = { type: 'text', text };
        if (activeMarks.size > 0) {
          node.marks = Array.from(activeMarks).map((type) => ({ type }));
        }
        nodes.push(node);
      }
    }

    return nodes;
  }

  private stripTags(input: string): string {
    return input.replace(/<[^>]+>/g, '');
  }

  private decodeEntities(input: string): string {
    return input
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
  }
}
