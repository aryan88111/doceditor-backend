import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { FileParserService } from './file-parser.service';

@Module({
  controllers: [DocumentsController],
  providers: [DocumentsService, FileParserService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
