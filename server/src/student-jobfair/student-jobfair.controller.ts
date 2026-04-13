import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { StudentJobfairService } from './student-jobfair.service';

/**
 * 学生端招聘会控制器
 * 提供招聘会全流程管理相关的API接口
 * 
 * 所有接口路由已自动添加 /api 前缀（在 main.ts 中配置）
 */

@Controller('student/jobfair')
export class StudentJobfairController {
  constructor(private readonly jobfairService: StudentJobfairService) {}

  /**
   * 获取招聘会列表
   * GET /api/student/jobfair/list
   */
  @Get('list')
  async getList(
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[GET /api/student/jobfair/list] 查询参数:', { status, keyword, page, pageSize });
    
    const result = await this.jobfairService.findAll({
      status,
      keyword,
      page: page ? parseInt(page) : 1,
      pageSize: pageSize ? parseInt(pageSize) : 10,
    });

    console.log('[GET /api/student/jobfair/list] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 获取招聘会详情
   * GET /api/student/jobfair/:id
   */
  @Get(':id')
  async getDetail(@Param('id') id: string) {
    console.log('[GET /api/student/jobfair/:id] 请求参数:', { id });
    
    const result = await this.jobfairService.findOne(parseInt(id));

    if (!result) {
      return {
        code: 404,
        msg: '招聘会不存在',
        data: null,
      };
    }

    console.log('[GET /api/student/jobfair/:id] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 报名招聘会
   * POST /api/student/jobfair/:id/register
   */
  @Post(':id/register')
  async register(@Param('id') id: string) {
    console.log('[POST /api/student/jobfair/:id/register] 请求参数:', { id });
    
    const result = await this.jobfairService.register(parseInt(id));

    console.log('[POST /api/student/jobfair/:id/register] 报名结果:', result);
    
    return {
      code: 200,
      msg: '报名成功',
      data: result,
    };
  }

  /**
   * 获取展位列表
   * GET /api/student/jobfair/:id/booths
   */
  @Get(':id/booths')
  async getBooths(@Param('id') id: string) {
    console.log('[GET /api/student/jobfair/:id/booths] 请求参数:', { id });
    
    const result = await this.jobfairService.getBooths(parseInt(id));

    console.log('[GET /api/student/jobfair/:id/booths] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 预约企业
   * POST /api/student/jobfair/:id/reserve
   */
  @Post(':id/reserve')
  async reserve(@Param('id') id: string, @Body() body: { enterprise_id: number }) {
    console.log('[POST /api/student/jobfair/:id/reserve] 请求参数:', { id, body });
    
    const result = await this.jobfairService.reserve(parseInt(id), body.enterprise_id);

    console.log('[POST /api/student/jobfair/:id/reserve] 预约结果:', result);
    
    return {
      code: 200,
      msg: '预约成功',
      data: result,
    };
  }

  /**
   * 获取我的预约
   * GET /api/student/jobfair/reservations
   */
  @Get('reservations/list')
  async getReservations(@Query('jobfair_id') jobfairId?: string) {
    console.log('[GET /api/student/jobfair/reservations] 请求参数:', { jobfairId });
    
    const result = await this.jobfairService.getReservations(
      jobfairId ? parseInt(jobfairId) : undefined
    );

    console.log('[GET /api/student/jobfair/reservations] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 取消预约
   * POST /api/student/jobfair/reservation/:id/cancel
   */
  @Post('reservation/:id/cancel')
  async cancelReservation(@Param('id') id: string) {
    console.log('[POST /api/student/jobfair/reservation/:id/cancel] 请求参数:', { id });
    
    const result = await this.jobfairService.cancelReservation(parseInt(id));

    console.log('[POST /api/student/jobfair/reservation/:id/cancel] 取消结果:', result);
    
    return {
      code: 200,
      msg: '取消成功',
      data: result,
    };
  }

  /**
   * 签到
   * POST /api/student/jobfair/checkin
   */
  @Post('checkin')
  async checkIn(@Body() body: { qrcode: string }) {
    console.log('[POST /api/student/jobfair/checkin] 请求参数:', { qrcode: body.qrcode });
    
    const result = await this.jobfairService.checkIn(body.qrcode);

    console.log('[POST /api/student/jobfair/checkin] 签到结果:', result);
    
    return {
      code: 200,
      msg: '签到成功',
      data: result,
    };
  }

  /**
   * 获取排队状态
   * GET /api/student/jobfair/queue/status
   */
  @Get('queue/status')
  async getQueueStatus(@Query('jobfair_id') jobfairId?: string) {
    console.log('[GET /api/student/jobfair/queue/status] 请求参数:', { jobfairId });
    
    const result = await this.jobfairService.getQueueStatus(
      jobfairId ? parseInt(jobfairId) : undefined
    );

    console.log('[GET /api/student/jobfair/queue/status] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  /**
   * 加入排队
   * POST /api/student/jobfair/queue/join
   */
  @Post('queue/join')
  async joinQueue(@Body() body: { jobfair_id: number; enterprise_id: number }) {
    console.log('[POST /api/student/jobfair/queue/join] 请求参数:', body);
    
    const result = await this.jobfairService.joinQueue(body.jobfair_id, body.enterprise_id);

    console.log('[POST /api/student/jobfair/queue/join] 排队结果:', result);
    
    return {
      code: 200,
      msg: '取号成功',
      data: result,
    };
  }

  /**
   * 取消排队
   * POST /api/student/jobfair/queue/cancel
   */
  @Post('queue/cancel')
  async cancelQueue(@Body() body: { queue_id: number }) {
    console.log('[POST /api/student/jobfair/queue/cancel] 请求参数:', body);
    
    const result = await this.jobfairService.cancelQueue(body.queue_id);

    console.log('[POST /api/student/jobfair/queue/cancel] 取消结果:', result);
    
    return {
      code: 200,
      msg: '取消成功',
      data: result,
    };
  }

  /**
   * 提交反馈
   * POST /api/student/jobfair/feedback
   */
  @Post('feedback')
  async submitFeedback(@Body() body: { jobfair_id: number; enterprise_id: number; rating: number; content: string }) {
    console.log('[POST /api/student/jobfair/feedback] 请求参数:', body);
    
    const result = await this.jobfairService.submitFeedback(body);

    console.log('[POST /api/student/jobfair/feedback] 提交结果:', result);
    
    return {
      code: 200,
      msg: '评价成功',
      data: result,
    };
  }

  /**
   * 获取参会统计
   * GET /api/student/jobfair/:id/stats
   */
  @Get(':id/stats')
  async getStats(@Param('id') id: string) {
    console.log('[GET /api/student/jobfair/:id/stats] 请求参数:', { id });
    
    const result = await this.jobfairService.getStudentStats(parseInt(id));

    console.log('[GET /api/student/jobfair/:id/stats] 查询结果:', result);
    
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}
