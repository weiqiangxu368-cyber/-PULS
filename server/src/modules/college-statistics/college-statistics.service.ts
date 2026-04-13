import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院就业统计服务
 */

@Injectable()
export class CollegeStatisticsService {
  private readonly logger = new Logger(CollegeStatisticsService.name)

  /**
   * 获取就业概览统计
   */
  async getOverview(userId: number, year?: string) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return this.getEmptyOverview()
    }

    const collegeId = college.id

    // 构建年级筛选条件（默认当前毕业年份）
    const gradeFilter = year || new Date().getFullYear().toString()

    // 查询学生数据
    const { data: students } = await client
      .from('students')
      .select('employment_status, salary, employment_type')
      .eq('college_id', collegeId)
      .eq('grade', gradeFilter)

    const totalStudents = students?.length || 0
    const employedStudents = students?.filter(s => s.employment_status === 'employed').length || 0
    const furtherStudyStudents = students?.filter(s => s.employment_status === 'further_study').length || 0
    const startupStudents = students?.filter(s => s.employment_status === 'startup').length || 0
    const unemployedStudents = students?.filter(s => s.employment_status === 'unemployed').length || 0
    const otherStudents = students?.filter(s => s.employment_status === 'other').length || 0

    // 计算平均薪资
    const salaries = students?.filter(s => s.salary && s.salary > 0).map(s => s.salary) || []
    const avgSalary = salaries.length > 0 
      ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length)
      : 0

    // 就业率 = (已就业 + 升学 + 创业) / 总人数
    const employedCount = employedStudents + furtherStudyStudents + startupStudents
    const employmentRate = totalStudents > 0 
      ? Math.round((employedCount / totalStudents) * 100) 
      : 0

    return {
      totalStudents,
      employedStudents,
      furtherStudyStudents,
      startupStudents,
      unemployedStudents,
      otherStudents,
      employmentRate,
      avgSalary,
      year: gradeFilter,
    }
  }

  /**
   * 获取就业趋势统计
   */
  async getTrend(userId: number, year: string) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { months: [] }
    }

    const collegeId = college.id

    // 查询该年级学生
    const { data: students } = await client
      .from('students')
      .select('id')
      .eq('college_id', collegeId)
      .eq('grade', year)

    const studentIds = students?.map(s => s.id) || []

    if (studentIds.length === 0) {
      return { months: [] }
    }

    // 查询就业协议记录（按月统计）
    const { data: agreements } = await client
      .from('employment_agreements')
      .select('sign_date')
      .in('student_id', studentIds)
      .not('sign_date', 'is', null)
      .order('sign_date', { ascending: true })

    // 按月统计
    const monthlyStats: Record<string, number> = {}
    agreements?.forEach(agreement => {
      if (agreement.sign_date) {
        const month = agreement.sign_date.substring(0, 7) // YYYY-MM
        monthlyStats[month] = (monthlyStats[month] || 0) + 1
      }
    })

    // 转换为数组
    const months = Object.entries(monthlyStats)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month))

    return { months }
  }

  /**
   * 获取专业就业统计
   */
  async getMajorStats(userId: number, year?: string) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { majors: [] }
    }

    const collegeId = college.id
    const gradeFilter = year || new Date().getFullYear().toString()

    // 查询学生数据
    const { data: students } = await client
      .from('students')
      .select('major, employment_status, salary')
      .eq('college_id', collegeId)
      .eq('grade', gradeFilter)
      .not('major', 'is', null)

    // 按专业统计
    const majorStats: Record<string, {
      total: number
      employed: number
      furtherStudy: number
      startup: number
      unemployed: number
      salaries: number[]
    }> = {}

    students?.forEach(student => {
      const major = student.major || '未知专业'
      if (!majorStats[major]) {
        majorStats[major] = {
          total: 0,
          employed: 0,
          furtherStudy: 0,
          startup: 0,
          unemployed: 0,
          salaries: [],
        }
      }

      majorStats[major].total++
      if (student.employment_status === 'employed') {
        majorStats[major].employed++
      } else if (student.employment_status === 'further_study') {
        majorStats[major].furtherStudy++
      } else if (student.employment_status === 'startup') {
        majorStats[major].startup++
      } else if (student.employment_status === 'unemployed') {
        majorStats[major].unemployed++
      }

      if (student.salary && student.salary > 0) {
        majorStats[major].salaries.push(student.salary)
      }
    })

    // 转换为数组并计算就业率和平均薪资
    const majors = Object.entries(majorStats).map(([name, stats]) => {
      const employedCount = stats.employed + stats.furtherStudy + stats.startup
      const avgSalary = stats.salaries.length > 0
        ? Math.round(stats.salaries.reduce((a, b) => a + b, 0) / stats.salaries.length)
        : 0

      return {
        name,
        total: stats.total,
        employed: stats.employed,
        furtherStudy: stats.furtherStudy,
        startup: stats.startup,
        unemployed: stats.unemployed,
        employmentRate: stats.total > 0 ? Math.round((employedCount / stats.total) * 100) : 0,
        avgSalary,
      }
    }).sort((a, b) => b.employmentRate - a.employmentRate)

    return { majors }
  }

  /**
   * 获取就业去向分布
   */
  async getDestinationStats(userId: number, year?: string) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { destinations: [] }
    }

    const collegeId = college.id
    const gradeFilter = year || new Date().getFullYear().toString()

    // 查询学生数据
    const { data: students } = await client
      .from('students')
      .select('employment_status, employment_type, further_study_school')
      .eq('college_id', collegeId)
      .eq('grade', gradeFilter)

    // 统计就业去向
    const destinations = {
      employed: { count: 0, types: {} as Record<string, number> },
      furtherStudy: { count: 0, schools: {} as Record<string, number> },
      startup: 0,
      unemployed: 0,
      other: 0,
    }

    students?.forEach(student => {
      if (student.employment_status === 'employed') {
        destinations.employed.count++
        if (student.employment_type) {
          destinations.employed.types[student.employment_type] = 
            (destinations.employed.types[student.employment_type] || 0) + 1
        }
      } else if (student.employment_status === 'further_study') {
        destinations.furtherStudy.count++
        if (student.further_study_school) {
          destinations.furtherStudy.schools[student.further_study_school] = 
            (destinations.furtherStudy.schools[student.further_study_school] || 0) + 1
        }
      } else if (student.employment_status === 'startup') {
        destinations.startup++
      } else if (student.employment_status === 'unemployed') {
        destinations.unemployed++
      } else {
        destinations.other++
      }
    })

    return {
      destinations: [
        { name: '就业', value: destinations.employed.count },
        { name: '升学', value: destinations.furtherStudy.count },
        { name: '创业', value: destinations.startup },
        { name: '待就业', value: destinations.unemployed },
        { name: '其他', value: destinations.other },
      ],
      employmentTypes: Object.entries(destinations.employed.types)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value),
      furtherStudySchools: Object.entries(destinations.furtherStudy.schools)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10),
    }
  }

  /**
   * 获取薪资分布
   */
  async getSalaryDistribution(userId: number, year?: string) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { distribution: [] }
    }

    const collegeId = college.id
    const gradeFilter = year || new Date().getFullYear().toString()

    // 查询学生薪资数据
    const { data: students } = await client
      .from('students')
      .select('salary')
      .eq('college_id', collegeId)
      .eq('grade', gradeFilter)
      .eq('employment_status', 'employed')
      .not('salary', 'is', null)
      .gt('salary', 0)

    // 薪资区间分布
    const ranges = [
      { min: 0, max: 3000, label: '3K以下' },
      { min: 3000, max: 5000, label: '3K-5K' },
      { min: 5000, max: 8000, label: '5K-8K' },
      { min: 8000, max: 10000, label: '8K-10K' },
      { min: 10000, max: 15000, label: '10K-15K' },
      { min: 15000, max: 20000, label: '15K-20K' },
      { min: 20000, max: Infinity, label: '20K以上' },
    ]

    const distribution = ranges.map(range => {
      const count = students?.filter(s => {
        const salary = s.salary || 0
        return salary >= range.min && salary < range.max
      }).length || 0

      return {
        label: range.label,
        count,
        min: range.min,
        max: range.max,
      }
    })

    // 计算统计值
    const salaries = students?.map(s => s.salary).filter(Boolean) as number[] || []
    const avgSalary = salaries.length > 0
      ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length)
      : 0
    const maxSalary = salaries.length > 0 ? Math.max(...salaries) : 0
    const minSalary = salaries.length > 0 ? Math.min(...salaries) : 0
    const medianSalary = salaries.length > 0
      ? salaries.sort((a, b) => a - b)[Math.floor(salaries.length / 2)]
      : 0

    return {
      distribution,
      stats: {
        avg: avgSalary,
        max: maxSalary,
        min: minSalary,
        median: medianSalary,
        count: salaries.length,
      },
    }
  }

  /**
   * 获取历年对比数据
   */
  async getYearComparison(userId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { years: [] }
    }

    const collegeId = college.id

    // 查询所有年级的学生数据
    const { data: students } = await client
      .from('students')
      .select('grade, employment_status')
      .eq('college_id', collegeId)
      .not('grade', 'is', null)

    // 按年级统计
    const yearStats: Record<string, { total: number; employed: number }> = {}

    students?.forEach(student => {
      const year = student.grade
      if (!yearStats[year]) {
        yearStats[year] = { total: 0, employed: 0 }
      }
      yearStats[year].total++
      if (['employed', 'further_study', 'startup'].includes(student.employment_status || '')) {
        yearStats[year].employed++
      }
    })

    // 转换为数组
    const years = Object.entries(yearStats)
      .map(([year, stats]) => ({
        year,
        total: stats.total,
        employed: stats.employed,
        employmentRate: stats.total > 0 
          ? Math.round((stats.employed / stats.total) * 100) 
          : 0,
      }))
      .sort((a, b) => a.year.localeCompare(b.year))

    return { years }
  }

  private getEmptyOverview() {
    return {
      totalStudents: 0,
      employedStudents: 0,
      furtherStudyStudents: 0,
      startupStudents: 0,
      unemployedStudents: 0,
      otherStudents: 0,
      employmentRate: 0,
      avgSalary: 0,
      year: new Date().getFullYear().toString(),
    }
  }
}
