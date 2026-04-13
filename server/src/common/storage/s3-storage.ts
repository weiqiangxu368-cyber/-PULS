/**
 * 腾讯云 COS 存储兼容层
 * 替换 coze-coding-dev-sdk 的 S3Storage，保持接口一致
 */

import { Logger } from '@nestjs/common';

// Tencent Cloud COS SDK 类型（运行时才导入）
type COS = any;
type COSConfig = {
  SecretId?: string;
  SecretKey?: string;
  SecurityToken?: string;
};

let cosInstance: COS | null = null;
let cosClient: any = null;

function getCOS(): any {
  if (!cosInstance) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const COS = require('cos-nodejs-sdk-v5');
      cosInstance = COS;
    } catch (e) {
      throw new Error('请安装腾讯云 COS SDK: npm install cos-nodejs-sdk-v5');
    }
  }

  const secretId = process.env.COS_SECRET_ID;
  const secretKey = process.env.COS_SECRET_KEY;

  if (!cosClient) {
    if (!secretId || !secretKey) {
      throw new Error(
        'COS_SECRET_ID 和 COS_SECRET_KEY 环境变量未配置，请在 server/.env 中设置'
      );
    }
    cosClient = new cosInstance({
      SecretId: secretId,
      SecretKey: secretKey,
    });
  }

  return cosClient;
}

export interface UploadFileOptions {
  fileContent: Buffer | string;
  fileName: string;
  contentType?: string;
}

export interface PresignedUrlOptions {
  key: string;
  expireTime: number;
}

export interface FileMetadata {
  key: string;
  url: string;
}

/**
 * 兼容 S3Storage 接口的 COS 封装
 * 用法与 coze-coding-dev-sdk 的 S3Storage 完全一致
 */
export class S3Storage {
  private readonly logger = new Logger(S3Storage.name);
  private readonly bucketName: string;
  private readonly region: string;

  constructor(options: {
    endpointUrl?: string;
    accessKey?: string;
    secretKey?: string;
    bucketName?: string;
    region?: string;
  }) {
    this.bucketName = options.bucketName || process.env.COS_BUCKET_NAME || '';
    this.region = options.region || process.env.COS_REGION || 'ap-guangzhou';

    if (!this.bucketName) {
      this.logger.warn('[S3Storage] COS_BUCKET_NAME 未配置，将使用本地临时存储作为回退');
    }
  }

  /**
   * 上传文件到 COS
   */
  async uploadFile(options: UploadFileOptions): Promise<string> {
    const { fileContent, fileName, contentType } = options;

    if (!this.bucketName) {
      // 回退到本地临时存储
      return this.uploadToLocal(fileName, fileContent);
    }

    const cos = getCOS();

    return new Promise((resolve, reject) => {
      const buf = Buffer.isBuffer(fileContent)
        ? fileContent
        : Buffer.from(fileContent, 'utf-8');

      cos.putObject(
        {
          Bucket: this.bucketName,
          Region: this.region,
          Key: fileName,
          Body: buf,
          ContentType: contentType || 'application/octet-stream',
        },
        (err: any, data: any) => {
          if (err) {
            this.logger.error(`[S3Storage] 上传失败: ${err.message}`);
            reject(new Error(`文件上传失败: ${err.message}`));
            return;
          }
          // 返回文件 key（相对路径）
          resolve(fileName);
        }
      );
    });
  }

  /**
   * 生成预签名 URL（有效期访问）
   */
  async generatePresignedUrl(options: PresignedUrlOptions): Promise<string> {
    const { key, expireTime } = options;

    if (!this.bucketName) {
      // 本地存储模式，返回相对路径
      return `/static/${key}`;
    }

    const cos = getCOS();

    return new Promise((resolve, reject) => {
      cos.getSignedUrl(
        {
          Method: 'GET',
          Bucket: this.bucketName,
          Region: this.region,
          Key: key,
          Expires: expireTime,
        },
        (err: any, url: string) => {
          if (err) {
            this.logger.error(`[S3Storage] 生成预签名URL失败: ${err.message}`);
            reject(new Error(`生成下载链接失败: ${err.message}`));
            return;
          }
          resolve(url);
        }
      );
    });
  }

  /**
   * 删除文件
   */
  async deleteFile(key: string): Promise<void> {
    if (!this.bucketName) {
      return;
    }

    const cos = getCOS();

    return new Promise((resolve, reject) => {
      cos.deleteObject(
        {
          Bucket: this.bucketName,
          Region: this.region,
          Key: key,
        },
        (err: any) => {
          if (err) {
            this.logger.warn(`[S3Storage] 删除文件失败: ${err.message}`);
          }
          resolve();
        }
      );
    });
  }

  /**
   * 检查文件是否存在
   */
  async fileExists(key: string): Promise<boolean> {
    if (!this.bucketName) {
      return false;
    }

    const cos = getCOS();

    return new Promise((resolve) => {
      cos.headObject(
        {
          Bucket: this.bucketName,
          Region: this.region,
          Key: key,
        },
        (err: any) => {
          resolve(!err);
        }
      );
    });
  }

  /**
   * 本地临时存储回退（无 COS 配置时）
   */
  private async uploadToLocal(fileName: string, content: Buffer | string): Promise<string> {
    const path = require('path');
    const fs = require('fs');
    const uploadsDir = path.join(process.cwd(), 'uploads');

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, fileName);
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf-8');
    fs.writeFileSync(filePath, buf);

    this.logger.warn(`[S3Storage] 使用本地存储回退: ${fileName}`);
    return fileName;
  }
}
