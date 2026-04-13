import { Injectable, Logger } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

/**
 * 学生端招聘会服务
 * 处理招聘会全流程管理：预约、签到、排队、反馈
 */

// 招聘会实体
export interface JobFair {
  id: number;
  name: string;
  coverImage?: string;
  status: 'registering' | 'ongoing' | 'ended';
  type: 'comprehensive' | 'special' | 'online';
  date: string;
  time: string;
  location: string;
  description: string;
  enterprise_count: number;
  student_count: number;
  organizer: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  registered?: boolean;
}

// 企业展位
export interface EnterpriseBooth {
  id: number;
  jobfair_id: number;
  enterprise_id: number;
  enterprise_name: string;
  industry: string;
  logo?: string;
  booth_number: string;
  floor: string;
  area: string;
  position_x: number;
  position_y: number;
  job_count: number;
  favorited?: boolean;
  reserved?: boolean;
}

// 预约记录
export interface Reservation {
  id: number;
  jobfair_id: number;
  jobfair_name: string;
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  floor: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  reserved_at: string;
  check_in_time?: string;
}

// 签到记录
export interface CheckInRecord {
  id: number;
  jobfair_id: number;
  jobfair_name: string;
  enterprise_name?: string;
  check_in_time: string;
  check_in_type: 'qrcode' | 'location';
}

// 排队记录
export interface QueueRecord {
  id: number;
  jobfair_id: number;
  jobfair_name: string;
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  queue_number: number;
  current_number: number;
  waiting_count: number;
  estimated_wait: number;
  status: 'waiting' | 'interviewing' | 'completed' | 'cancelled';
  created_at: string;
}

// 企业反馈
export interface EnterpriseFeedback {
  id: number;
  jobfair_id: number;
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  rating: number;
  content: string;
  created_at: string;
}

// 参会统计
export interface AttendanceStats {
  jobfair_name: string;
  check_in_time: string;
  enterprise_visited: number;
  resume_submitted: number;
  interview_count: number;
  enterprises: {
    id: number;
    name: string;
    status: 'visited' | 'submitted' | 'interviewed';
  }[];
}

