/**
 * 简历 HTML 模板库
 * 参考 JSON Resume 开源主题设计
 */

import { JsonResumeSchema } from './json-resume-adapter';
import * as Handlebars from 'handlebars';

// 注册 Handlebars 辅助函数
Handlebars.registerHelper('formatDate', function (date: string) {
  if (!date) return '至今';
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
});

Handlebars.registerHelper('eq', function (a: any, b: any) {
  return a === b;
});

/**
 * 模板元信息
 */
export interface HtmlTemplateMeta {
  id: string;
  name: string;
  description: string;
  style: 'single-column' | 'two-column' | 'compact' | 'creative';
  color: string;
  preview: string;
}

/**
 * 所有可用模板
 */
export const HTML_TEMPLATES: HtmlTemplateMeta[] = [
  {
    id: 'even',
    name: 'Even 简约',
    description: '极简现代风格，清晰的视觉层次，适合互联网和科技行业',
    style: 'single-column',
    color: '#2c3e50',
    preview: '简洁、专业、易读',
  },
  {
    id: 'macchiato',
    name: 'Macchiato 双栏',
    description: '双栏布局，左侧技能/教育，右侧经历，内容丰富',
    style: 'two-column',
    color: '#8e44ad',
    preview: '信息密集、现代感',
  },
  {
    id: 'spacious',
    name: 'Spacious 商务',
    description: '宽松留白，适合金融、咨询等传统行业',
    style: 'single-column',
    color: '#34495e',
    preview: '大气、稳重、专业',
  },
  {
    id: 'paper',
    name: 'Paper 学术',
    description: '学术论文风格，适合研究生和科研岗位',
    style: 'single-column',
    color: '#1a1a1a',
    preview: '学术、严谨、规范',
  },
  {
    id: 'stackoverflow',
    name: 'StackOverflow 技术',
    description: '技术栈突出展示，适合程序员和工程师',
    style: 'single-column',
    color: '#f48024',
    preview: '技术导向、清晰明了',
  },
  {
    id: 'elegant',
    name: 'Elegant 优雅',
    description: '优雅商务风格，适合管理和销售岗位',
    style: 'compact',
    color: '#2c3e50',
    preview: '优雅、精致、商务',
  },
];

/**
 * Even 模板 - 极简现代风格
 */
