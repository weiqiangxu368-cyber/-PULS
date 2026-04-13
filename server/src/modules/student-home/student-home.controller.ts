import { Controller, Get, UseGuards, Req } from '@nestjs/common'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学生首页控制器
 */

@Controller('student/home')
@UseGuards(JwtAuthGuard)
export class StudentHomeController {
  /**
   * 获取首页数据
   * GET /api/student/home
   */
  @Get()
  async getHomeData(@Req() req: any) {
    const client = getSupabaseClient()
    const userId = req.user.userId

    // 获取学生ID
    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    let stats = {
      appliedCount: 0,
      interviewCount: 0,
      passedCount: 0,
    }

    if (student) {
      // 获取投递统计
      const { data: applications } = await client
        .from('applications')
        .select('status')
        .eq('student_id', student.id)

      const appList = applications || []
      stats = {
        appliedCount: appList.length,
        interviewCount: appList.filter((a: any) => a.status === 'interview').length,
        passedCount: appList.filter((a: any) => a.status === 'hired').length,
      }
    }

    // 获取推荐岗位
    const { data: jobs } = await client
      .from('jobs')
      .select(`
        id,
        title,
        salary_min,
        salary_max,
        work_place,
        province,
        city,
        category,
        companies(id, company_name)
      `)
      .eq('status', 'active')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(5)

    const recommendJobs = (jobs || []).map((job: any) => ({
      id: job.id,
      title: job.title,
      company: job.companies?.company_name || '未知企业',
      salary: job.salary_min && job.salary_max 
        ? `${Math.floor(job.salary_min / 1000)}-${Math.floor(job.salary_max / 1000)}K`
        : '面议',
      location: job.work_place || job.city || '未知',
      tags: job.category ? [job.category] : [],
    }))

    return {
      code: 200,
      message: 'success',
      data: {
        stats,
        recommendJobs,
      },
    }
  }
}
