import { Injectable } from '@nestjs/common';

/**
 * 招聘会服务
 * 处理招聘会的CRUD操作和审批流程
 */

// 招聘会实体
export interface JobFair {
  id: number;
  name: string;
  status: 'pending' | 'approved' | 'ongoing' | 'ended';
  type: 'comprehensive' | 'special' | 'online';
  date: string;
  time: string;
  location: string;
  description: string;
  expected_enterprises: number;
  expected_students: number;
  enterprise_count: number;
  student_count: number;
  resume_count: number;
  organizer: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

// 企业参会记录
export interface JobFairEnterprise {
  id: number;
  jobfair_id: number;
  enterprise_id: number;
  enterprise_name: string;
  industry: string;
  job_count: number;
  resume_count: number;
  jobs: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

// 学生报名记录
export interface JobFairStudent {
  id: number;
  jobfair_id: number;
  student_id: number;
  student_name: string;
  college: string;
  major: string;
  resume_count: number;
  created_at: string;
}

@Injectable()
export class JobfairService {
  // 模拟数据存储
  private jobfairs: JobFair[] = [
    {
      id: 1,
      name: '2024春季校园招聘会',
      status: 'ongoing',
      type: 'comprehensive',
      date: '2024-03-15',
      time: '09:00-17:00',
      location: '学生活动中心一楼',
      description: '2024年春季大型综合校园招聘会，邀请多家知名企业参会',
      expected_enterprises: 30,
      expected_students: 200,
      enterprise_count: 32,
      student_count: 156,
      resume_count: 428,
      organizer: '招就处',
      contact_name: '张老师',
      contact_phone: '0571-88888888',
      contact_email: 'job@university.edu.cn',
      created_by: 1,
      created_at: '2024-03-01',
      updated_at: '2024-03-01',
    },
    {
      id: 2,
      name: '计算机学院专场招聘会',
      status: 'approved',
      type: 'special',
      date: '2024-03-20',
      time: '14:00-17:00',
      location: '计算机学院报告厅',
      description: '计算机学院2024届毕业生专场招聘会',
      expected_enterprises: 15,
      expected_students: 100,
      enterprise_count: 0,
      student_count: 0,
      resume_count: 0,
      organizer: '计算机学院',
      contact_name: '李老师',
      contact_phone: '0571-88888889',
      contact_email: 'cs@university.edu.cn',
      created_by: 2,
      created_at: '2024-03-05',
      updated_at: '2024-03-05',
    },
    {
      id: 3,
      name: '互联网企业线上招聘会',
      status: 'pending',
      type: 'online',
      date: '2024-03-25',
      time: '全天',
      location: '线上腾讯会议',
      description: '互联网企业线上招聘专场',
      expected_enterprises: 20,
      expected_students: 150,
      enterprise_count: 0,
      student_count: 0,
      resume_count: 0,
      organizer: '招就处',
      contact_name: '王老师',
      contact_phone: '0571-88888890',
      contact_email: 'online@university.edu.cn',
      created_by: 1,
      created_at: '2024-03-08',
      updated_at: '2024-03-08',
    },
  ];

  private enterprises: JobFairEnterprise[] = [
    {
      id: 1,
      jobfair_id: 1,
      enterprise_id: 1,
      enterprise_name: '腾讯科技',
      industry: '互联网',
      job_count: 15,
      resume_count: 28,
      jobs: ['前端工程师', '后端工程师', '产品经理'],
      status: 'approved',
      created_at: '2024-03-01',
    },
    {
      id: 2,
      jobfair_id: 1,
      enterprise_id: 2,
      enterprise_name: '阿里巴巴',
      industry: '电商',
      job_count: 20,
      resume_count: 35,
      jobs: ['Java开发', '算法工程师', 'UI设计师'],
      status: 'approved',
      created_at: '2024-03-01',
    },
  ];