const EVEN_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{{basics.name}} - 简历</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      background: #fff;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    header { 
      border-bottom: 2px solid #2c3e50; 
      padding-bottom: 20px; 
      margin-bottom: 30px;
    }
    h1 { 
      font-size: 32px; 
      font-weight: 600; 
      color: #2c3e50;
      margin-bottom: 8px;
    }
    .subtitle {
      color: #666;
      font-size: 16px;
      margin-bottom: 15px;
    }
    .contact-info { 
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      font-size: 14px;
      color: #555;
    }
    .contact-info span {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    section { 
      margin-bottom: 30px; 
    }
    h2 { 
      font-size: 18px;
      font-weight: 600;
      color: #2c3e50;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 15px;
      padding-bottom: 8px;
      border-bottom: 1px solid #eee;
    }
    .entry { 
      margin-bottom: 25px; 
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 8px;
    }
    .entry-title { 
      font-size: 16px; 
      font-weight: 600;
      color: #333;
    }
    .entry-subtitle {
      color: #666;
      font-size: 14px;
    }
    .entry-date {
      font-size: 14px;
      color: #888;
    }
    .entry-content {
      font-size: 14px;
      color: #555;
    }
    ul {
      margin-left: 20px;
      margin-top: 8px;
    }
    li {
      margin-bottom: 5px;
    }
    .skills-container {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
    }
    .skill-group {
      flex: 1;
      min-width: 200px;
    }
    .skill-group h3 {
      font-size: 14px;
      font-weight: 600;
      color: #2c3e50;
      margin-bottom: 8px;
    }
    .skill-keywords {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .skill-keyword {
      background: #f5f5f5;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 13px;
      color: #555;
    }
    .summary {
      font-size: 15px;
      color: #444;
      line-height: 1.7;
    }
    @media print {
      body { padding: 20px; }
    }
  </style>
</head>
<body>
  <header>
    <h1>{{basics.name}}</h1>
    {{#if basics.label}}
    <div class="subtitle">{{basics.label}}</div>
    {{/if}}
    <div class="contact-info">
      {{#if basics.email}}<span>📧 {{basics.email}}</span>{{/if}}
      {{#if basics.phone}}<span>📱 {{basics.phone}}</span>{{/if}}
      {{#if basics.location.city}}<span>📍 {{basics.location.city}}</span>{{/if}}
    </div>
  </header>

  {{#if basics.summary}}
  <section>
    <h2>个人简介</h2>
    <p class="summary">{{basics.summary}}</p>
  </section>
  {{/if}}

  {{#if work.length}}
  <section>
    <h2>工作经历</h2>
    {{#each work}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{position}}</div>
          <div class="entry-subtitle">{{name}}</div>
        </div>
        <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      </div>
      {{#if summary}}
      <div class="entry-content">{{summary}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if projects.length}}
  <section>
    <h2>项目经历</h2>
    {{#each projects}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{name}}</div>
          {{#if roles.length}}
          <div class="entry-subtitle">{{#each roles}}{{this}}{{/each}}</div>
          {{/if}}
        </div>
        <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      </div>
      {{#if description}}
      <div class="entry-content">{{description}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
      {{#if keywords.length}}
      <div class="skill-keywords" style="margin-top: 8px;">
        {{#each keywords}}
        <span class="skill-keyword">{{this}}</span>
        {{/each}}
      </div>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if education.length}}
  <section>
    <h2>教育背景</h2>
    {{#each education}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{area}}</div>
          <div class="entry-subtitle">{{institution}} · {{studyType}}</div>
        </div>
        <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      </div>
      {{#if gpa}}
      <div class="entry-content">GPA: {{gpa}}</div>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if skills.length}}
  <section>
    <h2>技能特长</h2>
    <div class="skills-container">
      {{#each skills}}
      <div class="skill-group">
        <h3>{{name}}</h3>
        <div class="skill-keywords">
          {{#each keywords}}
          <span class="skill-keyword">{{this}}</span>
          {{/each}}
        </div>
      </div>
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if certificates.length}}
  <section>
    <h2>资格证书</h2>
    <div class="skills-container">
      {{#each certificates}}
      <div class="skill-keyword">{{name}} - {{issuer}} ({{formatDate date}})</div>
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if languages.length}}
  <section>
    <h2>语言能力</h2>
    <div class="skills-container">
      {{#each languages}}
      <span class="skill-keyword">{{language}} ({{fluency}})</span>
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if interests.length}}
  <section>
    <h2>兴趣爱好</h2>
    <div class="skills-container">
      {{#each interests}}
      <span class="skill-keyword">{{name}}</span>
      {{/each}}
    </div>
  </section>
  {{/if}}
</body>
</html>
`;

/**
 * Macchiato 模板 - 双栏布局
 */
const MACCHIATO_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{{basics.name}} - 简历</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      color: #333;
      background: #fff;
      display: flex;
      min-height: 100vh;
    }
    .sidebar {
      width: 280px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      padding: 40px 25px;
    }
    .main {
      flex: 1;
      padding: 40px;
    }
    .avatar {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: rgba(255,255,255,0.2);
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 48px;
      color: #fff;
    }
    .sidebar h1 {
      font-size: 24px;
      margin-bottom: 5px;
    }
    .sidebar h2 {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 2px;
      opacity: 0.8;
      margin-top: 30px;
      margin-bottom: 15px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255,255,255,0.2);
    }
    .sidebar-section {
      margin-bottom: 20px;
    }
    .contact-item {
      font-size: 13px;
      margin-bottom: 10px;
      opacity: 0.9;
    }
    .skill-item {
      margin-bottom: 15px;
    }
    .skill-name {
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 5px;
    }
    .skill-bar {
      height: 4px;
      background: rgba(255,255,255,0.2);
      border-radius: 2px;
      overflow: hidden;
    }
    .skill-progress {
      height: 100%;
      background: #fff;
      border-radius: 2px;
    }
    .skill-keywords {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .skill-tag {
      background: rgba(255,255,255,0.15);
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 12px;
    }
    .main h2 {
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #667eea;
      margin-top: 30px;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #667eea;
    }
    .main h2:first-child {
      margin-top: 0;
    }
    .entry {
      margin-bottom: 25px;
      position: relative;
      padding-left: 20px;
    }
    .entry::before {
      content: '';
      position: absolute;
      left: 0;
      top: 8px;
      width: 8px;
      height: 8px;
      background: #667eea;
      border-radius: 50%;
    }
    .entry-title {
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }
    .entry-subtitle {
      font-size: 14px;
      color: #667eea;
      margin: 3px 0;
    }
    .entry-date {
      font-size: 13px;
      color: #888;
      margin-bottom: 8px;
    }
    .entry-content {
      font-size: 14px;
      color: #555;
    }
    ul {
      margin-left: 18px;
      margin-top: 8px;
    }
    li {
      font-size: 14px;
      color: #555;
      margin-bottom: 4px;
    }
    .summary {
      font-size: 14px;
      color: #555;
      line-height: 1.7;
    }
    @media print {
      body { display: block; }
      .sidebar { width: 100%; padding: 20px; }
      .main { padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="sidebar">
    <div class="avatar">{{basics.name.[0]}}</div>
    <h1>{{basics.name}}</h1>
    
    <h2>联系方式</h2>
    <div class="sidebar-section">
      {{#if basics.email}}
      <div class="contact-item">📧 {{basics.email}}</div>
      {{/if}}
      {{#if basics.phone}}
      <div class="contact-item">📱 {{basics.phone}}</div>
      {{/if}}
      {{#if basics.location.city}}
      <div class="contact-item">📍 {{basics.location.city}}</div>
      {{/if}}
    </div>

    {{#if skills.length}}
    <h2>技能特长</h2>
    <div class="sidebar-section">
      {{#each skills}}
      <div class="skill-item">
        <div class="skill-name">{{name}}</div>
        <div class="skill-keywords">
          {{#each keywords}}
          <span class="skill-tag">{{this}}</span>
          {{/each}}
        </div>
      </div>
      {{/each}}
    </div>
    {{/if}}

    {{#if languages.length}}
    <h2>语言能力</h2>
    <div class="sidebar-section">
      {{#each languages}}
      <div class="contact-item">{{language}} - {{fluency}}</div>
      {{/each}}
    </div>
    {{/if}}

    {{#if interests.length}}
    <h2>兴趣爱好</h2>
    <div class="sidebar-section">
      <div class="skill-keywords">
        {{#each interests}}
        <span class="skill-tag">{{name}}</span>
        {{/each}}
      </div>
    </div>
    {{/if}}
  </div>

  <div class="main">
    {{#if basics.summary}}
    <h2>个人简介</h2>
    <p class="summary">{{basics.summary}}</p>
    {{/if}}

    {{#if work.length}}
    <h2>工作经历</h2>
    {{#each work}}
    <div class="entry">
      <div class="entry-title">{{position}}</div>
      <div class="entry-subtitle">{{name}}</div>
      <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      {{#if summary}}
      <div class="entry-content">{{summary}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
    {{/if}}

    {{#if projects.length}}
    <h2>项目经历</h2>
    {{#each projects}}
    <div class="entry">
      <div class="entry-title">{{name}}</div>
      {{#if roles.length}}
      <div class="entry-subtitle">{{#each roles}}{{this}}{{/each}}</div>
      {{/if}}
      <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      {{#if description}}
      <div class="entry-content">{{description}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
    {{/if}}

    {{#if education.length}}
    <h2>教育背景</h2>
    {{#each education}}
    <div class="entry">
      <div class="entry-title">{{area}}</div>
      <div class="entry-subtitle">{{institution}} · {{studyType}}</div>
      <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      {{#if gpa}}
      <div class="entry-content">GPA: {{gpa}}</div>
      {{/if}}
    </div>
    {{/each}}
    {{/if}}

    {{#if certificates.length}}
    <h2>资格证书</h2>
    <div class="entry-content">
      {{#each certificates}}
      <div>{{name}} - {{issuer}} ({{formatDate date}})</div>
      {{/each}}
    </div>
    {{/if}}
  </div>
</body>
</html>
`;

/**
 * Spacious 模板 - 宽松商务
 */
const SPACIOUS_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{{basics.name}} - 简历</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Georgia', 'Times New Roman', serif;
      line-height: 1.8;
      color: #2c3e50;
      background: #fff;
      padding: 60px 80px;
      max-width: 900px;
      margin: 0 auto;
    }
    header { 
      text-align: center;
      padding-bottom: 30px;
      margin-bottom: 40px;
      border-bottom: 1px solid #ddd;
    }
    h1 { 
      font-size: 36px;
      font-weight: 400;
      letter-spacing: 4px;
      margin-bottom: 15px;
    }
    .contact-info { 
      font-size: 14px;
      color: #7f8c8d;
      display: flex;
      justify-content: center;
      gap: 30px;
    }
    section { 
      margin-bottom: 40px; 
    }
    h2 { 
      font-size: 18px;
      font-weight: 400;
      text-transform: uppercase;
      letter-spacing: 3px;
      margin-bottom: 20px;
      color: #34495e;
    }
    .entry { 
      margin-bottom: 30px;
      padding-left: 20px;
      border-left: 2px solid #ecf0f1;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .entry-title { 
      font-size: 17px;
      font-weight: 600;
    }
    .entry-subtitle {
      font-style: italic;
      color: #7f8c8d;
      margin: 5px 0;
    }
    .entry-date {
      font-size: 13px;
      color: #95a5a6;
    }
    .entry-content {
      font-size: 14px;
      color: #5d6d7e;
    }
    ul {
      list-style: none;
      margin-top: 10px;
    }
    li {
      position: relative;
      padding-left: 20px;
      margin-bottom: 8px;
    }
    li::before {
      content: '—';
      position: absolute;
      left: 0;
      color: #bdc3c7;
    }
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }
    .skill-group h3 {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 10px;
      color: #34495e;
    }
    .skill-list {
      font-size: 13px;
      color: #5d6d7e;
    }
    .summary {
      font-size: 15px;
      color: #5d6d7e;
      text-align: center;
      max-width: 600px;
      margin: 0 auto;
    }
    @media print {
      body { padding: 40px; }
    }
  </style>
</head>
<body>
  <header>
    <h1>{{basics.name}}</h1>
    <div class="contact-info">
      {{#if basics.email}}<span>{{basics.email}}</span>{{/if}}
      {{#if basics.phone}}<span>{{basics.phone}}</span>{{/if}}
      {{#if basics.location.city}}<span>{{basics.location.city}}</span>{{/if}}
    </div>
  </header>

  {{#if basics.summary}}
  <section>
    <h2>个人简介</h2>
    <p class="summary">{{basics.summary}}</p>
  </section>
  {{/if}}

  {{#if work.length}}
  <section>
    <h2>工作经历</h2>
    {{#each work}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{position}}</div>
          <div class="entry-subtitle">{{name}}</div>
        </div>
        <div class="entry-date">{{formatDate startDate}} — {{formatDate endDate}}</div>
      </div>
      {{#if summary}}
      <div class="entry-content">{{summary}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if projects.length}}
  <section>
    <h2>项目经历</h2>
    {{#each projects}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{name}}</div>
          {{#if roles.length}}
          <div class="entry-subtitle">{{#each roles}}{{this}}{{/each}}</div>
          {{/if}}
        </div>
        <div class="entry-date">{{formatDate startDate}} — {{formatDate endDate}}</div>
      </div>
      {{#if description}}
      <div class="entry-content">{{description}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if education.length}}
  <section>
    <h2>教育背景</h2>
    {{#each education}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{area}}</div>
          <div class="entry-subtitle">{{institution}} · {{studyType}}</div>
        </div>
        <div class="entry-date">{{formatDate startDate}} — {{formatDate endDate}}</div>
      </div>
      {{#if gpa}}
      <div class="entry-content">GPA: {{gpa}}</div>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if skills.length}}
  <section>
    <h2>技能特长</h2>
    <div class="skills-grid">
      {{#each skills}}
      <div class="skill-group">
        <h3>{{name}}</h3>
        <div class="skill-list">{{#each keywords}}{{this}}{{#unless @last}} · {{/unless}}{{/each}}</div>
      </div>
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if certificates.length}}
  <section>
    <h2>资格证书</h2>
    <div class="entry-content">
      {{#each certificates}}
      <span>{{name}} — {{issuer}} ({{formatDate date}})</span>{{#unless @last}} · {{/unless}}
      {{/each}}
    </div>
  </section>
  {{/if}}
</body>
</html>
`;

/**
 * Paper 模板 - 学术风格
 */
const PAPER_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{{basics.name}} - 简历</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Times New Roman', 'SimSun', serif;
      line-height: 1.6;
      color: #1a1a1a;
      background: #fff;
      padding: 50px 60px;
      max-width: 800px;
      margin: 0 auto;
    }
    header { 
      text-align: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #1a1a1a;
    }
    h1 { 
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 2px;
      margin-bottom: 10px;
    }
    .contact-info { 
      font-size: 12px;
      color: #666;
    }
    .contact-info span {
      margin: 0 10px;
    }
    section { 
      margin-bottom: 25px; 
    }
    h2 { 
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 15px;
      padding-bottom: 5px;
      border-bottom: 1px solid #ccc;
    }
    .entry { 
      margin-bottom: 20px;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 5px;
    }
    .entry-title { 
      font-size: 13px;
      font-weight: 700;
    }
    .entry-subtitle {
      font-size: 12px;
      color: #444;
      font-style: italic;
    }
    .entry-date {
      font-size: 12px;
      color: #666;
    }
    .entry-content {
      font-size: 12px;
      color: #333;
      text-align: justify;
    }
    ul {
      margin-left: 20px;
      margin-top: 5px;
    }
    li {
      font-size: 12px;
      margin-bottom: 3px;
    }
    .summary {
      font-size: 12px;
      text-align: justify;
      color: #333;
    }
    .skills-list {
      font-size: 12px;
      color: #333;
    }
    .skills-list span {
      margin-right: 15px;
    }
    @media print {
      body { padding: 30px 40px; }
    }
  </style>
</head>
<body>
  <header>
    <h1>{{basics.name}}</h1>
    <div class="contact-info">
      {{#if basics.email}}<span>{{basics.email}}</span>{{/if}}
      {{#if basics.phone}}<span>{{basics.phone}}</span>{{/if}}
      {{#if basics.location.city}}<span>{{basics.location.city}}</span>{{/if}}
    </div>
  </header>

  {{#if basics.summary}}
  <section>
    <h2>Summary</h2>
    <p class="summary">{{basics.summary}}</p>
  </section>
  {{/if}}

  {{#if education.length}}
  <section>
    <h2>Education</h2>
    {{#each education}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <span class="entry-title">{{institution}}</span>
          <span class="entry-subtitle"> — {{studyType}}, {{area}}</span>
        </div>
        <span class="entry-date">{{formatDate startDate}} — {{formatDate endDate}}</span>
      </div>
      {{#if gpa}}
      <div class="entry-content">GPA: {{gpa}}</div>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if work.length}}
  <section>
    <h2>Experience</h2>
    {{#each work}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <span class="entry-title">{{name}}</span>
          <span class="entry-subtitle"> — {{position}}</span>
        </div>
        <span class="entry-date">{{formatDate startDate}} — {{formatDate endDate}}</span>
      </div>
      {{#if summary}}
      <div class="entry-content">{{summary}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if projects.length}}
  <section>
    <h2>Projects</h2>
    {{#each projects}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{name}}</span>
        <span class="entry-date">{{formatDate startDate}} — {{formatDate endDate}}</span>
      </div>
      {{#if description}}
      <div class="entry-content">{{description}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if skills.length}}
  <section>
    <h2>Skills</h2>
    <div class="skills-list">
      {{#each skills}}
      <strong>{{name}}:</strong> {{#each keywords}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
      {{#unless @last}}; {{/unless}}
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if certificates.length}}
  <section>
    <h2>Certificates</h2>
    <div class="skills-list">
      {{#each certificates}}
      {{name}} ({{issuer}}, {{formatDate date}}){{#unless @last}}; {{/unless}}
      {{/each}}
    </div>
  </section>
  {{/if}}
</body>
</html>
`;

/**
 * StackOverflow 模板 - 技术风格
 */
const STACKOVERFLOW_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{{basics.name}} - 简历</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #242729;
      background: #fff;
      padding: 30px 40px;
      max-width: 850px;
      margin: 0 auto;
    }
    header { 
      padding-bottom: 20px;
      margin-bottom: 25px;
      border-bottom: 5px solid #f48024;
    }
    h1 { 
      font-size: 28px;
      font-weight: 400;
      color: #232639;
      margin-bottom: 10px;
    }
    .contact-info { 
      font-size: 14px;
      color: #6a737c;
      display: flex;
      gap: 20px;
    }
    section { 
      margin-bottom: 25px; 
    }
    h2 { 
      font-size: 19px;
      font-weight: 400;
      color: #232639;
      margin-bottom: 15px;
      padding-bottom: 8px;
      border-bottom: 1px solid #d6d9dc;
    }
    .entry { 
      margin-bottom: 20px;
      padding: 15px;
      background: #fafafb;
      border-left: 3px solid #f48024;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .entry-title { 
      font-size: 16px;
      font-weight: 600;
      color: #0077cc;
    }
    .entry-subtitle {
      font-size: 14px;
      color: #6a737c;
    }
    .entry-date {
      font-size: 13px;
      color: #6a737c;
      background: #e1ecf4;
      padding: 2px 8px;
      border-radius: 3px;
    }
    .entry-content {
      font-size: 14px;
      color: #3b4045;
      margin-top: 8px;
    }
    ul {
      margin-left: 20px;
      margin-top: 8px;
    }
    li {
      font-size: 14px;
      color: #3b4045;
      margin-bottom: 4px;
    }
    .tech-tags {
      margin-top: 10px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .tech-tag {
      background: #e1ecf4;
      color: #39739d;
      padding: 4px 10px;
      border-radius: 3px;
      font-size: 12px;
      font-weight: 500;
    }
    .skills-container {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .skill-tag {
      background: #5eba7d;
      color: #fff;
      padding: 6px 12px;
      border-radius: 3px;
      font-size: 13px;
    }
    .summary {
      font-size: 14px;
      color: #3b4045;
      background: #fdf7e2;
      padding: 15px;
      border-left: 4px solid #f48024;
    }
    @media print {
      body { padding: 20px; }
      .entry { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header>
    <h1>{{basics.name}}</h1>
    <div class="contact-info">
      {{#if basics.email}}<span>📧 {{basics.email}}</span>{{/if}}
      {{#if basics.phone}}<span>📱 {{basics.phone}}</span>{{/if}}
      {{#if basics.location.city}}<span>📍 {{basics.location.city}}</span>{{/if}}
    </div>
  </header>

  {{#if basics.summary}}
  <section>
    <div class="summary">{{basics.summary}}</div>
  </section>
  {{/if}}

  {{#if skills.length}}
  <section>
    <h2>技术栈</h2>
    <div class="skills-container">
      {{#each skills}}
      {{#each keywords}}
      <span class="skill-tag">{{this}}</span>
      {{/each}}
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if work.length}}
  <section>
    <h2>工作经历</h2>
    {{#each work}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{position}}</div>
          <div class="entry-subtitle">{{name}}</div>
        </div>
        <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      </div>
      {{#if summary}}
      <div class="entry-content">{{summary}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if projects.length}}
  <section>
    <h2>项目经历</h2>
    {{#each projects}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{name}}</div>
          {{#if roles.length}}
          <div class="entry-subtitle">{{#each roles}}{{this}}{{/each}}</div>
          {{/if}}
        </div>
        <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      </div>
      {{#if description}}
      <div class="entry-content">{{description}}</div>
      {{/if}}
      {{#if highlights.length}}
      <ul>
        {{#each highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
      {{/if}}
      {{#if keywords.length}}
      <div class="tech-tags">
        {{#each keywords}}
        <span class="tech-tag">{{this}}</span>
        {{/each}}
      </div>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if education.length}}
  <section>
    <h2>教育背景</h2>
    {{#each education}}
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">{{area}}</div>
          <div class="entry-subtitle">{{institution}} · {{studyType}}</div>
        </div>
        <div class="entry-date">{{formatDate startDate}} - {{formatDate endDate}}</div>
      </div>
      {{#if gpa}}
      <div class="entry-content">GPA: {{gpa}}</div>
      {{/if}}
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if certificates.length}}
  <section>
    <h2>资格证书</h2>
    <div class="skills-container">
      {{#each certificates}}
      <span class="skill-tag" style="background: #0077cc;">{{name}}</span>
      {{/each}}
    </div>
  </section>
  {{/if}}
</body>
</html>
`;

/**
 * Elegant 模板 - 优雅商务
 */
const ELEGANT_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{{basics.name}} - 简历</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.7;
      color: #2c3e50;
      background: #fff;
      padding: 0;
      max-width: 800px;
      margin: 0 auto;
    }
    .header-bar {
      background: linear-gradient(135deg, #2c3e50 0%, #3a5a78 100%);
      color: #fff;
      padding: 40px;
    }
    h1 { 
      font-size: 32px;
      font-weight: 300;
      margin-bottom: 10px;
    }
    .subtitle {
      font-size: 16px;
      opacity: 0.9;
      margin-bottom: 20px;
    }
    .contact-info { 
      font-size: 14px;
      opacity: 0.8;
      display: flex;
      flex-wrap: wrap;
      gap: 25px;
    }
    .content {
      padding: 40px;
    }
    section { 
      margin-bottom: 35px; 
    }
    h2 { 
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #2c3e50;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #2c3e50;
    }
    .entry { 
      margin-bottom: 25px;
      position: relative;
    }
    .entry::before {
      content: '';
      position: absolute;
      left: -15px;
      top: 8px;
      width: 6px;
      height: 6px;
      background: #2c3e50;
      border-radius: 50%;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 8px;
    }
    .entry-title { 
      font-size: 16px;
      font-weight: 600;
    }
    .entry-subtitle {
      font-size: 14px;
      color: #7f8c8d;
    }
    .entry-date {
      font-size: 13px;
      color: #95a5a6;
      font-style: italic;
    }
    .entry-content {
      font-size: 14px;
      color: #5d6d7e;
    }
    ul {
      list-style: none;
      margin-top: 10px;
    }
    li {
      position: relative;
      padding-left: 15px;
      font-size: 14px;
      color: #5d6d7e;
      margin-bottom: 6px;
    }
    li::before {
      content: '–';
      position: absolute;
      left: 0;
      color: #bdc3c7;
    }
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .skill-group {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 5px;
    }
    .skill-group h3 {
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 10px;
      color: #2c3e50;
    }
    .skill-list {
      font-size: 13px;
      color: #5d6d7e;
    }
    .summary {
      font-size: 15px;
      color: #5d6d7e;
      font-style: italic;
      line-height: 1.8;
    }
    @media print {
      .header-bar { padding: 30px; }
      .content { padding: 30px; }
    }
  </style>
</head>
<body>
  <div class="header-bar">
    <h1>{{basics.name}}</h1>
    {{#if basics.label}}
    <div class="subtitle">{{basics.label}}</div>
    {{/if}}
    <div class="contact-info">
      {{#if basics.email}}<span>{{basics.email}}</span>{{/if}}
      {{#if basics.phone}}<span>{{basics.phone}}</span>{{/if}}
      {{#if basics.location.city}}<span>{{basics.location.city}}</span>{{/if}}
    </div>
  </div>

  <div class="content">
    {{#if basics.summary}}
    <section>
      <h2>个人简介</h2>
      <p class="summary">{{basics.summary}}</p>
    </section>
    {{/if}}

    {{#if work.length}}
    <section>
      <h2>工作经历</h2>
      {{#each work}}
      <div class="entry">
        <div class="entry-header">
          <div>
            <div class="entry-title">{{position}}</div>
            <div class="entry-subtitle">{{name}}</div>
          </div>
          <div class="entry-date">{{formatDate startDate}} – {{formatDate endDate}}</div>
        </div>
        {{#if summary}}
        <div class="entry-content">{{summary}}</div>
        {{/if}}
        {{#if highlights.length}}
        <ul>
          {{#each highlights}}
          <li>{{this}}</li>
          {{/each}}
        </ul>
        {{/if}}
      </div>
      {{/each}}
    </section>
    {{/if}}

    {{#if projects.length}}
    <section>
      <h2>项目经历</h2>
      {{#each projects}}
      <div class="entry">
        <div class="entry-header">
          <div>
            <div class="entry-title">{{name}}</div>
            {{#if roles.length}}
            <div class="entry-subtitle">{{#each roles}}{{this}}{{/each}}</div>
            {{/if}}
          </div>
          <div class="entry-date">{{formatDate startDate}} – {{formatDate endDate}}</div>
        </div>
        {{#if description}}
        <div class="entry-content">{{description}}</div>
        {{/if}}
        {{#if highlights.length}}
        <ul>
          {{#each highlights}}
          <li>{{this}}</li>
          {{/each}}
        </ul>
        {{/if}}
      </div>
      {{/each}}
    </section>
    {{/if}}

    {{#if education.length}}
    <section>
      <h2>教育背景</h2>
      {{#each education}}
      <div class="entry">
        <div class="entry-header">
          <div>
            <div class="entry-title">{{area}}</div>
            <div class="entry-subtitle">{{institution}} · {{studyType}}</div>
          </div>
          <div class="entry-date">{{formatDate startDate}} – {{formatDate endDate}}</div>
        </div>
        {{#if gpa}}
        <div class="entry-content">GPA: {{gpa}}</div>
        {{/if}}
      </div>
      {{/each}}
    </section>
    {{/if}}

    {{#if skills.length}}
    <section>
      <h2>技能特长</h2>
      <div class="skills-grid">
        {{#each skills}}
        <div class="skill-group">
          <h3>{{name}}</h3>
          <div class="skill-list">{{#each keywords}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}</div>
        </div>
        {{/each}}
      </div>
    </section>
    {{/if}}

    {{#if certificates.length}}
    <section>
      <h2>资格证书</h2>
      <div class="skills-grid">
        {{#each certificates}}
        <div class="skill-group">
          <h3>{{name}}</h3>
          <div class="skill-list">{{issuer}} · {{formatDate date}}</div>
        </div>
        {{/each}}
      </div>
    </section>
    {{/if}}
  </div>
</body>
</html>
`;

/**
 * 模板映射
 */
export const TEMPLATE_MAP: Record<string, string> = {
  even: EVEN_TEMPLATE,
  macchiato: MACCHIATO_TEMPLATE,
  spacious: SPACIOUS_TEMPLATE,
  paper: PAPER_TEMPLATE,
  stackoverflow: STACKOVERFLOW_TEMPLATE,
  elegant: ELEGANT_TEMPLATE,
};

/**
 * 渲染简历 HTML
 */
export function renderResumeHtml(resume: JsonResumeSchema, templateId: string): string {
  const template = TEMPLATE_MAP[templateId] || TEMPLATE_MAP['even'];
  const compiled = Handlebars.compile(template);
  
  // 确保数据结构完整
  const data = {
    basics: resume.basics || { name: '未知' },
    work: resume.work || [],
    education: resume.education || [],
    projects: resume.projects || [],
    skills: resume.skills || [],
    certificates: resume.certificates || [],
    languages: resume.languages || [],
    interests: resume.interests || [],
    awards: resume.awards || [],
  };
  
  return compiled(data);
}

/**
 * 获取模板信息
 */
export function getHtmlTemplateMeta(templateId: string): HtmlTemplateMeta | undefined {
  return HTML_TEMPLATES.find(t => t.id === templateId);
}
