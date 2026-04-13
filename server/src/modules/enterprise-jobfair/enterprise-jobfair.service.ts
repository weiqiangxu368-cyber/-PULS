import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

/**
 * 企业端招聘会报名服务
 */

@Injectable()
export class EnterpriseJobfairService {
  private readonly logger = new Logger(EnterpriseJobfairService.name);

  /**
   * 获取可报名的招聘会列表
   * @param userId 用户ID，0表示未登录
   */
  async getJobfairs(
    userId: number,
    params: {
      status?: string;
      jobfairType?: string;
      keyword?: string;
      page?: number;
      pageSize?: number;
    },
  ) {
    const client = getSupabaseClient();
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;

    this.logger.log(`[EnterpriseJobfairService] getJobfairs called: userId=${userId}, params=${JSON.stringify(params)}`);

    // 获取企业ID（如果已登录）
    let enterpriseId: number | null = null;
    if (userId && userId > 0) {
      const { data: enterprise } = await client
        .from('companies')
        .select('id')
        .eq('user_id', userId)
        .single();
      enterpriseId = enterprise?.id || null;
    }

    let query = client
      .from('jobfairs')
      .select(`*`, { count: 'exact' })
      .in('status', ['published', 'ongoing', 'registration_open']);

    // 招聘会类型筛选
    if (params.jobfairType) {
      query = query.eq('jobfair_type', params.jobfairType);
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,location.ilike.%${params.keyword}%`);
    }

    // 分页
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count, error } = await query
      .order('start_time', { ascending: true })
      .range(from, to);

    if (error) {
      this.logger.error(`查询招聘会列表失败: ${error.message}`);
      throw new BadRequestException('查询招聘会列表失败');
    }

    this.logger.log(`[EnterpriseJobfairService] Query result: data length=${data?.length || 0}, count=${count}`);

    // 查询企业是否已报名
    let registrations: any[] = [];
    if (enterpriseId && data && data.length > 0) {
      const jobfairIds = data.map(j => j.id);
      const { data: regData } = await client
        .from('jobfair_registrations')
        .select('jobfair_id, status')
        .eq('company_id', enterpriseId)
        .in('jobfair_id', jobfairIds);
      registrations = regData || [];
    }

    const list = (data || []).map(j => {
      const registration = registrations.find(r => r.jobfair_id === j.id);
      return {
        ...j,
        isRegistered: !!registration,
        registrationStatus: registration?.status,
        registrationCount: j.registrations?.[0]?.count || 0,
      };
    });

    return {
      list,
      total: count || 0,
      page,
      pageSize,
    };
  }

  /**
   * 获取招聘会详情
   * @param userId 用户ID，0表示未登录
   */
  async getJobfairDetail(userId: number, jobfairId: number) {
    const client = getSupabaseClient();

    // 获取企业ID（如果已登录）
    let enterpriseId: number | null = null;
    if (userId && userId > 0) {
      const { data: enterprise } = await client
        .from('companies')
        .select('id')
        .eq('user_id', userId)
        .single();
      enterpriseId = enterprise?.id || null;
    }

    const { data: jobfair, error } = await client
      .from('jobfairs')
      .select(`*`)
      .eq('id', jobfairId)
      .single();

    if (error || !jobfair) {
      throw new NotFoundException('招聘会不存在');
    }

    // 查询企业是否已报名
    let registration = null;
    if (enterpriseId) {
      const { data: regData } = await client
        .from('jobfair_registrations')
        .select('*')
        .eq('jobfair_id', jobfairId)
        .eq('company_id', enterpriseId)
        .single();
      registration = regData;
    }

    // 获取已报名企业数量
    const { count: registeredCount } = await client
      .from('jobfair_registrations')
      .select('*', { count: 'exact', head: true })
      .eq('jobfair_id', jobfairId)
      .in('status', ['pending', 'approved']);

    return {
      ...jobfair,
      isRegistered: !!registration,
      registrationStatus: (registration as any)?.status,
      registration,
      registeredCount: registeredCount || 0,
    };
  }

  /**
   * 企业报名参加招聘会
   */
  async registerForJobfair(
    userId: number,
    jobfairId: number,
    data: {
      boothCount?: number;
      contactPerson: string;
      contactPhone: string;
      contactEmail?: string;
      jobIds?: number[];
      remark?: string;
    },
  ) {
    const client = getSupabaseClient();

    // 获取企业ID
    const { data: enterprise, error: entError } = await client
      .from('companies')
      .select('id, company_name, qualification_status')
      .eq('user_id', userId)
      .single();

    if (entError || !enterprise) {
      throw new NotFoundException('企业信息不存在');
    }

    if (enterprise.qualification_status !== 'approved') {
      throw new BadRequestException('企业尚未通过审核，无法报名招聘会');
    }

    // 检查招聘会是否存在且可报名
    const { data: jobfair, error: jfError } = await client
      .from('jobfairs')
      .select('*')
      .eq('id', jobfairId)
      .in('status', ['published', 'ongoing', 'registration_open'])
      .single();

    if (jfError || !jobfair) {
      throw new NotFoundException('招聘会不存在或不可报名');
    }

    // 检查是否已过报名截止时间
    if (jobfair.registration_end_time) {
      const deadline = new Date(jobfair.registration_end_time);
      if (new Date() > deadline) {
        throw new BadRequestException('已过报名截止时间');
      }
    }

    // 检查是否已报名
    const { data: existingReg } = await client
      .from('jobfair_registrations')
      .select('id, status')
      .eq('jobfair_id', jobfairId)
      .eq('company_id', enterprise.id)
      .single();

    if (existingReg) {
      throw new BadRequestException('您已报名该招聘会');
    }

    // 检查展位是否已满
    if (jobfair.max_booths) {
      const { count } = await client
        .from('jobfair_registrations')
        .select('*', { count: 'exact', head: true })
        .eq('jobfair_id', jobfairId)
        .in('status', ['pending', 'approved']);

      if (count && count >= jobfair.max_booths) {
        throw new BadRequestException('展位已满，无法报名');
      }
    }

    // 创建报名记录
    const status = jobfair.require_audit ? 'pending' : 'approved';

    const { data: registration, error: regError } = await client
      .from('jobfair_registrations')
      .insert({
        jobfair_id: jobfairId,
        company_id: enterprise.id,
        booth_count: data.boothCount || 1,
        contact_person: data.contactPerson,
        contact_phone: data.contactPhone,
        contact_email: data.contactEmail,
        job_ids: data.jobIds,
        remark: data.remark,
        status,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (regError) {
      this.logger.error(`报名失败: ${regError.message}`);
      throw new BadRequestException('报名失败');
    }

    // 如果不需要审核，直接通过
    if (!jobfair.require_audit) {
      this.logger.log(`企业 ${enterprise.company_name} 自动通过报名招聘会 ${jobfair.title}`);
    }

    return {
      ...registration,
      autoApproved: !jobfair.require_audit,
      message: jobfair.require_audit ? '报名成功，等待审核' : '报名成功',
    };
  }

  /**
   * 取消报名
   */
  async cancelRegistration(userId: number, jobfairId: number) {
    const client = getSupabaseClient();

    // 获取企业ID
    const { data: enterprise } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!enterprise) {
      throw new NotFoundException('企业信息不存在');
    }

    // 查找报名记录
    const { data: registration, error: findError } = await client
      .from('jobfair_registrations')
      .select('id, status')
      .eq('jobfair_id', jobfairId)
      .eq('company_id', enterprise.id)
      .single();

    if (findError || !registration) {
      throw new NotFoundException('未找到报名记录');
    }

    // 只有待审核状态可以取消
    if (registration.status !== 'pending') {
      throw new BadRequestException('当前状态无法取消报名');
    }

    // 删除报名记录
    const { error: deleteError } = await client
      .from('jobfair_registrations')
      .delete()
      .eq('id', registration.id);

    if (deleteError) {
      this.logger.error(`取消报名失败: ${deleteError.message}`);
      throw new BadRequestException('取消报名失败');
    }

    return { message: '已取消报名' };
  }

  /**
   * 获取企业的报名记录
   */
  async getEnterpriseRegistrations(
    userId: number,
    params: {
      status?: string;
      page?: number;
      pageSize?: number;
    },
  ) {
    const client = getSupabaseClient();
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;

    // 获取企业ID
    const { data: enterprise } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!enterprise) {
      return { list: [], total: 0, page, pageSize };
    }

    let query = client
      .from('jobfair_registrations')
      .select(`
        *,
        jobfair:jobfairs(id, title, start_time, end_time, location, status)
      `, { count: 'exact' })
      .eq('company_id', enterprise.id);

    if (params.status) {
      query = query.eq('status', params.status);
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      this.logger.error(`查询报名记录失败: ${error.message}`);
      throw new BadRequestException('查询报名记录失败');
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    };
  }

  /**
   * 获取报名详情
   */
  async getRegistrationDetail(userId: number, registrationId: number) {
    const client = getSupabaseClient();

    // 获取企业ID
    const { data: enterprise } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!enterprise) {
      throw new NotFoundException('企业信息不存在');
    }

    const { data: registration, error } = await client
      .from('jobfair_registrations')
      .select(`
        *,
        jobfair:jobfairs(*),
        jobs:jobs(id, title)
      `)
      .eq('id', registrationId)
      .eq('company_id', enterprise.id)
      .single();

    if (error || !registration) {
      throw new NotFoundException('报名记录不存在');
    }

    return registration;
  }
}