  private students: JobFairStudent[] = [
    {
      id: 1,
      jobfair_id: 1,
      student_id: 1,
      student_name: '张三',
      college: '计算机学院',
      major: '软件工程',
      resume_count: 3,
      created_at: '2024-03-10',
    },
  ];

  private nextId = 4;

  /**
   * 获取招聘会列表
   */
  async findAll(query: {
    status?: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { status, keyword, page = 1, pageSize = 10 } = query;

    let filtered = [...this.jobfairs];

    // 状态筛选
    if (status && status !== 'all') {
      filtered = filtered.filter((j) => j.status === status);
    }

    // 关键词搜索
    if (keyword) {
      filtered = filtered.filter(
        (j) =>
          j.name.includes(keyword) ||
          j.location.includes(keyword) ||
          j.organizer.includes(keyword)
      );
    }

    // 按创建时间倒序
    filtered.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    // 分页
    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const list = filtered.slice(start, start + pageSize);

    return {
      list,
      total,
      page,
      pageSize,
    };
  }

  /**
   * 获取招聘会详情
   */
  async findOne(id: number) {
    const jobfair = this.jobfairs.find((j) => j.id === id);
    if (!jobfair) {
      return null;
    }

    // 获取参会企业
    const enterprises = this.enterprises.filter((e) => e.jobfair_id === id);

    // 统计学生报名情况（按学院）
    const studentStats = this.students
      .filter((s) => s.jobfair_id === id)
      .reduce((acc, s) => {
        const existing = acc.find((a) => a.college === s.college);
        if (existing) {
          existing.count++;
        } else {
          acc.push({ college: s.college, count: 1 });
        }
        return acc;
      }, [] as { college: string; count: number }[]);

    return {
      ...jobfair,
      enterprises,
      student_stats: studentStats,
    };
  }

  /**
   * 创建招聘会申请
   */
  async create(data: Partial<JobFair>) {
    const newJobfair: JobFair = {
      id: this.nextId++,
      name: data.name || '',
      status: 'pending',
      type: data.type || 'comprehensive',
      date: data.date || '',
      time: data.time || '09:00-17:00',
      location: data.location || '',
      description: data.description || '',
      expected_enterprises: data.expected_enterprises || 0,
      expected_students: data.expected_students || 0,
      enterprise_count: 0,
      student_count: 0,
      resume_count: 0,
      organizer: data.organizer || '招就处',
      contact_name: data.contact_name || '',
      contact_phone: data.contact_phone || '',
      contact_email: data.contact_email || '',
      created_by: data.created_by || 0,
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
    };

    this.jobfairs.push(newJobfair);
    return newJobfair;
  }

  /**
   * 更新招聘会
   */
  async update(id: number, data: Partial<JobFair>) {
    const index = this.jobfairs.findIndex((j) => j.id === id);
    if (index === -1) {
      return null;
    }

    this.jobfairs[index] = {
      ...this.jobfairs[index],
      ...data,
      updated_at: new Date().toISOString().split('T')[0],
    };

    return this.jobfairs[index];
  }

  /**
   * 删除招聘会
   */
  async remove(id: number) {
    const index = this.jobfairs.findIndex((j) => j.id === id);
    if (index === -1) {
      return false;
    }

    this.jobfairs.splice(index, 1);
    return true;
  }

  /**
   * 审批招聘会
   */
  async approve(id: number, approved: boolean) {
    const jobfair = this.jobfairs.find((j) => j.id === id);
    if (!jobfair) {
      return null;
    }

    jobfair.status = approved ? 'approved' : 'pending';
    jobfair.updated_at = new Date().toISOString().split('T')[0];

    return jobfair;
  }

  /**
   * 获取统计数据
   */
  async getStats() {
    return {
      total: this.jobfairs.length,
      pending: this.jobfairs.filter((j) => j.status === 'pending').length,
      approved: this.jobfairs.filter((j) => j.status === 'approved').length,
      ongoing: this.jobfairs.filter((j) => j.status === 'ongoing').length,
      ended: this.jobfairs.filter((j) => j.status === 'ended').length,
    };
  }
}
