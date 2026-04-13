import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  validateFile,
  FileValidationOptions,
  FileValidationError,
} from '../utils/file-upload.util';

/**
 * 文件验证管道
 * 用于验证上传文件的大小和类型
 */
@Injectable()
export class FileValidationPipe implements PipeTransform {
  constructor(private readonly options: FileValidationOptions = {}) {}

  transform(value: any, metadata: ArgumentMetadata) {
    // 只处理文件类型
    if (metadata.type !== 'body' || !value) {
      return value;
    }

    try {
      // 单文件验证
      if (value.fieldname && value.originalname) {
        validateFile(value, this.options);
      }
      // 多文件验证
      else if (Array.isArray(value)) {
        value.forEach((file) => validateFile(file, this.options));
      }
    } catch (error) {
      if (error instanceof FileValidationError) {
        throw new HttpException(
          {
            code: HttpStatus.BAD_REQUEST,
            message: error.message,
            error: error.code,
          },
          HttpStatus.BAD_REQUEST
        );
      }
      throw error;
    }

    return value;
  }
}

/**
 * 图片验证管道
 */
@Injectable()
export class ImageValidationPipe extends FileValidationPipe {
  constructor() {
    super({
      maxSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
      ],
    });
  }
}

/**
 * 简历文件验证管道
 */
@Injectable()
export class ResumeValidationPipe extends FileValidationPipe {
  constructor() {
    super({
      maxSize: 10 * 1024 * 1024, // 10MB
      allowedTypes: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
    });
  }
}

/**
 * 导入文件验证管道
 */
@Injectable()
export class ImportValidationPipe extends FileValidationPipe {
  constructor() {
    super({
      maxSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv',
      ],
    });
  }
}
