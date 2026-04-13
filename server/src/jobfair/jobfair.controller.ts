import { Controller, Get, Post, Put, Delete, Body, Query, Param } from '@nestjs/common';
import { JobfairService } from './jobfair.service';

/**
 * 招聘会控制器
 * 提供招聘会管理相关的API接口
 * 
 * 所有接口路由已自动添加 /api 前缀（在 main.ts 中配置）
 */

@Controller('college/jobfair')
export class JobfairController {
  constructor(private readonly jobfairService: JobfairService) {}

  /**
   * 获取招聘会列表
   * GET /api/college/jobfair/list
   */
  @Get('list')
  async getList(
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[GET /api/college/jobfair/list] 查询参数:', { status, keyword, page, pageSize });
    
    const result = await this.jobfairService.findAll({
      status,
      keyword,
      page: page ? parseInt(page) : 1,
      pageSize: pageSize ? parseInt(pageSize) : 10,
    });

    console.log('[GET /api/college/jobfair/list] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 获取招聘会详情
   * GET /api/college/jobfair/:id
   */
  @Get(':id')
  async getDetail(@Param('id') id: string) {
    console.log('[GET /api/college/jobfair/:id] 请求参数:', { id });
    
    const result = await this.jobfairService.findOne(parseInt(id));

    if (!result) {
      return {
        code: 404,
        msg: '招聘会不存在',
        data: null,
      };
    }

    console.log('[GET /api/college/jobfair/:id] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 创建招聘会申请
   * POST /api/college/jobfair/create
   */
  @Post('create')
  async create(@Body() body: any) {
    console.log('[POST /api/college/jobfair/create] 请求体:', body);
    
    const result = await this.jobfairService.create(body);

    console.log('[POST /api/college/jobfair/create] 创建结果:', result);
    
    return {
      code: 200,
      msg: '提交成功，等待审批',
      data: result,
    };
  }

  /**
   * 更新招聘会信息
   * PUT /api/college/jobfair/:id
   */
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    console.log('[PUT /api/college/jobfair/:id] 请求参数:', { id, body });
    
    const result = await this.jobfairService.update(parseInt(id), body);

    if (!result) {
      return {
        code: 404,
        msg: '招聘会不存在',
        data: null,
      };
    }

    console.log('[PUT /api/college/jobfair/:id] 更新结果:', result);
    
    return {
      code: 200,
      msg: '更新成功',
      data: result,
    };
  }

  /**
   * 删除招聘会
   * DELETE /api/college/jobfair/:id
   */
  @Delete(':id')
  async remove(@Param('id') id: string) {
    console.log('[DELETE /api/college/jobfair/:id] 请求参数:', { id });
    
    const result = await this.jobfairService.remove(parseInt(id));

    if (!result) {
      return {
        code: 404,
        msg: '招聘会不存在',
        data: null,
      };
    }

    console.log('[DELETE /api/college/jobfair/:id] 删除结果:', result);
    
    return {
      code: 200,
      msg: '删除成功',
      data: null,
    };
  }

  /**
   * 审批招聘会
   * POST /api/college/jobfair/:id/approve
   */
  @Post(':id/approve')
  async approve(@Param('id') id: string, @Body() body: { approved: boolean }) {
    console.log('[POST /api/college/jobfair/:id/approve] 请求参数:', { id, body });
    
    const result = await this.jobfairService.approve(parseInt(id), body.approved);

    if (!result) {
      return {
        code: 404,
        msg: '招聘会不存在',
        data: null,
      };
    }

    console.log('[POST /api/college/jobfair/:id/approve] 审批结果:', result);
    
    return {
      code: 200,
      msg: body.approved ? '审批通过' : '审批拒绝',
      data: result,
    };
  }

  /**
   * 获取统计数据
   * GET /api/college/jobfair/stats
   */
  @Get('stats/overview')
  async getStats() {
    console.log('[GET /api/college/jobfair/stats/overview] 请求统计数据');
    
    const result = await this.jobfairService.getStats();

    console.log('[GET /api/college/jobfair/stats/overview] 统计结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}
