import { Controller, Get, Post, Body, Param, Query, HttpException, HttpStatus, Request, UseGuards } from '@nestjs/common';
import { StudentService } from './student.service';
import { JwtAuthGuard } from '../modules/auth/guards/jwt-auth.guard';
import { 
  JobMatchResponse, 
  FavoriteRequest, 
  FavoriteResponse 
} from './dto/job-match.dto';
import { 
  ResumeOptimizeRequest, 
  ResumeOptimizeResult 
} from './dto/resume-optimize.dto';
import { 
  ResumeDiagnosisDto,
  ResumeDiagnosisResultDto 
} from './dto/resume-diagnosis.dto';
import {
  GetQuestionsRequest,
  GetQuestionsResponse,
  GenerateReportRequest,
  InterviewReport
} from './dto/interview.dto';
import {
  GenerateResumeRequest,
  GenerateResumeResponse,
  ExportResumeRequest,
  ExportResumeResponse
} from './dto/resume-maker.dto';
import {
  AgreementListResponse,
  AgreementDetail,
  CreateAgreementRequest,
  SignAgreementRequest
} from './dto/agreement.dto';

@Controller('student')
@UseGuards(JwtAuthGuard)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  // ==================== 岗位相关 ====================

  /**
   * 获取岗位列表
   */
  @Get('jobs')
  async getJobs(@Query() query: any) {
    try {
      const result = await this.studentService.getJobs(query);
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '获取岗位列表失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取岗位详情
   */
  @Get('jobs/:id')
  async getJobDetail(@Param('id') id: string) {
    try {
      const result = await this.studentService.getJobDetail(parseInt(id));
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '获取岗位详情失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 投递简历
   */
  @Post('jobs/:id/apply')
  async applyJob(@Request() req: any, @Param('id') id: string, @Body() body: { resumeId?: number }) {
    try {
      const result = await this.studentService.applyJob(req.user.userId, parseInt(id), body.resumeId);
      if (!result.success) {
        return { code: 400, msg: result.message, data: null };
      }
      return { code: 200, msg: result.message || '投递成功', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '投递失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // ==================== 简历相关 ====================

  /**
   * 获取简历
   */
  @Get('resume')
  async getResume(@Request() req: any) {
    try {
      const result = await this.studentService.getResume(req.user.userId);
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '获取简历失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 保存简历
   */
  @Post('resume')
  async saveResume(@Request() req: any, @Body() body: any) {
    try {
      const result = await this.studentService.saveResume(req.user.userId, body);
      return { code: 200, msg: '保存成功', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '保存简历失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // ==================== 投递记录 ====================

  /**
   * 获取投递记录
   */
  @Get('applications')
  async getApplications(@Request() req: any, @Query('status') status?: string) {
    try {
      const result = await this.studentService.getApplications(req.user.userId, status);
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '获取投递记录失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // ==================== 消息中心 ====================

  /**
   * 获取消息列表
   */
  @Get('messages')
  async getMessages(@Query('type') type?: string) {
    try {
      const result = await this.studentService.getMessages(type);
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '获取消息列表失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 标记消息已读
   */
  @Post('messages/:id/read')
  async markMessageRead(@Param('id') id: string) {
    try {
      const result = await this.studentService.markMessageRead(parseInt(id));
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '操作失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // ==================== AI功能（已有接口） ====================

  /**
   * 获取AI匹配的岗位列表
   * 根据学生简历和求职意向，智能推荐匹配岗位
   */
  @Get('job-match')
  async getMatchedJobs(): Promise<{ code: number; msg: string; data: JobMatchResponse }> {
    try {
      const result = await this.studentService.getMatchedJobs();
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '获取匹配岗位失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 收藏/取消收藏岗位
   */
  @Post('job/favorite')
  async toggleFavorite(
    @Request() req: any,
    @Body() body: FavoriteRequest,
  ): Promise<{ code: number; msg: string; data: FavoriteResponse }> {
    try {
      const result = await this.studentService.toggleFavorite(req.user.userId, body.jobId, body.isFavorite);
      return {
        code: 200,
        msg: result.message,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '操作失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取收藏列表
   */
  @Get('favorites')
  async getFavorites(@Request() req: any) {
    try {
      const result = await this.studentService.getFavorites(req.user.userId);
      return { code: 200, msg: 'success', data: result };
    } catch (error) {
      throw new HttpException(
        { code: 500, msg: error.message || '获取收藏列表失败', data: null },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * AI简历优化
   * 对简历的特定部分进行优化润色
   */
  @Post('resume/optimize')
  async optimizeResume(
    @Body() body: ResumeOptimizeRequest,
  ): Promise<{ code: number; msg: string; data: ResumeOptimizeResult }> {
    try {
      const result = await this.studentService.optimizeResume(body);
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '优化失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * AI简历诊断
   * 对简历进行全面检测，从多个维度评分并给出改进建议
   */
  @Post('resume/diagnosis')
  async diagnosisResume(
    @Body() body: ResumeDiagnosisDto,
  ): Promise<{ code: number; msg: string; data: ResumeDiagnosisResultDto }> {
    try {
      const result = await this.studentService.diagnosisResume(body);
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '诊断失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取面试题目
   * 根据岗位、难度、模式生成面试题目
   */
  @Post('interview/questions')
  async getInterviewQuestions(
    @Body() body: GetQuestionsRequest,
  ): Promise<{ code: number; msg: string; data: GetQuestionsResponse }> {
    try {
      const result = await this.studentService.getInterviewQuestions(body);
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '获取题目失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 生成面试报告
   * 根据用户回答生成面试评估报告
   */
  @Post('interview/report')
  async generateInterviewReport(
    @Body() body: GenerateReportRequest,
  ): Promise<{ code: number; msg: string; data: InterviewReport }> {
    try {
      const result = await this.studentService.generateInterviewReport(body);
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '生成报告失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * AI简历生成
   * 根据用户信息自动生成专业简历
   */
  @Post('resume/generate')
  async generateResume(
    @Body() body: GenerateResumeRequest,
  ): Promise<{ code: number; msg: string; data: GenerateResumeResponse }> {
    try {
      const result = await this.studentService.generateResume(body);
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '生成简历失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 导出简历
   * 支持PDF、Word、图片格式导出
   */
  @Post('resume/export')
  async exportResume(
    @Body() body: ExportResumeRequest,
  ): Promise<{ code: number; msg: string; data: ExportResumeResponse }> {
    try {
      const result = await this.studentService.exportResume(body);
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '导出失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== 就业协议相关 ====================

  /**
   * 获取协议列表
   */
  @Get('agreement')
  async getAgreements(): Promise<{ code: number; msg: string; data: AgreementListResponse }> {
    try {
      const result = await this.studentService.getAgreements();
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '获取协议列表失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取数据中心统计
   */
  @Get('data-center')
  async getDataCenter(): Promise<{ code: number; msg: string; data: any }> {
    try {
      const result = await this.studentService.getDataCenterStats();
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '获取数据失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取协议详情
   */
  @Get('agreement/:id')
  async getAgreementDetail(
    @Param('id') id: string,
  ): Promise<{ code: number; msg: string; data: AgreementDetail }> {
    try {
      const result = await this.studentService.getAgreementDetail(parseInt(id));
      return {
        code: 200,
        msg: 'success',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '获取协议详情失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 创建协议
   */
  @Post('agreement')
  async createAgreement(
    @Body() body: CreateAgreementRequest,
  ): Promise<{ code: number; msg: string; data: AgreementDetail }> {
    try {
      const result = await this.studentService.createAgreement(body);
      return {
        code: 200,
        msg: '创建成功',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '创建协议失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 签署协议
   */
  @Post('agreement/:id/sign')
  async signAgreement(
    @Param('id') id: string,
    @Body() body: SignAgreementRequest,
  ): Promise<{ code: number; msg: string; data: AgreementDetail }> {
    try {
      const result = await this.studentService.signAgreement(parseInt(id), body);
      return {
        code: 200,
        msg: '签署成功',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          msg: error.message || '签署失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
