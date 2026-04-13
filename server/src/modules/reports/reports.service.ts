import { Injectable } from '@nestjs/common';

/**
 * 报表导出服务
 * 提供各类报表数据查询和处理逻辑
 */
@Injectable()
export class ReportsService {
  /**
   * 就业率统计报表
   */
  async getEmploymentRateReport(year: string, collegeId?: string) {
    return this.getMockEmploymentRateReport(year, collegeId);
  }

  /**
   * 企业招聘统计报表
   */
  async getEnterpriseStatsReport(year: string, industry?: string) {
    return this.getMockEnterpriseStatsReport(year, industry);
  }

  /**
   * 毕业生去向统计报表
   */
  async getGraduateDestinationReport(year: string, collegeId?: string) {
    return this.getMockGraduateDestinationReport(year, collegeId);
  }

  /**
   * 薪资统计报表
   */
  async getSalaryStatsReport(year: string, collegeId?: string) {
    return this.getMockSalaryStatsReport(year, collegeId);
  }

  /**
   * 招聘会汇总报表
   */
  async getJobfairSummaryReport(year: string, semester?: string) {
    return this.getMockJobfairSummaryReport(year, semester);
  }

  /**
   * 学生就业明细报表
   */
  async getStudentDetailReport(params: {
    collegeId?: string;
    major?: string;
    status?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  }) {
    return this.getMockStudentDetailReport(params);
  }

  /**
   * 学院就业对比报表
   */
  async getCollegeComparisonReport(year: string) {
    return this.getMockCollegeComparisonReport(year);
  }

  /**
   * 导出历史记录
   */
  async getExportHistory(userId: string, page: number, pageSize: number) {
    return {
      code: 200,
      data: {
        list: [
          { id: 1, reportType: '就业率统计报表', exportTime: '2024-03-15 10:30', status: 'success' },
          { id: 2, reportType: '企业招聘统计报表', exportTime: '2024-03-15 09:00', status: 'success' },
        ],
        total: 2,
        page,
        pageSize,
      },
      message: '获取导出历史记录成功',
    };
  }

  // ============ 模拟数据方法 ============

  private getMockEmploymentRateReport(year: string, collegeId?: string) {
    const total = 3256;
    const employed = 2587;
    return {
      code: 200,
      data: {
        year,
        summary: {
          total,
          employed,
          postgraduate: 486,
          abroad: 98,
          unemployed: 485,
          employmentRate: '79.5',
        },
        collegeStats: [
          { collegeId: 1, collegeName: '计算机学院', total: 328, employed: 302, rate: '92.1' },
          { collegeId: 2, collegeName: '软件学院', total: 256, employed: 230, rate: '89.8' },
          { collegeId: 3, collegeName: '经济学院', total: 312, employed: 262, rate: '84.0' },
          { collegeId: 4, collegeName: '机械工程学院', total: 289, employed: 235, rate: '81.3' },
          { collegeId: 5, collegeName: '外国语学院', total: 245, employed: 198, rate: '80.8' },
        ],
      },
      message: '获取就业率统计报表成功',
    };
  }

  private getMockEnterpriseStatsReport(year: string, industry?: string) {
    return {
      code: 200,
      data: {
        year,
        summary: {
          enterpriseTotal: 156,
          enterpriseApproved: 142,
          enterprisePending: 14,
          jobTotal: 892,
          jobActive: 658,
        },
        industryStats: [
          { industry: '互联网/IT', count: 58 },
          { industry: '制造业', count: 42 },
          { industry: '金融业', count: 36 },
          { industry: '教育', count: 28 },
          { industry: '其他', count: 92 },
        ],
      },
      message: '获取企业招聘统计报表成功',
    };
  }

