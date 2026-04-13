import { getSupabaseClient } from './storage/database/supabase-client';

async function queryData() {
  const client = getSupabaseClient();
  
  console.log('📊 数据库查询结果\n');
  
  // 1. 查询用户
  console.log('=== 用户表 (users) ===');
  const { data: users } = await client.from('users').select('id, username, role, nickname, created_at');
  console.log(JSON.stringify(users, null, 2));
  
  // 2. 查询学生
  console.log('\n=== 学生表 (students) ===');
  const { data: students } = await client.from('students').select('*');
  console.log(JSON.stringify(students, null, 2));
  
  // 3. 查询简历
  console.log('\n=== 简历表 (resumes) ===');
  const { data: resumes } = await client.from('resumes').select('*');
  console.log(JSON.stringify(resumes, null, 2));
  
  // 4. 查询企业
  console.log('\n=== 企业表 (companies) ===');
  const { data: companies } = await client.from('companies').select('id, company_name, industry, created_at');
  console.log(JSON.stringify(companies, null, 2));
  
  // 5. 查询岗位
  console.log('\n=== 岗位表 (jobs) ===');
  const { data: jobs } = await client.from('jobs').select('id, title, status, created_at');
  console.log(JSON.stringify(jobs, null, 2));
}

queryData();
