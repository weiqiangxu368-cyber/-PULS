import { Controller, Get, Post, Delete, Body, Query, Param } from '@nestjs/common';
import { JdAssistantService } from './jd-assistant.service';

/**
 * AI JD助手控制器
 * 提供职位描述智能生成的API接口
 * 
 * 所有接口路由已自动添加 /api 前缀（在 main.ts 中配置）
 */

@Controller('enterprise/jd-assistant')
export class JdAssistantController {
  constructor(private readonly jdAssistantService: JdAssistantService) {}

  /**
   * 生成职位描述
   * POST /api/enterprise/jd-assistant/generate
   */
  @Post('generate')
  async generate(@Body() body: {
    job_title: string;
    industry?: string;
    experience?: string;
    education?: string;
    salary?: string;
    location?: string;
    keywords?: string[];
    enterprise_id?: number;
  }) {
    console.log('[POST /api/enterprise/jd-assistant/generate] 请求体:', body);

    if (!body.job_title) {
      return {
        code: 400,
        msg: '职位名称不能为空',
        data: null,
      };
    }

    const result = await this.jdAssistantService.generateJD(body);

    console.log('[POST /api/enterprise/jd-assistant/generate] 生成结果:', result);

    return {
      code: 200,
      msg: '生成成功',
      data: result,
    };
  }

  /**
   * 获取历史记录
   * GET /api/enterprise/jd-assistant/history
   */
  @Get('history')
  async getHistory(
    @Query('enterprise_id') enterprise_id?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[GET /api/enterprise/jd-assistant/history] 查询参数:', { enterprise_id, page, pageSize });

    const result = await this.jdAssistantService.getHistory(
      enterprise_id ? parseInt(enterprise_id) : 0,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 10,
    );

    console.log('[GET /api/enterprise/jd-assistant/history] 查询结果:', result);

    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 获取单条记录
   * GET /api/enterprise/jd-assistant/:id
   */
  @Get(':id')
  async getRecord(@Param('id') id: string) {
    console.log('[GET /api/enterprise/jd-assistant/:id] 请求参数:', { id });

    const result = await this.jdAssistantService.getRecord(parseInt(id));

    if (!result) {
      return {
        code: 404,
        msg: '记录不存在',
        data: null,
      };
    }

    console.log('[GET /api/enterprise/jd-assistant/:id] 查询结果:', result);

    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 删除记录
   * DELETE /api/enterprise/jd-assistant/:id
   */
  @Delete(':id')
  async deleteRecord(@Param('id') id: string) {
    console.log('[DELETE /api/enterprise/jd-assistant/:id] 请求参数:', { id });

    const result = await this.jdAssistantService.deleteRecord(parseInt(id));

    if (!result) {
      return {
        code: 404,
        msg: '记录不存在',
        data: null,
      };
    }

    console.log('[DELETE /api/enterprise/jd-assistant/:id] 删除结果:', result);

    return {
      code: 200,
      msg: '删除成功',
      data: null,
    };
  }

  /**
   * 获取关键词推荐
   * GET /api/enterprise/jd-assistant/keywords/suggest
   */
  @Get('keywords/suggest')
  async getKeywordSuggestions(@Query('job_title') job_title: string) {
    console.log('[GET /api/enterprise/jd-assistant/keywords/suggest] 请求参数:', { job_title });

    if (!job_title) {
      return {
        code: 400,
        msg: '职位名称不能为空',
        data: [],
      };
    }

    const result = await this.jdAssistantService.getKeywordSuggestions(job_title);

    console.log('[GET /api/enterprise/jd-assistant/keywords/suggest] 推荐结果:', result);

    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}
