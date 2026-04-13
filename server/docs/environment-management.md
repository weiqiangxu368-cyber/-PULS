# 环境变量管理指南

## 一、环境配置文件

### 开发环境 (.env.development)
```bash
# 数据库配置
COZE_SUPABASE_URL=https://dev.supabase.co
COZE_SUPABASE_ANON_KEY=dev_key_here

# JWT配置
JWT_SECRET=dev_jwt_secret
JWT_EXPIRES_IN=7d

# LLM配置
DOUBAO_API_KEY=dev_doubao_key
BAILIAN_API_KEY=dev_bailian_key

# 服务配置
SERVER_PORT=3000
NODE_ENV=development
```

### 生产环境 (.env.production)
```bash
# 数据库配置
COZE_SUPABASE_URL=https://prod.supabase.co
COZE_SUPABASE_ANON_KEY=prod_key_here

# JWT配置
JWT_SECRET=prod_strong_jwt_secret
JWT_EXPIRES_IN=7d

# LLM配置
DOUBAO_API_KEY=prod_doubao_key
BAILIAN_API_KEY=prod_bailian_key

# 服务配置
SERVER_PORT=3000
NODE_ENV=production
```

### 测试环境 (.env.test)
```bash
# 测试数据库
COZE_SUPABASE_URL=https://test.supabase.co
COZE_SUPABASE_ANON_KEY=test_key_here

# JWT配置
JWT_SECRET=test_jwt_secret
JWT_EXPIRES_IN=1h

NODE_ENV=test
```

## 二、环境变量验证

### 使用Joi验证
```typescript
// server/src/config/env.validation.ts
import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  
  SERVER_PORT: Joi.number()
    .default(3000),
  
  COZE_SUPABASE_URL: Joi.string()
    .required()
    .uri(),
  
  COZE_SUPABASE_ANON_KEY: Joi.string()
    .required(),
  
  JWT_SECRET: Joi.string()
    .required()
    .min(32),
  
  JWT_EXPIRES_IN: Joi.string()
    .default('7d'),
});
```

### 在main.ts中加载环境配置
```typescript
// server/src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  // 根据NODE_ENV加载对应的环境变量文件
  const env = process.env.NODE_ENV || 'development';
  require('dotenv').config({ path: `.env.${env}` });

  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(new ValidationPipe());
  
  await app.listen(process.env.SERVER_PORT || 3000);
}
bootstrap();
```

## 三、敏感信息管理

### 生产环境密钥管理

#### 使用云服务密钥管理
```typescript
// 阿里云KMS示例
import KMS from '@alicloud/kms20160120';

const client = new KMS(config);
const result = await client.decrypt({
  CiphertextBlob: process.env.ENCRYPTED_KEY,
});
const apiKey = result.Plaintext;
```

#### 使用环境变量注入
```yaml
# Kubernetes ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  NODE_ENV: "production"
  SERVER_PORT: "3000"

---
# Kubernetes Secret
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
type: Opaque
stringData:
  JWT_SECRET: "your-secret-here"
  COZE_SUPABASE_URL: "https://xxx.supabase.co"
```

## 四、部署配置

### Docker环境变量
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

# 环境变量通过运行时注入
CMD ["node", "dist/main.js"]
```

```bash
# 运行容器时注入环境变量
docker run -d \
  -e NODE_ENV=production \
  -e JWT_SECRET=${JWT_SECRET} \
  -e COZE_SUPABASE_URL=${COZE_SUPABASE_URL} \
  -e COZE_SUPABASE_ANON_KEY=${COZE_SUPABASE_ANON_KEY} \
  myapp:latest
```

## 五、环境变量检查

### 启动时验证
```typescript
// server/src/config/config.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  constructor() {
    this.validateEnvVars();
  }

  private validateEnvVars() {
    const requiredVars = [
      'COZE_SUPABASE_URL',
      'COZE_SUPABASE_ANON_KEY',
      'JWT_SECRET',
    ];

    const missing = requiredVars.filter(varName => !process.env[varName]);

    if (missing.length > 0) {
      throw new Error(
        `缺少必需的环境变量: ${missing.join(', ')}\n` +
        `请检查 .env 文件或环境配置`
      );
    }
  }

  get(key: string): string {
    return process.env[key] || '';
  }

  getNumber(key: string): number {
    return parseInt(this.get(key), 10);
  }

  getBoolean(key: string): boolean {
    return this.get(key) === 'true';
  }
}
```

---

> **最佳实践**: 
> 1. 开发环境使用.env.development
> 2. 生产环境使用密钥管理服务
> 3. 禁止提交.env文件到git
> 4. 启动时验证必需的环境变量
