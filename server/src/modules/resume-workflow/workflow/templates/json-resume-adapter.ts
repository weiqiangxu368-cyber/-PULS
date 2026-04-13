/**
 * JSON Resume Schema 适配器
 * 将内部 ResumeJSON 格式转换为 JSON Resume 标准格式
 * 
 * JSON Resume 标准: https://jsonresume.org/schema/
 */

import { ResumeJSON } from '../state';
import * as dayjs from 'dayjs';

/**
 * JSON Resume 标准格式
 */
export interface JsonResumeSchema {
  basics: {
    name: string;
    label?: string;
    image?: string;
    email?: string;
    phone?: string;
    url?: string;
    summary?: string;
    location?: {
      address?: string;
      postalCode?: string;
      city?: string;
      countryCode?: string;
      region?: string;
    };
    profiles?: Array<{
      network: string;
      username: string;
      url?: string;
    }>;
  };
  work?: Array<{
    name: string;
    position: string;
    url?: string;
    startDate: string;
    endDate?: string;
    summary?: string;
    highlights?: string[];
  }>;
  volunteer?: Array<{
    organization: string;
    position: string;
    url?: string;
    startDate: string;
    endDate?: string;
    summary?: string;
    highlights?: string[];
  }>;
  education?: Array<{
    institution: string;
    url?: string;
    area: string;
    studyType: string;
    startDate: string;
    endDate?: string;
    gpa?: string;
    courses?: string[];
  }>;
  awards?: Array<{
    title: string;
    date: string;
    awarder: string;
    summary?: string;
  }>;
  certificates?: Array<{
    name: string;
    date: string;
    issuer: string;
    url?: string;
  }>;
  publications?: Array<{
    name: string;
    publisher?: string;
    releaseDate?: string;
    url?: string;
    summary?: string;
  }>;
  skills?: Array<{
    name: string;
    level?: string;
    keywords?: string[];
  }>;
  languages?: Array<{
    language: string;
    fluency: string;
  }>;
  interests?: Array<{
    name: string;
    keywords?: string[];
  }>;
  references?: Array<{
    name: string;
    reference: string;
  }>;
  projects?: Array<{
    name: string;
    description?: string;
    highlights?: string[];
    keywords?: string[];
    startDate?: string;
    endDate?: string;
    url?: string;
    roles?: string[];
    entity?: string;
    type?: string;
  }>;
}

/**
 * 将内部 ResumeJSON 转换为 JSON Resume 标准格式
 */
export function toJsonResume(resume: ResumeJSON): JsonResumeSchema {
  const formatDate = (date: string): string => {
    if (!date) return '';
    // 尝试解析各种日期格式
    const parsed = dayjs(date);
    if (parsed.isValid()) {
      return parsed.format('YYYY-MM-DD');
    }
    return date;
  };

  // 转换教育经历
  const education = (resume.education || []).map((edu) => ({
    institution: edu.school || '',
    area: edu.major || '',
    studyType: edu.degree || '',
    startDate: formatDate(edu.startDate),
    endDate: edu.endDate ? formatDate(edu.endDate) : undefined,
    gpa: edu.gpa || undefined,
    courses: edu.achievements || [],
  }));

  // 转换工作经历
  const work = (resume.workExperience || []).map((exp) => ({
    name: exp.company || '',
    position: exp.position || '',
    startDate: formatDate(exp.startDate),
    endDate: exp.endDate ? formatDate(exp.endDate) : undefined,
    summary: exp.description || '',
    highlights: exp.achievements || [],
  }));

  // 转换项目经历
  const projects = (resume.projectExperience || []).map((proj) => ({
    name: proj.name || '',
    description: proj.description || '',
    startDate: formatDate(proj.startDate),
    endDate: proj.endDate ? formatDate(proj.endDate) : undefined,
    highlights: proj.achievements || [],
    keywords: proj.technologies || [],
    roles: proj.role ? [proj.role] : [],
  }));

  // 转换技能
  const skills = (resume.skills || []).map((skill) => ({
    name: skill.category || '',
    level: skill.level || undefined,
    keywords: skill.items || [],
  }));

  // 转换证书
  const certificates = (resume.certificates || []).map((cert) => ({
    name: cert.name || '',
    date: formatDate(cert.date),
    issuer: cert.issuer || '',
  }));

  // 转换语言
  const languages = (resume.languages || []).map((lang) => ({
    language: lang.name || '',
    fluency: lang.level || '',
  }));

  // 转换兴趣
  const interests = (resume.interests || []).map((interest) => ({
    name: interest,
    keywords: [],
  }));

  // 转换奖项
  const awards = (resume.awards || []).map((award) => ({
    title: award,
    date: '',
    awarder: '',
    summary: '',
  }));

  // 构建基础信息
  const basics = {
    name: resume.basicInfo?.name || '',
    label: resume.basicInfo?.summary?.slice(0, 50) || undefined,
    image: resume.basicInfo?.avatar || undefined,
    email: resume.basicInfo?.email || undefined,
    phone: resume.basicInfo?.phone || undefined,
    summary: resume.basicInfo?.summary || undefined,
    location: resume.basicInfo?.location
      ? {
          city: resume.basicInfo.location,
        }
      : undefined,
  };

  // 清理 undefined 值
  return cleanUndefined({
    basics,
    work: work.length > 0 ? work : undefined,
    education: education.length > 0 ? education : undefined,
    projects: projects.length > 0 ? projects : undefined,
    skills: skills.length > 0 ? skills : undefined,
    certificates: certificates.length > 0 ? certificates : undefined,
    languages: languages.length > 0 ? languages : undefined,
    interests: interests.length > 0 ? interests : undefined,
    awards: awards.length > 0 ? awards : undefined,
  }) as JsonResumeSchema;
}

/**
 * 清理对象中的 undefined 值
 */
function cleanUndefined(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(cleanUndefined).filter((v) => v !== undefined);
  }

  const cleaned: any = {};
  for (const key in obj) {
    if (obj[key] !== undefined) {
      cleaned[key] = cleanUndefined(obj[key]);
    }
  }
  return cleaned;
}

/**
 * 从 LLM 生成的文本内容解析为 ResumeJSON
 * 用于兼容现有的生成流程
 */
export function parseGeneratedContent(content: string): Partial<ResumeJSON> {
  const result: Partial<ResumeJSON> = {
    basicInfo: {} as any,
    education: [],
    workExperience: [],
    projectExperience: [],
    skills: [],
    certificates: [],
    languages: [],
  };

  // 简单的文本解析逻辑
  const lines = content.split('\n');
  let currentSection = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // 识别章节标题
    if (trimmed.includes('基本信息') || trimmed.includes('个人简介')) {
      currentSection = 'basic';
    } else if (trimmed.includes('教育背景')) {
      currentSection = 'education';
    } else if (trimmed.includes('工作经历')) {
      currentSection = 'work';
    } else if (trimmed.includes('项目经历')) {
      currentSection = 'project';
    } else if (trimmed.includes('技能')) {
      currentSection = 'skills';
    } else if (trimmed.includes('证书') || trimmed.includes('荣誉')) {
      currentSection = 'certificates';
    }
  }

  return result;
}
