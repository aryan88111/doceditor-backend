"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    const passwordHash = await bcrypt.hash('ajaia123', 10);
    const alice = await prisma.user.upsert({
        where: { email: 'alice@ajaia.dev' },
        update: {},
        create: {
            email: 'alice@ajaia.dev',
            name: 'Alice Chen',
            passwordHash,
        },
    });
    const bob = await prisma.user.upsert({
        where: { email: 'bob@ajaia.dev' },
        update: {},
        create: {
            email: 'bob@ajaia.dev',
            name: 'Bob Patel',
            passwordHash,
        },
    });
    const carol = await prisma.user.upsert({
        where: { email: 'carol@ajaia.dev' },
        update: {},
        create: {
            email: 'carol@ajaia.dev',
            name: 'Carol Rivera',
            passwordHash,
        },
    });
    const existingDocs = await prisma.document.count();
    if (existingDocs === 0) {
        const doc1 = await prisma.document.create({
            data: {
                title: 'Q2 Product Roadmap',
                ownerId: alice.id,
                plainTextPreview: 'Key priorities for Q2: Launch collaborative document editing, streamline onboarding, and ship file import.',
                content: {
                    type: 'doc',
                    content: [
                        {
                            type: 'heading',
                            attrs: { level: 1 },
                            content: [{ type: 'text', text: 'Q2 Product Roadmap' }],
                        },
                        {
                            type: 'paragraph',
                            content: [
                                { type: 'text', text: 'Key priorities for Q2: ' },
                                { type: 'text', marks: [{ type: 'bold' }], text: 'Launch collaborative document editing' },
                                { type: 'text', text: ', streamline onboarding, and ship ' },
                                { type: 'text', marks: [{ type: 'italic' }], text: 'file import' },
                                { type: 'text', text: '.' },
                            ],
                        },
                        {
                            type: 'heading',
                            attrs: { level: 2 },
                            content: [{ type: 'text', text: 'Core Deliverables' }],
                        },
                        {
                            type: 'bulletList',
                            content: [
                                {
                                    type: 'listItem',
                                    content: [
                                        {
                                            type: 'paragraph',
                                            content: [{ type: 'text', text: 'Rich-text editing with autosave' }],
                                        },
                                    ],
                                },
                                {
                                    type: 'listItem',
                                    content: [
                                        {
                                            type: 'paragraph',
                                            content: [{ type: 'text', text: 'Role-based document sharing (Editor & Viewer)' }],
                                        },
                                    ],
                                },
                                {
                                    type: 'listItem',
                                    content: [
                                        {
                                            type: 'paragraph',
                                            content: [{ type: 'text', text: 'Import from .txt, .md, and .docx' }],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            },
        });
        await prisma.documentShare.createMany({
            data: [
                { documentId: doc1.id, userId: bob.id, role: client_1.ShareRole.EDITOR },
                { documentId: doc1.id, userId: carol.id, role: client_1.ShareRole.VIEWER },
            ],
        });
        const doc2 = await prisma.document.create({
            data: {
                title: 'Engineering Architecture Notes',
                ownerId: bob.id,
                plainTextPreview: 'System architecture overview using React, Tailwind CSS, NestJS, Prisma ORM, and Hey API.',
                content: {
                    type: 'doc',
                    content: [
                        {
                            type: 'heading',
                            attrs: { level: 1 },
                            content: [{ type: 'text', text: 'Engineering Architecture Notes' }],
                        },
                        {
                            type: 'paragraph',
                            content: [
                                {
                                    type: 'text',
                                    text: 'System architecture overview using React, Tailwind CSS, NestJS, Prisma ORM, and OpenAPI Hey API.',
                                },
                            ],
                        },
                        {
                            type: 'orderedList',
                            content: [
                                {
                                    type: 'listItem',
                                    content: [
                                        {
                                            type: 'paragraph',
                                            content: [{ type: 'text', text: 'NestJS generates OpenAPI 3.0 specification' }],
                                        },
                                    ],
                                },
                                {
                                    type: 'listItem',
                                    content: [
                                        {
                                            type: 'paragraph',
                                            content: [{ type: 'text', text: 'Hey API generates strongly-typed frontend SDK' }],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            },
        });
        await prisma.documentShare.create({
            data: { documentId: doc2.id, userId: alice.id, role: client_1.ShareRole.EDITOR },
        });
        await prisma.document.create({
            data: {
                title: 'Personal Scratchpad',
                ownerId: alice.id,
                plainTextPreview: 'Private draft notes not yet shared with the team.',
                content: {
                    type: 'doc',
                    content: [
                        {
                            type: 'heading',
                            attrs: { level: 2 },
                            content: [{ type: 'text', text: 'Personal Scratchpad' }],
                        },
                        {
                            type: 'paragraph',
                            content: [{ type: 'text', text: 'Private draft notes not yet shared with the team.' }],
                        },
                    ],
                },
            },
        });
    }
    console.log('Seeded users: alice@ajaia.dev, bob@ajaia.dev, carol@ajaia.dev (password: ajaia123)');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map