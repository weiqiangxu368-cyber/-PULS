import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 数据导入服务
 */

// 导入模板定义
const IMPORT_TEMPLATES = {
  students: {
    name: '学生信息导入模板',
    columns: [
      { key: 'student_id', name: '学号', required: true, type: 'string' },
      { key: 'name', name: '姓名', required: true, type: 'string' },
      { key: 'gender', name: '性别', required: true, type: 'string', options: ['男', '女'] },
      { key: 'college', name: '学院', required: true, type: 'string' },
      { key: 'major', name: '专业', required: true, type: 'string' },
      { key: 'class_name', name: '班级', required: false, type: 'string' },
      { key: 'phone', name: '手机号', required: false, type: 'string' },
      { key: 'email', name: '邮箱', required: false, type: 'string' },
      { key: 'id_card', name: '身份证号', required: false, type: 'string' },
    ],
  },
  enterprises: {
    name: '企业信息导入模板',
    columns: [
      { key: 'company_name', name: '企业名称', required: true, type: 'string' },
      { key: 'credit_code', name: '统一社会信用代码', required: true, type: 'string' },
      { key: 'industry', name: '行业', required: false, type: 'string' },
      { key: 'scale', name: '企业规模', required: false, type: 'string', options: ['1-50人', '51-200人', '201-500人', '501-1000人', '1000人以上'] },
      { key: 'contact_person', name: '联系人', required: true, type: 'string' },
      { key: 'contact_phone', name: '联系电话', required: true, type: 'string' },
      { key: 'contact_email', name: '联系邮箱', required: false, type: 'string' },
      { key: 'address', name: '企业地址', required: false, type: 'string' },
      { key: 'description', name: '企业简介', required: false, type: 'string' },
    ],
  },
  jobs: {
    name: '职位信息导入模板',
    columns: [
      { key: 'company_name', name: '企业名称', required: true, type: 'string' },
      { key: 'job_title', name: '职位名称', required: true, type: 'string' },
      { key: 'job_type', name: '职位类型', required: false, type: 'string', options: ['全职', '实习', '兼职'] },
      { key: 'salary_min', name: '薪资下限', required: false, type: 'number' },
      { key: 'salary_max', name: '薪资上限', required: false, type: 'number' },
      { key: 'workplace', name: '工作地点', required: false, type: 'string' },
      { key: 'education_required', name: '学历要求', required: false, type: 'string', options: ['不限', '大专', '本科', '硕士', '博士'] },
      { key: 'experience_required', name: '经验要求', required: false, type: 'string' },
      { key: 'recruit_count', name: '招聘人数', required: false, type: 'number' },
      { key: 'description', name: '职位描述', required: false, type: 'string' },
    ],
  },
}

@Injectable()
export class DataImportService {
  private readonly logger = new Logger(DataImportService.name)

  /**
   * 获取导入模板列表
   */
  getTemplates() {
    return Object.entries(IMPORT_TEMPLATES).map(([key, template]) => ({
      key,
      name: template.name,
      columns: template.columns,
    }))
  }

  /**
   * 获取指定模板
   */
  getTemplate(type: string) {
    const template = IMPORT_TEMPLATES[type]
    if (!template) {
      return null
    }
    return {
      key: type,
      name: template.name,
      columns: template.columns,
    }
  }

  /**
   * 生成模板CSV内容
   */
  generateTemplateCSV(type: string): string {
    const template = IMPORT_TEMPLATES[type]
    if (!template) {
      throw new BadRequestException('模板不存在')
    }

    // 表头行
    const headers = template.columns.map(c => c.name)
    // 示例行
    const example = template.columns.map(c => this.getExampleValue(c))

    return [headers.join(','), example.join(',')].join('\n')
  }

