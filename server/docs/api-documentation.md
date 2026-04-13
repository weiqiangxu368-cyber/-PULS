# API文档生成指南

## 一、Swagger集成

### 安装依赖

```bash
pnpm add @nestjs/swagger swagger-ui-express
```

### 配置Swagger

```typescript
// server/src/main.ts
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('高校就业服务平台 API')
    .setDescription('API文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(3000);
}
```

## 二、API装饰器

### Controller装饰器

```typescript
@Controller('students')
@ApiTags('学生管理')
@ApiBearerAuth()
export class StudentController {
  @Get(':id')
  @ApiOperation({ summary: '获取学生简历' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: '成功', type: StudentProfile })
  @ApiResponse({ status: 404, description: '学生不存在' })
  async getProfile(@Param('id') id: number) {
    // 实现
  }
}
```

### DTO装饰器

```typescript
export class CreateJobDto {
  @ApiProperty({ description: '职位标题', example: '前端工程师' })
  @IsString()
  title: string;

  @ApiProperty({ description: '职位类型', enum: ['full_time', 'part_time', 'internship'] })
  @IsEnum(['full_time', 'part_time', 'internship'])
  job_type: string;

  @ApiProperty({ description: '薪资范围', example: '15k-25k' })
  @IsString()
  salary_range: string;
}
```

## 三、访问API文档

启动服务后访问:
- 开发环境: http://localhost:3000/api-docs
- 生产环境: https://your-domain.com/api-docs

---

> **目标**: 所有接口都有完整的Swagger文档，包括请求参数、响应格式、错误码