@Injectable()
export class StudentJobfairService {
  private readonly logger = new Logger(StudentJobfairService.name);
  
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
      enterprise_count: 32,
      student_count: 156,
      organizer: '招就处',
      contact_name: '张老师',
      contact_phone: '0571-88888888',
      contact_email: 'job@university.edu.cn',
      registered: true,
    },
    {
      id: 2,
      name: '计算机学院专场招聘会',
      status: 'registering',
      type: 'special',
      date: '2024-03-20',
      time: '14:00-17:00',
      location: '计算机学院报告厅',
      description: '计算机学院2024届毕业生专场招聘会',
      enterprise_count: 15,
      student_count: 45,
      organizer: '计算机学院',
      contact_name: '李老师',
      contact_phone: '0571-88888889',
      contact_email: 'cs@university.edu.cn',
      registered: false,
    },
  ];

  private booths: EnterpriseBooth[] = [
    { id: 1, jobfair_id: 1, enterprise_id: 1, enterprise_name: '腾讯科技', industry: '互联网', logo: 'https://placehold.co/100x100/2563eb/white?text=Tencent&font=roboto', booth_number: 'A01', floor: '1', area: 'A区', position_x: 10, position_y: 20, job_count: 15, favorited: true, reserved: true },
    { id: 2, jobfair_id: 1, enterprise_id: 2, enterprise_name: '阿里巴巴', industry: '电商', logo: 'https://placehold.co/100x100/ff6f00/white?text=Alibaba&font=roboto', booth_number: 'A02', floor: '1', area: 'A区', position_x: 30, position_y: 20, job_count: 20, favorited: false, reserved: false },
    { id: 3, jobfair_id: 1, enterprise_id: 3, enterprise_name: '字节跳动', industry: '互联网', logo: 'https://placehold.co/100x100/fe2c55/white?text=ByteDance&font=roboto', booth_number: 'B01', floor: '1', area: 'B区', position_x: 50, position_y: 20, job_count: 12, favorited: true, reserved: false },
    { id: 4, jobfair_id: 1, enterprise_id: 4, enterprise_name: '华为技术', industry: '通信', logo: 'https://placehold.co/100x100/cf0a2c/white?text=Huawei&font=roboto', booth_number: 'B02', floor: '1', area: 'B区', position_x: 70, position_y: 20, job_count: 18, favorited: false, reserved: false },
    { id: 5, jobfair_id: 1, enterprise_id: 5, enterprise_name: '网易集团', industry: '互联网', logo: 'https://placehold.co/100x100/00a4e4/white?text=NetEase&font=roboto', booth_number: 'C01', floor: '2', area: 'C区', position_x: 20, position_y: 50, job_count: 10, favorited: false, reserved: false },
    { id: 6, jobfair_id: 1, enterprise_id: 6, enterprise_name: '美团', industry: '互联网', logo: 'https://placehold.co/100x100/2facff/white?text=Meituan&font=roboto', booth_number: 'C02', floor: '2', area: 'C区', position_x: 40, position_y: 50, job_count: 8, favorited: false, reserved: false },
  ];

  private reservations: Reservation[] = [
    {
      id: 1,
      jobfair_id: 1,
      jobfair_name: '2024春季校园招聘会',
      enterprise_id: 1,
      enterprise_name: '腾讯科技',
      booth_number: 'A01',
      floor: '1楼',
      status: 'confirmed',
      reserved_at: '2024-03-14 10:30',
    },
  ];

  private checkIns: CheckInRecord[] = [];

  private queues: QueueRecord[] = [];

  private feedbacks: EnterpriseFeedback[] = [];

  private nextReservationId = 2;
  private nextQueueId = 1;
  private nextFeedbackId = 1;
  private nextCheckInId = 1;

  /**
   * 获取招聘会列表
   * 从数据库查询已发布的招聘会
   */
  async findAll(query: {
    status?: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { status, keyword, page = 1, pageSize = 10 } = query;

    try {
      const client = getSupabaseClient();
      
      // 构建查询 - 只查询已发布的招聘会
      let queryBuilder = client
        .from('jobfairs')
        .select('*', { count: 'exact' })
        .in('status', ['published', 'ongoing', 'completed'])
        .order('start_time', { ascending: false });

      // 状态筛选
      if (status && status !== 'all') {
        // 映射前端状态到数据库状态
        const statusMap: Record<string, string[]> = {
          'registering': ['published'],
          'ongoing': ['ongoing'],
          'ended': ['completed']
        };
        const dbStatuses = statusMap[status] || [status];
        queryBuilder = queryBuilder.in('status', dbStatuses);
      }

      // 关键词搜索
      if (keyword) {
        queryBuilder = queryBuilder.or(`title.ilike.%${keyword}%,location.ilike.%${keyword}%,organizer.ilike.%${keyword}%`);
      }

      // 分页
      const offset = (page - 1) * pageSize;
      const { data: jobfairs, count, error } = await queryBuilder
        .range(offset, offset + pageSize - 1);

      if (error) {
        this.logger?.error(`获取招聘会列表失败: ${error.message}`);
        // 如果数据库查询失败，返回空列表而不是模拟数据
        return {
          list: [],
          total: 0,
          page,
          pageSize,
        };
      }

      // 转换数据格式
      const list = (jobfairs || []).map(j => this.formatJobfairFromDb(j));

      return {
        list,
        total: count || 0,
        page,
        pageSize,
      };
    } catch (error) {
      this.logger?.error(`获取招聘会列表异常: ${error}`);
      return {
        list: [],
        total: 0,
        page,
        pageSize,
      };
    }
  }

  /**
   * 格式化数据库招聘会数据为前端格式
   */
  private formatJobfairFromDb(dbJobfair: any): JobFair {
    const startTime = new Date(dbJobfair.start_time);
    const endTime = new Date(dbJobfair.end_time);
    
    // 映射数据库状态到前端状态
    const statusMap: Record<string, 'registering' | 'ongoing' | 'ended'> = {
      'published': 'registering',
      'ongoing': 'ongoing',
      'completed': 'ended'
    };

    // 映射招聘会类型
    const typeMap: Record<string, 'comprehensive' | 'special' | 'online'> = {
      'comprehensive': 'comprehensive',
      'industry': 'special',
      'college': 'special',
      'enterprise': 'special',
      'internship': 'special',
      'grassroots': 'special',
      'online': 'online'
    };

    const dateStr = startTime.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    const timeStr = `${startTime.getHours().toString().padStart(2, '0')}:${startTime.getMinutes().toString().padStart(2, '0')}-${endTime.getHours().toString().padStart(2, '0')}:${endTime.getMinutes().toString().padStart(2, '0')}`;

    return {
      id: dbJobfair.id,
      name: dbJobfair.title,
      coverImage: dbJobfair.cover_image || '',
      status: statusMap[dbJobfair.status] || 'registering',
      type: typeMap[dbJobfair.jobfair_type] || 'comprehensive',
      date: dateStr,
      time: timeStr,
      location: dbJobfair.location || '',
      description: dbJobfair.description || '',
      enterprise_count: dbJobfair.enterprise_count || 0,
      student_count: dbJobfair.participant_count || 0,
      organizer: dbJobfair.organizer || '招就处',
      contact_name: dbJobfair.contact_person || '',
      contact_phone: dbJobfair.contact_phone || '',
      contact_email: '',
      registered: false,
    };
  }

  /**
   * 获取招聘会详情
   */
  async findOne(id: number) {
    // 从数据库查询
    const supabase = getSupabaseClient();
    const { data: jobfair, error } = await supabase
      .from('jobfairs')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !jobfair) {
      // 如果数据库查询失败，尝试使用内存数据
      const memoryJobfair = this.jobfairs.find((j) => j.id === id);
      if (!memoryJobfair) {
        return null;
      }
      
      const booths = this.booths.filter((b) => b.jobfair_id === id);
      return {
        ...memoryJobfair,
        enterprises: booths.map(b => ({
          id: b.enterprise_id,
          name: b.enterprise_name,
          industry: b.industry,
          job_count: b.job_count,
          jobs: ['岗位1', '岗位2', '岗位3'],
          logo: b.logo || '',
          booth_number: b.booth_number,
          floor: b.floor,
          reserved: b.reserved,
          favorited: b.favorited,
        })),
      };
    }

    // 使用 formatJobfairFromDb 格式化数据，确保包含 coverImage
    const formattedJobfair = this.formatJobfairFromDb(jobfair);
    
    // 获取参会企业和展位信息
    const booths = this.booths.filter((b) => b.jobfair_id === id);

    return {
      ...formattedJobfair,
      enterprises: booths.map(b => ({
        id: b.enterprise_id,
        name: b.enterprise_name,
        industry: b.industry,
        job_count: b.job_count,
        jobs: ['岗位1', '岗位2', '岗位3'],
        logo: b.logo || '',
        booth_number: b.booth_number,
        floor: b.floor,
        reserved: b.reserved,
        favorited: b.favorited,
      })),
    };
  }

  /**
   * 报名招聘会
   */
  async register(id: number) {
    const jobfair = this.jobfairs.find((j) => j.id === id);
    if (!jobfair) {
      return null;
    }

    jobfair.registered = true;
    jobfair.student_count++;
    return jobfair;
  }

  /**
   * 获取展位列表
   */
  async getBooths(id: number) {
    const booths = this.booths.filter((b) => b.jobfair_id === id);

    // 按楼层分组
    const floors = booths.reduce((acc, booth) => {
      const floor = acc.find(f => f.floor === booth.floor);
      if (floor) {
        floor.booths.push(booth);
      } else {
        acc.push({
          floor: booth.floor,
          name: `${booth.floor}楼`,
          booths: [booth],
        });
      }
      return acc;
    }, [] as { floor: string; name: string; booths: EnterpriseBooth[] }[]);

    return { floors };
  }

  /**
   * 预约企业
   */
  async reserve(jobfairId: number, enterpriseId: number) {
    const jobfair = this.jobfairs.find(j => j.id === jobfairId);
    const booth = this.booths.find(b => b.jobfair_id === jobfairId && b.enterprise_id === enterpriseId);

    if (!jobfair || !booth) {
      return null;
    }

    const reservation: Reservation = {
      id: this.nextReservationId++,
      jobfair_id: jobfairId,
      jobfair_name: jobfair.name,
      enterprise_id: enterpriseId,
      enterprise_name: booth.enterprise_name,
      booth_number: booth.booth_number,
      floor: booth.floor + '楼',
      status: 'confirmed',
      reserved_at: new Date().toLocaleString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    this.reservations.push(reservation);
    booth.reserved = true;

    return reservation;
  }

  /**
   * 获取我的预约
   */
  async getReservations(jobfairId?: number) {
    let reservations = [...this.reservations];

    if (jobfairId) {
      reservations = reservations.filter(r => r.jobfair_id === jobfairId);
    }

    return {
      reservations,
      checkins: this.checkIns,
    };
  }

  /**
   * 取消预约
   */
  async cancelReservation(id: number) {
    const index = this.reservations.findIndex(r => r.id === id);
    if (index === -1) {
      return null;
    }

    const reservation = this.reservations[index];
    reservation.status = 'cancelled';

    // 更新展位状态
    const booth = this.booths.find(b => 
      b.jobfair_id === reservation.jobfair_id && 
      b.enterprise_id === reservation.enterprise_id
    );
    if (booth) {
      booth.reserved = false;
    }

    return reservation;
  }

  /**
   * 签到
   */
  async checkIn(qrcode: string) {
    // 解析二维码（模拟）
    const jobfairId = parseInt(qrcode.split('_')[0]) || 1;
    const enterpriseId = parseInt(qrcode.split('_')[1]);

    const jobfair = this.jobfairs.find(j => j.id === jobfairId);
    if (!jobfair) {
      return null;
    }

    const checkIn: CheckInRecord = {
      id: this.nextCheckInId++,
      jobfair_id: jobfairId,
      jobfair_name: jobfair.name,
      check_in_time: new Date().toLocaleString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      check_in_type: 'qrcode',
    };

    if (enterpriseId) {
      const booth = this.booths.find(b => b.enterprise_id === enterpriseId);
      if (booth) {
        checkIn.enterprise_name = booth.enterprise_name;
      }
    }

    this.checkIns.push(checkIn);
    return checkIn;
  }

  /**
   * 获取排队状态
   */
  async getQueueStatus(jobfairId?: number) {
    let myQueues = [...this.queues];

    if (jobfairId) {
      myQueues = myQueues.filter(q => q.jobfair_id === jobfairId);
    }

    // 获取可排队的企业
    const availableQueues = this.booths
      .filter(b => !jobfairId || b.jobfair_id === jobfairId)
      .map(booth => ({
        enterprise_id: booth.enterprise_id,
        enterprise_name: booth.enterprise_name,
        booth_number: booth.booth_number,
        current_number: Math.floor(Math.random() * 20) + 1,
        total_waiting: Math.floor(Math.random() * 10),
        avg_wait_time: 5,
      }));

    return {
      my_queues: myQueues,
      available_queues: availableQueues,
    };
  }

  /**
   * 加入排队
   */
  async joinQueue(jobfairId: number, enterpriseId: number) {
    const jobfair = this.jobfairs.find(j => j.id === jobfairId);
    const booth = this.booths.find(b => b.jobfair_id === jobfairId && b.enterprise_id === enterpriseId);

    if (!jobfair || !booth) {
      return null;
    }

    const currentNumber = Math.floor(Math.random() * 20) + 1;
    const waitingCount = Math.floor(Math.random() * 10);

    const queue: QueueRecord = {
      id: this.nextQueueId++,
      jobfair_id: jobfairId,
      jobfair_name: jobfair.name,
      enterprise_id: enterpriseId,
      enterprise_name: booth.enterprise_name,
      booth_number: booth.booth_number,
      queue_number: currentNumber + waitingCount + 1,
      current_number: currentNumber,
      waiting_count: waitingCount,
      estimated_wait: waitingCount * 5,
      status: 'waiting',
      created_at: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    this.queues.push(queue);
    return queue;
  }

  /**
   * 取消排队
   */
  async cancelQueue(id: number) {
    const queue = this.queues.find(q => q.id === id);
    if (!queue) {
      return null;
    }

    queue.status = 'cancelled';
    return queue;
  }

  /**
   * 提交反馈
   */
  async submitFeedback(data: { jobfair_id: number; enterprise_id: number; rating: number; content: string }) {
    const jobfair = this.jobfairs.find(j => j.id === data.jobfair_id);
    const booth = this.booths.find(b => b.enterprise_id === data.enterprise_id);

    const feedback: EnterpriseFeedback = {
      id: this.nextFeedbackId++,
      jobfair_id: data.jobfair_id,
      enterprise_id: data.enterprise_id,
      enterprise_name: booth?.enterprise_name || '未知企业',
      booth_number: booth?.booth_number || '',
      rating: data.rating,
      content: data.content,
      created_at: new Date().toLocaleString('zh-CN'),
    };

    this.feedbacks.push(feedback);
    return feedback;
  }

  /**
   * 获取学生参会统计
   */
  async getStudentStats(jobfairId: number) {
    const jobfair = this.jobfairs.find(j => j.id === jobfairId);
    if (!jobfair) {
      return null;
    }

    // 模拟统计数据
    return {
      stats: {
        jobfair_name: jobfair.name,
        check_in_time: '09:30',
        enterprise_visited: 5,
        resume_submitted: 3,
        interview_count: 2,
        enterprises: [
          { id: 1, name: '腾讯科技', status: 'interviewed' },
          { id: 2, name: '阿里巴巴', status: 'submitted' },
          { id: 3, name: '字节跳动', status: 'submitted' },
          { id: 4, name: '华为技术', status: 'visited' },
          { id: 5, name: '网易集团', status: 'interviewed' },
        ],
      },
      feedbacks: this.feedbacks.filter(f => f.jobfair_id === jobfairId),
    };
  }
}
