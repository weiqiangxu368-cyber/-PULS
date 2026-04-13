/**
 * 文件上传配置
 * 统一管理文件上传限制
 */

/**
 * 文件大小限制（字节）
 */
export const FILE_UPLOAD_LIMITS = {
  // 最大文件大小：10MB
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  // 最大图片大小：5MB
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,
  // 最大简历文件：10MB
  MAX_RESUME_SIZE: 10 * 1024 * 1024,
  // 最大批量导入文件：5MB
  MAX_IMPORT_SIZE: 5 * 1024 * 1024,
} as const;

/**
 * 允许的文件类型
 */
export const ALLOWED_FILE_TYPES = {
  // 图片类型
  IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  // 文档类型
  DOCUMENTS: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
  // 简历类型
  RESUMES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  // 导入类型
  IMPORT: [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ],
} as const;

/**
 * 文件验证选项
 */
export interface FileValidationOptions {
  maxSize?: number;
  allowedTypes?: readonly string[];
  required?: boolean;
}

/**
 * 文件验证错误
 */
export class FileValidationError extends Error {
  constructor(
    message: string,
    public code: 'SIZE_EXCEEDED' | 'TYPE_NOT_ALLOWED' | 'FILE_REQUIRED'
  ) {
    super(message);
    this.name = 'FileValidationError';
  }
}

/**
 * 验证文件
 */
export function validateFile(
  file: Express.Multer.File | undefined,
  options: FileValidationOptions = {}
): void {
  const {
    maxSize = FILE_UPLOAD_LIMITS.MAX_FILE_SIZE,
    allowedTypes = [...ALLOWED_FILE_TYPES.IMAGES, ...ALLOWED_FILE_TYPES.DOCUMENTS],
    required = true,
  } = options;

  if (!file) {
    if (required) {
      throw new FileValidationError('请选择要上传的文件', 'FILE_REQUIRED');
    }
    return;
  }

  // 验证文件大小
  if (file.size > maxSize) {
    const sizeMB = (maxSize / 1024 / 1024).toFixed(2);
    throw new FileValidationError(`文件大小超过限制（最大 ${sizeMB}MB）`, 'SIZE_EXCEEDED');
  }

  // 验证文件类型
  if (!allowedTypes.includes(file.mimetype as any)) {
    const types = allowedTypes.join(', ');
    throw new FileValidationError(`不支持的文件类型，仅支持：${types}`, 'TYPE_NOT_ALLOWED');
  }
}

/**
 * 生成安全的文件名
 */
export function generateSafeFileName(originalName: string): string {
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const ext = originalName.split('.').pop() || 'bin';
  return `${timestamp}-${randomStr}.${ext}`;
}

/**
 * 获取文件扩展名
 */
export function getFileExtension(mimetype: string): string {
  const mapping: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'text/csv': 'csv',
  };
  return mapping[mimetype] || 'bin';
}
