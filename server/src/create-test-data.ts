/**
 * 创建测试岗位和企业数据
 */

import { getSupabaseClient } from './storage/database/supabase-client';
import * as bcrypt from 'bcrypt';

async function createTestData() {
  console.log('🔧 创建测试数据...\n');

  try {
    const client = getSupabaseClient();

    // 1. 查找或创建学生用户
    console.log('📋 检查学生用户...');
    const { data: existingStudent } = await client
      .from('users')
      .select('*')
      .eq('username', 'student1')
      .single();

    if (existingStudent) {
      console.log('✅ 学生用户已存在:', existingStudent.username, 'ID:', existingStudent.id);
      
      // 检查是否有学生记录
      const { data: studentRecord } = await client
        .from('students')
        .select('*')
        .eq('user_id', existingStudent.id)
        .single();

      if (!studentRecord) {
        console.log('\n📋 创建学生记录...');
        const { data: newStudent, error: studentError } = await client
          .from('students')
          .insert({
            user_id: existingStudent.id,
            name: '张三',
            student_no: '2020001001',
            gender: 'male',
            major: '计算机科学与技术',
            grade: '大四',
            education_level: 'bachelor',
            graduation_year: 2024,
            email: 'zhangsan@example.com',
          })
          .select()
          .single();

        if (studentError) {
          console.log('创建学生记录失败:', studentError.message);
        } else {
          console.log('✅ 学生记录创建成功:', newStudent.name);
        }
      } else {
        console.log('✅ 学生记录已存在:', studentRecord.name);
      }
    }

    // 2. 创建测试企业用户
    console.log('\n📋 创建测试企业用户...');
    const password = await bcrypt.hash('123456', 10);
    
    const { data: enterpriseUser } = await client
      .from('users')
      .upsert({
        username: 'test_company',
        password: password,
        role: 'enterprise',
        nickname: '测试科技公司',
        status: 'active',
      }, { onConflict: 'username' })
      .select()
      .single();

    console.log('✅ 企业用户创建成功:', enterpriseUser?.username);

    // 2. 创建企业信息
    console.log('\n📋 创建企业信息...');
    const { data: company, error: companyError } = await client
      .from('companies')
      .insert({
        user_id: enterpriseUser?.id || 12,
        company_name: '字节跳动',
        credit_code: '91110108MA01E7R91F',
        company_type: 'private',
        industry: '互联网',
        scale: '1000+',
        address: '北京市海淀区',
        province: '北京',
        city: '北京',
        contact_person: '张经理',
        contact_phone: '13800138000',
        business_license: 'https://example.com/license.jpg',
        qualification_status: 'approved',
      })
      .select()
      .single();

    if (companyError) {
      console.log('创建企业失败:', companyError.message);
    } else {
      console.log('✅ 企业创建成功:', company.company_name);
    }

    // 3. 创建测试岗位
    console.log('\n📋 创建测试岗位...');
    const testJobs = [
      {
        company_id: company?.id || 1,
        title: '前端开发工程师',
        job_type: 'full_time',
        category: '技术',
        salary_min: 20000,
        salary_max: 35000,
        salary_type: 'monthly',
        work_place: '北京市海淀区',
        province: '北京',
        city: '北京',
        education_required: 'bachelor',
        recruitment_count: 5,
        description: '负责公司前端产品开发，使用 React/Vue 技术栈',
        requirements: '本科及以上学历，3年以上前端开发经验',
        status: 'active',
      },
      {
        company_id: company?.id || 1,
        title: '产品经理',
        job_type: 'full_time',
        category: '产品',
        salary_min: 25000,
        salary_max: 40000,
        salary_type: 'monthly',
        work_place: '北京市海淀区',
        province: '北京',
        city: '北京',
        education_required: 'bachelor',
        recruitment_count: 3,
        description: '负责产品规划、需求分析和产品设计',
        requirements: '本科及以上学历，2年以上产品经验',
        status: 'active',
      },
      {
        company_id: company?.id || 1,
        title: 'Java后端工程师',
        job_type: 'full_time',
        category: '技术',
        salary_min: 22000,
        salary_max: 38000,
        salary_type: 'monthly',
        work_place: '北京市海淀区',
        province: '北京',
        city: '北京',
        education_required: 'bachelor',
        recruitment_count: 4,
        description: '负责后端服务开发，使用 Java/Spring 技术栈',
        requirements: '本科及以上学历，3年以上 Java 开发经验',
        status: 'active',
      },
    ];

    for (const job of testJobs) {
      const { data: newJob, error: jobError } = await client
        .from('jobs')
        .insert(job)
        .select()
        .single();

      if (jobError) {
        console.log('创建岗位失败:', jobError.message);
      } else {
        console.log('✅ 岗位创建成功:', newJob.title);
      }
    }

    console.log('\n✅ 测试数据创建完成!');
  } catch (error: any) {
    console.error('\n❌ 创建失败:', error.message);
  }
}

createTestData();
