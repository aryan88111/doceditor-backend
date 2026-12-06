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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentDetailDto = exports.DocumentListItemDto = exports.DocumentShareItemDto = exports.ShareDocumentDto = exports.UpdateDocumentDto = exports.CreateDocumentDto = exports.DocumentFilter = exports.ShareRoleDto = exports.EffectiveRole = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const auth_dto_1 = require("../../auth/dto/auth.dto");
var EffectiveRole;
(function (EffectiveRole) {
    EffectiveRole["OWNER"] = "OWNER";
    EffectiveRole["EDITOR"] = "EDITOR";
    EffectiveRole["VIEWER"] = "VIEWER";
})(EffectiveRole || (exports.EffectiveRole = EffectiveRole = {}));
var ShareRoleDto;
(function (ShareRoleDto) {
    ShareRoleDto["VIEWER"] = "VIEWER";
    ShareRoleDto["EDITOR"] = "EDITOR";
})(ShareRoleDto || (exports.ShareRoleDto = ShareRoleDto = {}));
var DocumentFilter;
(function (DocumentFilter) {
    DocumentFilter["ALL"] = "all";
    DocumentFilter["OWNED"] = "owned";
    DocumentFilter["SHARED"] = "shared";
})(DocumentFilter || (exports.DocumentFilter = DocumentFilter = {}));
class CreateDocumentDto {
    title;
    content;
}
exports.CreateDocumentDto = CreateDocumentDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Untitled Document', maxLength: 200 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], CreateDocumentDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'TipTap ProseMirror JSON document',
        type: 'object',
        additionalProperties: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateDocumentDto.prototype, "content", void 0);
class UpdateDocumentDto {
    title;
    content;
}
exports.UpdateDocumentDto = UpdateDocumentDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Updated Roadmap', maxLength: 200 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], UpdateDocumentDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'TipTap ProseMirror JSON document',
        type: 'object',
        additionalProperties: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], UpdateDocumentDto.prototype, "content", void 0);
class ShareDocumentDto {
    email;
    role;
}
exports.ShareDocumentDto = ShareDocumentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'bob@ajaia.dev' }),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], ShareDocumentDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ShareRoleDto, example: ShareRoleDto.EDITOR }),
    (0, class_validator_1.IsEnum)(ShareRoleDto),
    __metadata("design:type", String)
], ShareDocumentDto.prototype, "role", void 0);
class DocumentShareItemDto {
    id;
    userId;
    role;
    user;
    createdAt;
}
exports.DocumentShareItemDto = DocumentShareItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentShareItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentShareItemDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ShareRoleDto }),
    __metadata("design:type", String)
], DocumentShareItemDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: auth_dto_1.UserProfileDto }),
    __metadata("design:type", auth_dto_1.UserProfileDto)
], DocumentShareItemDto.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentShareItemDto.prototype, "createdAt", void 0);
class DocumentListItemDto {
    id;
    title;
    plainTextPreview;
    sourceFileName;
    role;
    owner;
    shareCount;
    createdAt;
    updatedAt;
}
exports.DocumentListItemDto = DocumentListItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentListItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentListItemDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentListItemDto.prototype, "plainTextPreview", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: String, nullable: true }),
    __metadata("design:type", Object)
], DocumentListItemDto.prototype, "sourceFileName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: EffectiveRole }),
    __metadata("design:type", String)
], DocumentListItemDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: auth_dto_1.UserProfileDto }),
    __metadata("design:type", auth_dto_1.UserProfileDto)
], DocumentListItemDto.prototype, "owner", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DocumentListItemDto.prototype, "shareCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentListItemDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DocumentListItemDto.prototype, "updatedAt", void 0);
class DocumentDetailDto extends DocumentListItemDto {
    content;
    shares;
}
exports.DocumentDetailDto = DocumentDetailDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'TipTap ProseMirror JSON document',
        type: 'object',
        additionalProperties: true,
    }),
    __metadata("design:type", Object)
], DocumentDetailDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [DocumentShareItemDto] }),
    __metadata("design:type", Array)
], DocumentDetailDto.prototype, "shares", void 0);
//# sourceMappingURL=document.dto.js.map