  private getMockGraduateDestinationReport(year: string, collegeId?: string) {
    return {
      code: 200,
      data: {
        year,
        total: 3256,
        destinations: [
          { type: 'employment', label: '就业', count: 2344, percentage: 72.0, trend: 2.3 },
          { type: 'postgraduate', label: '升学', count: 486, percentage: 14.9, trend: 1.5 },
          { type: 'abroad', label: '出国', count: 98, percentage: 3.0, trend: 0.8 },
          { type: 'entrepreneurship', label: '创业', count: 43, percentage: 1.3, trend: 0.3 },
          { type: 'flexible', label: '灵活就业', count: 65, percentage: 2.0, trend: 0.5 },
          { type: 'unemployed', label: '待就业', count: 220, percentage: 6.8, trend: -1.2 },
        ],
        regions: [
          { region: '华东地区', count: 904, percentage: 38.6 },
          { region: '华南地区', count: 377, percentage: 16.1 },
          { region: '华北地区', count: 297, percentage: 12.7 },
          { region: '西南地区', count: 256, percentage: 10.9 },
          { region: '其他地区', count: 510, percentage: 21.7 },
        ],
      },
      message: '获取毕业生去向统计报表成功',
    };
  }

  private getMockSalaryStatsReport(year: string, collegeId?: string) {
    return {
      code: 200,
      data: {
        year,
        overall: {
          average: 8520,
          median: 7800,
          max: 25000,
          min: 3500,
          yoyChange: 8.5,
        },
        distribution: [
          { range: '5K以下', count: 141, percentage: 6.0 },
          { range: '5-8K', count: 564, percentage: 24.0 },
          { range: '8-12K', count: 765, percentage: 32.6 },
          { range: '12-15K', count: 448, percentage: 19.1 },
          { range: '15-20K', count: 282, percentage: 12.0 },
          { range: '20K以上', count: 144, percentage: 6.2 },
        ],
        majors: [
          { major: '软件工程', average: 11800, count: 128, trend: 12.5 },
          { major: '计算机科学与技术', average: 11200, count: 120, trend: 10.8 },
          { major: '金融学', average: 9500, count: 102, trend: 6.3 },
          { major: '电子信息工程', average: 9200, count: 82, trend: 8.1 },
        ],
      },
      message: '获取薪资统计报表成功',
    };
  }

  private getMockJobfairSummaryReport(year: string, semester?: string) {
    return {
      code: 200,
      data: {
        year,
        semester: semester || '全年',
        total: {
          jobFairs: 28,
          enterprises: 486,
          positions: 2340,
          applications: 15680,
          offers: 1286,
        },
        byType: [
          { type: 'large', label: '大型双选会', count: 4, enterprises: 186 },
          { type: 'special', label: '专场招聘会', count: 12, enterprises: 156 },
          { type: 'offline', label: '线下招聘会', count: 8, enterprises: 98 },
          { type: 'online', label: '线上招聘会', count: 4, enterprises: 46 },
        ],
      },
      message: '获取招聘会汇总报表成功',
    };
  }

  private getMockStudentDetailReport(params: {
    collegeId?: string;
    major?: string;
    status?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  }) {
    const students: Array<{
      id: number;
      studentId: string;
      name: string;
      gender: string;
      college: string;
      major: string;
      employmentStatus: string;
      companyName: string | null;
    }> = [];
    for (let i = 1; i <= params.pageSize; i++) {
      students.push({
        id: i,
        studentId: `2024${String(i).padStart(4, '0')}`,
        name: `学生${i}`,
        gender: i % 2 === 0 ? 'female' : 'male',
        college: '计算机学院',
        major: '软件工程',
        employmentStatus: i % 3 === 0 ? 'employed' : i % 3 === 1 ? 'pending' : 'postgraduate',
        companyName: i % 3 === 0 ? `公司${i}` : null,
      });
    }
    return {
      code: 200,
      data: {
        list: students,
        total: 100,
        page: params.page,
        pageSize: params.pageSize,
      },
      message: '获取学生就业明细报表成功',
    };
  }

  private getMockCollegeComparisonReport(year: string) {
    return {
      code: 200,
      data: {
        year,
        colleges: [
          { collegeId: 1, collegeName: '计算机学院', employmentRate: 92.1, avgSalary: 11200 },
          { collegeId: 2, collegeName: '软件学院', employmentRate: 89.8, avgSalary: 11800 },
          { collegeId: 3, collegeName: '经济学院', employmentRate: 84.0, avgSalary: 9500 },
          { collegeId: 4, collegeName: '机械工程学院', employmentRate: 81.3, avgSalary: 7500 },
          { collegeId: 5, collegeName: '外国语学院', employmentRate: 80.8, avgSalary: 6800 },
        ],
      },
      message: '获取学院就业对比报表成功',
    };
  }
}
