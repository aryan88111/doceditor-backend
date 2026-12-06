import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { UserProfileDto } from '../../auth/dto/auth.dto';

export enum EffectiveRole {
  OWNER = 'OWNER',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}

export enum ShareRoleDto {
  VIEWER = 'VIEWER',
  EDITOR = 'EDITOR',
}

export enum DocumentFilter {
  ALL = 'all',
  OWNED = 'owned',
  SHARED = 'shared',
}

export class CreateDocumentDto {
  @ApiPropertyOptional({ example: 'Untitled Document', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    description: 'TipTap ProseMirror JSON document',
    type: 'object',
    additionalProperties: true,
  })
  @IsOptional()
  @IsObject()
  content?: Record<string, unknown>;
}

export class UpdateDocumentDto {
  @ApiPropertyOptional({ example: 'Updated Roadmap', maxLength: 200 })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    description: 'TipTap ProseMirror JSON document',
    type: 'object',
    additionalProperties: true,
  })
  @IsOptional()
  @IsObject()
  content?: Record<string, unknown>;
}

export class ShareDocumentDto {
  @ApiProperty({ example: 'bob@ajaia.dev' })
  @IsEmail()
  email!: string;

  @ApiProperty({ enum: ShareRoleDto, example: ShareRoleDto.EDITOR })
  @IsEnum(ShareRoleDto)
  role!: ShareRoleDto;
}

export class DocumentShareItemDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty({ enum: ShareRoleDto })
  role!: ShareRoleDto;

  @ApiProperty({ type: UserProfileDto })
  user!: UserProfileDto;

  @ApiProperty()
  createdAt!: string;
}

export class DocumentListItemDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  plainTextPreview!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  sourceFileName!: string | null;

  @ApiProperty({ enum: EffectiveRole })
  role!: EffectiveRole;

  @ApiProperty({ type: UserProfileDto })
  owner!: UserProfileDto;

  @ApiProperty()
  shareCount!: number;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}

export class DocumentDetailDto extends DocumentListItemDto {
  @ApiProperty({
    description: 'TipTap ProseMirror JSON document',
    type: 'object',
    additionalProperties: true,
  })
  content!: Record<string, unknown>;

  @ApiProperty({ type: [DocumentShareItemDto] })
  shares!: DocumentShareItemDto[];
}