  /**
   * 验证导入数据
   */
  async validateImportData(type: string, data: Record<string, any>[]) {
    const template = IMPORT_TEMPLATES[type]
    if (!template) {
      throw new BadRequestException('模板不存在')
    }

    const errors: Array<{ row: number; column: string; message: string }> = []

    data.forEach((row, index) => {
      template.columns.forEach(col => {
        const value = row[col.name] ?? row[col.key]

        // 必填验证
        if (col.required && (value === undefined || value === null || value === '')) {
          errors.push({
            row: index + 1,
            column: col.name,
            message: `${col.name}为必填项`,
          })
          return
        }

        if (value === undefined || value === null || value === '') {
          return
        }

        // 类型验证
        if (col.type === 'number' && !Number.isFinite(Number(value))) {
          errors.push({
            row: index + 1,
            column: col.name,
            message: `${col.name}必须是数字`,
          })
        }

        // 选项验证
        if (col.options && !col.options.includes(String(value))) {
          errors.push({
            row: index + 1,
            column: col.name,
            message: `${col.name}必须是以下选项之一: ${col.options.join('、')}`,
          })
        }
      })
    })

    return {
      valid: errors.length === 0,
      total: data.length,
      errorCount: errors.length,
      errors: errors.slice(0, 100), // 最多返回100条错误
    }
  }

  /**
   * 导入学生数据
   */
  async importStudents(data: Record<string, any>[], operatorId: number) {
    const client = getSupabaseClient()
    const results = { success: 0, failed: 0, errors: [] as string[] }

    // 获取学院映射
    const { data: colleges } = await client
      .from('colleges')
      .select('id, college_name')

    const collegeMap = new Map(colleges?.map(c => [c.college_name, c.id]) || [])

    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      try {
        const collegeId = collegeMap.get(row['学院'] || row['college'])
        
        if (!collegeId) {
          results.failed++
          results.errors.push(`第${i + 1}行: 学院"${row['学院'] || row['college']}"不存在`)
          continue
        }

        // 检查学号是否已存在
        const { data: existing } = await client
          .from('students')
          .select('id')
          .eq('student_id', row['学号'] || row['student_id'])
          .single()

        if (existing) {
          // 更新已有记录
          const { error } = await client
            .from('students')
            .update({
              name: row['姓名'] || row['name'],
              gender: row['性别'] || row['gender'],
              college_id: collegeId,
              major: row['专业'] || row['major'],
              class_name: row['班级'] || row['class_name'],
              phone: row['手机号'] || row['phone'],
              email: row['邮箱'] || row['email'],
              id_card: row['身份证号'] || row['id_card'],
              updated_at: new Date().toISOString(),
            })
            .eq('student_id', row['学号'] || row['student_id'])

          if (error) {
            results.failed++
            results.errors.push(`第${i + 1}行: 更新失败 - ${error.message}`)
          } else {
            results.success++
          }
        } else {
          // 创建新用户和学生记录
          const studentId = row['学号'] || row['student_id']
          
          // 创建用户账号
          const { data: user, error: userError } = await client
            .from('users')
            .insert({
              username: studentId,
              password: 'e10adc3949ba59abbe56e057f20f883e', // 默认密码 123456
              role: 'student',
              nickname: row['姓名'] || row['name'],
              created_at: new Date().toISOString(),
            })
            .select('id')
            .single()

          if (userError || !user) {
            results.failed++
            results.errors.push(`第${i + 1}行: 创建用户失败`)
            continue
          }

          // 创建学生记录
          const { error: studentError } = await client
            .from('students')
            .insert({
              user_id: user.id,
              student_id: studentId,
              name: row['姓名'] || row['name'],
              gender: row['性别'] || row['gender'],
              college_id: collegeId,
              major: row['专业'] || row['major'],
              class_name: row['班级'] || row['class_name'],
              phone: row['手机号'] || row['phone'],
              email: row['邮箱'] || row['email'],
              id_card: row['身份证号'] || row['id_card'],
              created_at: new Date().toISOString(),
            })

          if (studentError) {
            results.failed++
            results.errors.push(`第${i + 1}行: 创建学生记录失败 - ${studentError.message}`)
          } else {
            results.success++
          }
        }
      } catch (e: any) {
        results.failed++
        results.errors.push(`第${i + 1}行: ${e.message}`)
      }
    }

    // 记录导入日志
    await this.logImport('students', data.length, results, operatorId)

