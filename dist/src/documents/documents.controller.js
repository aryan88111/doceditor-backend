"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const path = require("path");
const current_user_decorator_1 = require("../auth/current-user.decorator");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const documents_service_1 = require("./documents.service");
const document_dto_1 = require("./dto/document.dto");
const file_parser_service_1 = require("./file-parser.service");
let DocumentsController = class DocumentsController {
    documentsService;
    constructor(documentsService) {
        this.documentsService = documentsService;
    }
    list(user, filter = document_dto_1.DocumentFilter.ALL) {
        return this.documentsService.list(user.id, filter);
    }
    create(user, dto) {
        return this.documentsService.create(user.id, dto);
    }
    importFile(user, file) {
        return this.documentsService.importFile(user.id, file);
    }
    findOne(user, id) {
        return this.documentsService.findOne(user.id, id);
    }
    update(user, id, dto) {
        return this.documentsService.update(user.id, id, dto);
    }
    remove(user, id) {
        return this.documentsService.remove(user.id, id);
    }
    listShares(user, id) {
        return this.documentsService.listShares(user.id, id);
    }
    grantShare(user, id, dto) {
        return this.documentsService.grantShare(user.id, id, dto);
    }
    revokeShare(user, id, targetUserId) {
        return this.documentsService.revokeShare(user.id, id, targetUserId);
    }
};
exports.DocumentsController = DocumentsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List documents accessible to current user', operationId: 'listDocuments' }),
    (0, swagger_1.ApiQuery)({ name: 'filter', enum: document_dto_1.DocumentFilter, required: false }),
    (0, swagger_1.ApiResponse)({ status: 200, type: [document_dto_1.DocumentListItemDto] }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('filter')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new document', operationId: 'createDocument' }),
    (0, swagger_1.ApiResponse)({ status: 201, type: document_dto_1.DocumentDetailDto }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, document_dto_1.CreateDocumentDto]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('import'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: { fileSize: file_parser_service_1.MAX_UPLOAD_BYTES },
        fileFilter: (_req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            if (!file_parser_service_1.ALLOWED_EXTENSIONS.has(ext)) {
                return cb(new common_1.BadRequestException(`Unsupported file type "${ext || 'unknown'}". Allowed types: .txt, .md, .docx`), false);
            }
            cb(null, true);
        },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'A .txt, .md, or .docx file (max 5 MB)',
                },
            },
        },
    }),
    (0, swagger_1.ApiOperation)({
        summary: 'Upload a .txt, .md, or .docx file and create an editable document',
        operationId: 'importDocument',
    }),
    (0, swagger_1.ApiResponse)({ status: 201, type: document_dto_1.DocumentDetailDto }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "importFile", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single document by ID', operationId: 'getDocument' }),
    (0, swagger_1.ApiResponse)({ status: 200, type: document_dto_1.DocumentDetailDto }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update document title or content', operationId: 'updateDocument' }),
    (0, swagger_1.ApiResponse)({ status: 200, type: document_dto_1.DocumentDetailDto }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, document_dto_1.UpdateDocumentDto]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a document (owner only)', operationId: 'deleteDocument' }),
    (0, swagger_1.ApiResponse)({ status: 204 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/shares'),
    (0, swagger_1.ApiOperation)({ summary: 'List collaborators on a document', operationId: 'listDocumentShares' }),
    (0, swagger_1.ApiResponse)({ status: 200, type: [document_dto_1.DocumentShareItemDto] }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "listShares", null);
__decorate([
    (0, common_1.Post)(':id/shares'),
    (0, swagger_1.ApiOperation)({ summary: 'Share a document with another user (owner only)', operationId: 'shareDocument' }),
    (0, swagger_1.ApiResponse)({ status: 201, type: document_dto_1.DocumentShareItemDto }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, document_dto_1.ShareDocumentDto]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "grantShare", null);
__decorate([
    (0, common_1.Delete)(':id/shares/:userId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Revoke a user access to a document (owner only)', operationId: 'revokeDocumentShare' }),
    (0, swagger_1.ApiResponse)({ status: 204 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('userId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "revokeShare", null);
exports.DocumentsController = DocumentsController = __decorate([
    (0, swagger_1.ApiTags)('documents'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('documents'),
    __metadata("design:paramtypes", [documents_service_1.DocumentsService])
], DocumentsController);
//# sourceMappingURL=documents.controller.js.map