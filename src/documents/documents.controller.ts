import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import * as path from 'path';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocumentsService } from './documents.service';
import {
  CreateDocumentDto,
  DocumentDetailDto,
  DocumentFilter,
  DocumentListItemDto,
  DocumentShareItemDto,
  ShareDocumentDto,
  UpdateDocumentDto,
} from './dto/document.dto';
import { ALLOWED_EXTENSIONS, MAX_UPLOAD_BYTES } from './file-parser.service';

@ApiTags('documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  @ApiOperation({ summary: 'List documents accessible to current user', operationId: 'listDocuments' })
  @ApiQuery({ name: 'filter', enum: DocumentFilter, required: false })
  @ApiResponse({ status: 200, type: [DocumentListItemDto] })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('filter') filter: DocumentFilter = DocumentFilter.ALL,
  ): Promise<DocumentListItemDto[]> {
    return this.documentsService.list(user.id, filter);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new document', operationId: 'createDocument' })
  @ApiResponse({ status: 201, type: DocumentDetailDto })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDocumentDto,
  ): Promise<DocumentDetailDto> {
    return this.documentsService.create(user.id, dto);
  }

  @Post('import')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_UPLOAD_BYTES },
      fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          return cb(
            new BadRequestException(
              `Unsupported file type "${ext || 'unknown'}". Allowed types: .txt, .md, .docx`,
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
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
  })
  @ApiOperation({
    summary: 'Upload a .txt, .md, or .docx file and create an editable document',
    operationId: 'importDocument',
  })
  @ApiResponse({ status: 201, type: DocumentDetailDto })
  importFile(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<DocumentDetailDto> {
    return this.documentsService.importFile(user.id, file);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single document by ID', operationId: 'getDocument' })
  @ApiResponse({ status: 200, type: DocumentDetailDto })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<DocumentDetailDto> {
    return this.documentsService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update document title or content', operationId: 'updateDocument' })
  @ApiResponse({ status: 200, type: DocumentDetailDto })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateDocumentDto,
  ): Promise<DocumentDetailDto> {
    return this.documentsService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a document (owner only)', operationId: 'deleteDocument' })
  @ApiResponse({ status: 204 })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<void> {
    return this.documentsService.remove(user.id, id);
  }

  @Get(':id/shares')
  @ApiOperation({ summary: 'List collaborators on a document', operationId: 'listDocumentShares' })
  @ApiResponse({ status: 200, type: [DocumentShareItemDto] })
  listShares(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<DocumentShareItemDto[]> {
    return this.documentsService.listShares(user.id, id);
  }

  @Post(':id/shares')
  @ApiOperation({ summary: 'Share a document with another user (owner only)', operationId: 'shareDocument' })
  @ApiResponse({ status: 201, type: DocumentShareItemDto })
  grantShare(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ShareDocumentDto,
  ): Promise<DocumentShareItemDto> {
    return this.documentsService.grantShare(user.id, id, dto);
  }

  @Delete(':id/shares/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke a user access to a document (owner only)', operationId: 'revokeDocumentShare' })
  @ApiResponse({ status: 204 })
  revokeShare(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('userId', new ParseUUIDPipe()) targetUserId: string,
  ): Promise<void> {
    return this.documentsService.revokeShare(user.id, id, targetUserId);
  }
}