    return results
  }

  /**
   * 导入企业数据
   */
  async importEnterprises(data: Record<string, any>[], operatorId: number) {
    const client = getSupabaseClient()
    const results = { success: 0, failed: 0, errors: [] as string[] }

    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      try {
        const creditCode = row['统一社会信用代码'] || row['credit_code']
        
        // 检查企业是否已存在
        const { data: existing } = await client
          .from('companies')
          .select('id')
          .eq('credit_code', creditCode)
          .single()

        if (existing) {
          // 更新已有记录
          const { error } = await client
            .from('companies')
            .update({
              company_name: row['企业名称'] || row['company_name'],
              industry: row['行业'] || row['industry'],
              scale: row['企业规模'] || row['scale'],
              contact_person: row['联系人'] || row['contact_person'],
              contact_phone: row['联系电话'] || row['contact_phone'],
              contact_email: row['联系邮箱'] || row['contact_email'],
              address: row['企业地址'] || row['address'],
              description: row['企业简介'] || row['description'],
              updated_at: new Date().toISOString(),
            })
            .eq('credit_code', creditCode)

          if (error) {
            results.failed++
            results.errors.push(`第${i + 1}行: 更新失败 - ${error.message}`)
          } else {
            results.success++
          }
        } else {
          // 创建用户账号
          const { data: user, error: userError } = await client
            .from('users')
            .insert({
              username: creditCode,
              password: 'e10adc3949ba59abbe56e057f20f883e', // 默认密码 123456
              role: 'enterprise',
              nickname: row['企业名称'] || row['company_name'],
              created_at: new Date().toISOString(),
            })
            .select('id')
            .single()

          if (userError || !user) {
            results.failed++
            results.errors.push(`第${i + 1}行: 创建用户失败`)
            continue
          }

          // 创建企业记录
          const { error: companyError } = await client
            .from('companies')
            .insert({
              user_id: user.id,
              company_name: row['企业名称'] || row['company_name'],
              credit_code: creditCode,
              industry: row['行业'] || row['industry'],
              scale: row['企业规模'] || row['scale'],
              contact_person: row['联系人'] || row['contact_person'],
              contact_phone: row['联系电话'] || row['contact_phone'],
              contact_email: row['联系邮箱'] || row['contact_email'],
              address: row['企业地址'] || row['address'],
              description: row['企业简介'] || row['description'],
              status: 'pending',
              created_at: new Date().toISOString(),
            })

          if (companyError) {
            results.failed++
            results.errors.push(`第${i + 1}行: 创建企业记录失败 - ${companyError.message}`)
          } else {
            results.success++
          }
        }
      } catch (e: any) {
        results.failed++
        results.errors.push(`第${i + 1}行: ${e.message}`)
      }
    }

    // 记录导入日志
    await this.logImport('enterprises', data.length, results, operatorId)

    return results
  }

  /**
   * 获取导入历史
   */
  async getImportHistory(params: { page?: number; pageSize?: number; type?: string }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('import_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (params.type) {
      query = query.eq('import_type', params.type)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: logs, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`获取导入历史失败: ${error.message}`)
      throw new BadRequestException('获取导入历史失败')
    }

    return {
      list: logs || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 记录导入日志
   */
  private async logImport(
    type: string,
    total: number,
    results: { success: number; failed: number; errors: string[] },
    operatorId: number
  ) {
    const client = getSupabaseClient()

    await client
      .from('import_logs')
      .insert({
        import_type: type,
        total_count: total,
        success_count: results.success,
        failed_count: results.failed,
        error_details: results.errors.slice(0, 50),
        operator_id: operatorId,
        created_at: new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error) {
          this.logger.error(`记录导入日志失败: ${error.message}`)
        }
      })
  }

  /**
   * 生成示例值
   */
  private getExampleValue(col: { type: string; options?: string[] }): string {
    if (col.options && col.options.length > 0) {
      return col.options[0]
    }
    switch (col.type) {
      case 'number':
        return '0'
      case 'string':
      default:
        return ''
    }
  }
}
