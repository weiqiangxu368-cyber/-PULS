/**
 * AI简历制作相关 DTO
 */

// 基本信息
export interface BasicInfo {
  name: string;
  gender: string;
  age: string;
  phone: string;
  email: string;
  targetPosition: string;
  expectedSalary: string;
  selfIntroduction: string;
}

// 教育背景
export interface Education {
  school: string;
  degree: string;
  major: string;
  startTime: string;
  endTime: string;
  courses: string;
  gpa: string;
}

// 工作经历
export interface Experience {
  company: string;
  position: string;
  startTime: string;
  endTime: string;
  description: string;
  achievements: string;
}

// 项目经验
export interface Project {
  name: string;
  role: string;
  techStack: string;
  startTime: string;
  endTime: string;
  description: string;
  results: string;
}

// 技能特长
export interface Skills {
  technical: string;
  languages: string;
  certificates: string;
  other: string;
}

// 生成简历请求
export interface GenerateResumeRequest {
  user_info: BasicInfo;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  skills: Skills;
  template_id: number;
  generate_level: 'basic' | 'professional' | 'premium';
}

// 简历内容
export interface ResumeContent {
  personal_info: any;
  education: any[];
  experience: any[];
  projects: any[];
  skills: any;
}

// 生成简历响应
export interface GenerateResumeResponse {
  resume_id: number;
  sections: ResumeContent;
  html_content: string;
  suggestions: string[];
}

// 导出简历请求
export interface ExportResumeRequest {
  resume_id: number;
  format: 'pdf' | 'word' | 'image';
  template_id: number;
}

// 导出简历响应
export interface ExportResumeResponse {
  download_url: string;
  expire_time: string;
  file_size: string;
}
