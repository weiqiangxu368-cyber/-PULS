import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('admin-html')
export class DashboardStaticController {
  
  // 获取SVG图标定义 - Lucide风格
  private getIcons(): Record<string, string> {
    return {
      home: '<svg viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
      building: '<svg viewBox="0 0 24 24"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
      calendar: '<svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
      users: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      bot: '<svg viewBox="0 0 24 24"><rect width="18" height="10" x="3" y="11" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" x2="8" y1="16" y2="16"/><line x1="16" x2="16" y1="16" y2="16"/></svg>',
      zap: '<svg viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
      map: '<svg viewBox="0 0 24 24"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>',
      barChart: '<svg viewBox="0 0 24 24"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>',
      fileText: '<svg viewBox="0 0 24 24"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>',
      trendingUp: '<svg viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
      upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
      target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
      smartphone: '<svg viewBox="0 0 24 24"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><line x1="12" x2="12.01" y1="18" y2="18"/></svg>',
      monitor: '<svg viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>',
      sparkles: '<svg viewBox="0 0 24 24"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>',
      ban: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>',
      megaphone: '<svg viewBox="0 0 24 24"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
      landmark: '<svg viewBox="0 0 24 24"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
      messageCircle: '<svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
      lock: '<svg viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
      list: '<svg viewBox="0 0 24 24"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>',
      hardDrive: '<svg viewBox="0 0 24 24"><line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/></svg>',
      download: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
      settings: '<svg viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
      user: '<svg viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      brain: '<svg viewBox="0 0 24 24"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>',
      briefcase: '<svg viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
      check: '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
      fileCheck: '<svg viewBox="0 0 24 24"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>',
      alertTriangle: '<svg viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>',
      eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
      refreshCw: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>',
      lightbulb: '<svg viewBox="0 0 24 24"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
      x: '<svg viewBox="0 0 24 24"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>',
      search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>',
      bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
      phone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
      mail: '<svg viewBox="0 0 24 24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
      mapPin: '<svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
      banknote: '<svg viewBox="0 0 24 24"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
      graduationCap: '<svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
      clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
      plug: '<svg viewBox="0 0 24 24"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>',
      usersRound: '<svg viewBox="0 0 24 24"><path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="8" r="5"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/></svg>',
      bath: '<svg viewBox="0 0 24 24"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><line x1="10" x2="8" y1="5" y2="7"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="7" x2="7" y1="19" y2="21"/><line x1="17" x2="17" y1="19" y2="21"/></svg>',
      camera: '<svg viewBox="0 0 24 24"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    };
  }
  
  // 获取公共CSS样式 - 清新浅蓝风格
  private getCommonCSS(): string {
    return `
      :root {
        --primary: #2563EB;
        --primary-light: #3B82F6;
        --primary-dark: #1D4ED8;
        --accent: #3B82F6;
        --accent-light: #60A5FA;
        --accent-glow: rgba(59, 130, 246, 0.3);
        --success: #10B981;
        --warning: #F59E0B;
        --danger: #EF4444;
        --info: #06B6D4;
        --purple: #6366F1;
        --purple-light: #818CF8;
        --pink: #EC4899;
        --bg-primary: #F8FAFC;
        --bg-secondary: #EFF6FF;
        --bg-card: rgba(255, 255, 255, 0.98);
        --border: #E5E7EB;
        --text-primary: #1E293B;
        --text-secondary: #64748B;
        --text-muted: #94A3B8;
        --shadow-sm: 0 1px 2px 0 rgba(0,0,0,0.03);
        --shadow: 0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px 0 rgba(0,0,0,0.04);
        --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -1px rgba(0,0,0,0.04);
        --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.03);
        --shadow-glow: 0 8px 30px rgba(37, 99, 235, 0.15);
        --radius: 8px;
        --radius-lg: 12px;
        --radius-xl: 16px;
      }
      
      * { margin: 0; padding: 0; box-sizing: border-box; }
      
      /* 全局链接样式 - 移除下划线 */
      a { text-decoration: none; color: inherit; }
      
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        background: var(--bg-primary);
        color: var(--text-primary);
        font-size: 14px;
        line-height: 1.6;
        min-height: 100vh;
      }
      
      /* 布局 */
      .app-container {
        display: flex;
        min-height: 100vh;
      }
      
      /* 侧边栏 - 清新浅蓝风格 */
      .sidebar {
        width: 240px;
        background: linear-gradient(180deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%);
        color: var(--text-primary);
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        z-index: 100;
        display: flex;
        flex-direction: column;
        transition: all 0.3s ease;
        overflow: hidden;
        border-right: 1px solid rgba(59, 130, 246, 0.15);
      }
      
      /* 装饰元素 */
      .sidebar::before {
        content: '';
        position: absolute;
        top: 80px;
        right: 20px;
        width: 4px;
        height: 4px;
        background: rgba(59, 130, 246, 0.4);
        border-radius: 50%;
      }
      .sidebar::after {
        content: '';
        position: absolute;
        top: 120px;
        right: 40px;
        width: 6px;
        height: 6px;
        background: rgba(37, 99, 235, 0.3);
        border-radius: 50%;
      }
      
      .sidebar-header {
        height: 72px;
        display: flex;
        align-items: center;
        padding: 0 16px;
        border-bottom: 1px solid rgba(59, 130, 246, 0.15);
        position: relative;
        background: linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(37,99,235,0.05) 100%);
      }
      
      .sidebar-logo {
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #2563EB 0%, #3B82F6 100%);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        margin-right: 12px;
        box-shadow: 0 4px 15px rgba(37, 99, 235, 0.25);
        position: relative;
      }
      
      /* Logo光点装饰 */
      .sidebar-logo::before {
        content: '';
        position: absolute;
        top: -2px;
        right: -2px;
        width: 8px;
        height: 8px;
        background: #60A5FA;
        border-radius: 50%;
      }
      .sidebar-logo::after {
        content: '';
        position: absolute;
        bottom: -2px;
        left: -2px;
        width: 6px;
        height: 6px;
        background: #93C5FD;
        border-radius: 50%;
      }
      
      .sidebar-title {
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 0.5px;
        color: #1E40AF;
      }
      
      .sidebar-nav {
        flex: 1;
        padding: 12px 8px;
        overflow-y: auto;
        overflow-x: hidden;
      }
      
      .nav-section {
        margin-bottom: 4px;
        position: relative;
      }
      
      .nav-section-title {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #64748B;
        padding: 14px 16px 8px;
        font-weight: 600;
        margin-top: 4px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        transition: color 0.2s ease;
      }
      
      .nav-section-title:hover {
        color: #475569;
      }
      
      .nav-section-title::after {
        content: '▼';
        font-size: 9px;
        transition: transform 0.3s ease;
      }
      
      .nav-section.collapsed .nav-section-title::after {
        transform: rotate(-90deg);
      }
      
      .nav-section-items {
        overflow: hidden;
        transition: max-height 0.3s ease-out;
        max-height: 500px;
      }
      
      .nav-section.collapsed .nav-section-items {
        max-height: 0;
      }
      
      .nav-section:first-child .nav-section-title {
        margin-top: 0;
      }
      
      /* AI分组特殊样式 - 浅蓝高亮 */
      .nav-section-ai {
        background: linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(37,99,235,0.08) 100%);
        border-radius: 12px;
        margin: 8px 4px 8px 4px;
        padding: 0;
        position: relative;
      }
      
      .nav-section-ai::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: linear-gradient(180deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%);
        border-radius: 12px 0 0 12px;
      }
      
      .nav-section-ai .nav-section-title {
        color: #1E40AF;
        border-top: none;
        font-size: 13px;
        padding: 12px 16px 8px 20px;
        letter-spacing: 0.5px;
        margin-top: 0;
        background: transparent;
      }
      
      .nav-section-ai .nav-item {
        position: relative;
        margin: 0 4px 2px 4px;
        border-radius: 8px;
      }
      
      .nav-section-ai .nav-item::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 0;
        background: linear-gradient(180deg, #3B82F6, #2563EB);
        border-radius: 8px 0 0 8px;
        transition: width 0.2s ease;
      }
      
      .nav-section-ai .nav-item:hover::before,
      .nav-section-ai .nav-item.active::before {
        width: 3px;
      }
      
      .nav-item {
        display: flex;
        align-items: center;
        padding: 11px 14px;
        margin: 2px 4px;
        color: #475569;
        text-decoration: none;
        border-radius: 10px;
        transition: all 0.2s ease;
        cursor: pointer;
        position: relative;
        font-size: 13px;
      }
      
      .nav-item:hover {
        background: rgba(59,130,246,0.1);
        color: #1E40AF;
        transform: translateX(2px);
      }
      
      .nav-item.active {
        background: linear-gradient(135deg, #2563EB 0%, #3B82F6 100%);
        color: #fff;
        font-weight: 500;
        box-shadow: 0 2px 10px rgba(37, 99, 235, 0.25);
      }
      
      .nav-icon {
        width: 20px;
        height: 20px;
        margin-right: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      
      .nav-icon svg {
        width: 18px;
        height: 18px;
        stroke: #64748B;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        transition: stroke 0.2s ease;
      }
      
      .nav-item:hover .nav-icon svg {
        stroke: #2563EB;
      }
      
      .nav-item.active .nav-icon svg {
        stroke: #FFFFFF;
      }
      
      .nav-badge {
        margin-left: auto;
        background: linear-gradient(135deg, #EF4444 0%, #F97316 100%);
        color: #fff;
        font-size: 10px;
        padding: 2px 7px;
        border-radius: 12px;
        font-weight: 600;
        box-shadow: 0 2px 6px rgba(239, 68, 68, 0.3);
      }
      
      /* 主内容区 */
      .main-wrapper {
        flex: 1;
        margin-left: 240px;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        background: linear-gradient(180deg, #F1F5F9 0%, #F8FAFC 100%);
      }
      
      /* 顶部导航 - 毛玻璃效果 */
      .topbar {
        height: 64px;
        background: rgba(255, 255, 255, 0.9);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(226, 232, 240, 0.8);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 24px;
        position: sticky;
        top: 0;
        z-index: 99;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      }
      
      .topbar-left {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      
      .page-title {
        font-size: 18px;
        font-weight: 600;
        background: linear-gradient(90deg, #1E293B 0%, #3B82F6 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      
      .breadcrumb {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--text-secondary);
      }
      
      .breadcrumb a {
        color: var(--text-secondary);
        text-decoration: none;
      }
      
      .breadcrumb a:hover {
        color: var(--accent);
      }
      
      .search-box {
        position: relative;
        width: 280px;
      }
      
      .search-input {
        width: 100%;
        padding: 10px 16px 10px 42px;
        border: 1px solid var(--border);
        border-radius: 24px;
        font-size: 14px;
        background: var(--bg-secondary);
        transition: all 0.2s;
      }
      
      .search-input:focus {
        outline: none;
        border-color: var(--accent);
        background: var(--bg-card);
        box-shadow: 0 0 0 4px rgba(59,130,246,0.1), 0 2px 8px rgba(59,130,246,0.15);
      }
      
      .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-muted);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .search-icon svg {
        width: 18px;
        height: 18px;
        stroke: var(--text-muted);
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      .topbar-icon svg {
        width: 20px;
        height: 20px;
        stroke: var(--text-secondary);
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        transition: stroke 0.2s ease;
      }
      
      .topbar-icon:hover svg {
        stroke: var(--accent);
      }
      
      .topbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      
      .topbar-icon {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        background: var(--bg-secondary);
        color: var(--text-secondary);
        cursor: pointer;
        transition: all 0.2s;
        position: relative;
      }
      
      .topbar-icon:hover {
        background: rgba(59,130,246,0.1);
        color: var(--accent);
        transform: translateY(-1px);
      }
      
      .icon-badge {
        position: absolute;
        top: -2px;
        right: -2px;
        width: 18px;
        height: 18px;
        background: linear-gradient(135deg, #EF4444 0%, #F97316 100%);
        color: #fff;
        font-size: 10px;
        font-weight: 600;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
      }
      
      .user-profile {
        display: flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 16px;
        transition: all 0.2s;
      }
      
      .user-profile:hover {
        background: rgba(59,130,246,0.08);
      }
      
      .user-avatar {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #2563EB 0%, #3B82F6 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
      }
      
      .user-avatar svg {
        width: 20px;
        height: 20px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      .user-info {
        display: flex;
        flex-direction: column;
      }
      
      .user-name {
        font-weight: 600;
        color: var(--text-primary);
        font-size: 13px;
      }
      
      .user-role {
        font-size: 11px;
        color: var(--text-muted);
      }
      
      /* 内容区 */
      .content {
        flex: 1;
        padding: 24px;
      }
      
      /* 卡片 - 毛玻璃效果 */
      .card {
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        border-radius: 16px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03);
        margin-bottom: 20px;
        border: 1px solid rgba(226, 232, 240, 0.6);
        transition: all 0.3s ease;
      }
      
      .card:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }
      
      .card-header {
        padding: 16px 20px;
        border-bottom: 1px solid rgba(226, 232, 240, 0.6);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      
      .card-title {
        font-size: 15px;
        font-weight: 600;
        background: linear-gradient(90deg, #1E293B 0%, #334155 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .card-title svg {
        width: 18px;
        height: 18px;
        stroke: #2563EB;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        flex-shrink: 0;
      }
      
      .card-body {
        padding: 20px;
      }
      
      /* 统计卡片网格 */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        margin-bottom: 24px;
      }
      
      /* 统计卡片 - 渐变边框 */
      .stat-card {
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        border: 1px solid rgba(226, 232, 240, 0.6);
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }
      
      .stat-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      
      .stat-card:hover {
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        transform: translateY(-2px);
      }
      
      .stat-card:hover::before {
        opacity: 1;
      }
      
      .stat-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;
      }
      
      .stat-title {
        font-size: 13px;
        color: var(--text-secondary);
        font-weight: 500;
      }
      
      /* 统计卡片图标 - 参照小程序"数据与通知"风格 */
      .stat-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.25);
      }
      
      .stat-icon svg {
        width: 18px;
        height: 18px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      /* 统一使用蓝色渐变，移除其他颜色变体 */
      .stat-icon.blue { background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); }
      /* 统一使用蓝色渐变，参照小程序风格 */
      .stat-icon.green,
      .stat-icon.orange,
      .stat-icon.purple,
      .stat-icon.pink,
      .stat-icon.cyan {
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
      }
      
      .stat-value {
        font-size: 28px;
        font-weight: 700;
        background: linear-gradient(90deg, #1E293B 0%, #334155 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        margin-bottom: 6px;
      }
      
      .stat-change {
        font-size: 12px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      
      .stat-change.up { color: var(--success); }
      .stat-change.down { color: var(--danger); }
      
      /* 快捷入口网格 */
      .quick-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }
      
      .quick-item {
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        border-radius: 16px;
        padding: 20px;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
        border: 1px solid rgba(226, 232, 240, 0.6);
      }
      
      .quick-item:hover {
        border-color: rgba(59, 130, 246, 0.3);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        transform: translateY(-3px);
      }
      
      /* 快捷操作图标 - 参照小程序"数据与通知"风格 */
      .quick-icon {
        width: 36px;
        height: 36px;
        margin: 0 auto 10px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.25);
      }
      
      .quick-icon svg {
        width: 18px;
        height: 18px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      .quick-label {
        font-size: 13px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 4px;
      }
      
      .quick-desc {
        font-size: 11px;
        color: var(--text-muted);
      }
      
      /* 导出类型图标 - 参照小程序"数据与通知"风格 */
      .export-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.25);
        margin-bottom: 8px;
      }
      
      .export-icon svg {
        width: 18px;
        height: 18px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      /* 大图标容器 - 用于页面顶部图标 */
      .page-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.25);
      }
      
      .page-icon svg {
        width: 18px;
        height: 18px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      /* 中等图标容器 - 用于列表项图标 */
      .list-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.25);
        flex-shrink: 0;
      }
      
      .list-icon svg {
        width: 18px;
        height: 18px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      /* 表格 */
      .table-container {
        overflow-x: auto;
      }
      
      .table {
        width: 100%;
        border-collapse: collapse;
      }
      
      .table th {
        text-align: left;
        padding: 12px 16px;
        font-weight: 600;
        color: var(--text-secondary);
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        background: linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%);
        border-bottom: 1px solid rgba(226, 232, 240, 0.8);
      }
      
      .table td {
        padding: 14px 16px;
        border-bottom: 1px solid rgba(226, 232, 240, 0.6);
        vertical-align: middle;
      }
      
      .table tr:hover td {
        background: linear-gradient(90deg, rgba(59, 130, 246, 0.03) 0%, transparent 100%);
      }
      
      .table tr:last-child td {
        border-bottom: none;
      }
      
      /* 状态标签 */
      .badge {
        display: inline-flex;
        align-items: center;
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
      }
      
      .badge-success { background: linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.1) 100%); color: #059669; }
      .badge-warning { background: linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(217,119,6,0.1) 100%); color: #D97706; }
      .badge-danger { background: linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(220,38,38,0.1) 100%); color: #DC2626; }
      .badge-info { background: linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(8,145,178,0.1) 100%); color: #0891B2; }
      .badge-primary { background: linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(37,99,235,0.1) 100%); color: #2563EB; }
      .badge-secondary { background: var(--bg-secondary); color: var(--text-secondary); }
      
      /* 按钮 - 渐变效果 */
      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 18px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        border: none;
        transition: all 0.2s ease;
        text-decoration: none;
      }
      
      .btn svg {
        width: 16px;
        height: 16px;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      .btn-primary {
        background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
        color: #fff;
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
      }
      
      .btn-primary svg { stroke: #FFFFFF; }
      
      .btn-primary:hover {
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        transform: translateY(-1px);
      }
      
      .btn-success {
        background: linear-gradient(135deg, #10B981 0%, #059669 100%);
        color: #fff;
        box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
      }
      
      .btn-success:hover {
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        transform: translateY(-1px);
      }
      
      .btn-success svg { stroke: #FFFFFF; }
      
      .btn-danger {
        background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
        color: #fff;
        box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
      }
      
      .btn-danger:hover {
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        transform: translateY(-1px);
      }
      
      .btn-danger svg { stroke: #FFFFFF; }
      
      .btn-outline {
        background: transparent;
        border: 1px solid rgba(59, 130, 246, 0.3);
        color: var(--accent);
      }
      
      .btn-outline:hover {
        background: rgba(59,130,246,0.1);
        border-color: var(--accent);
      }
      
      .btn-outline svg { stroke: var(--accent); }
      
      .btn-sm {
        padding: 6px 14px;
        font-size: 12px;
        border-radius: 8px;
      }
      
      /* 输入框 */
      .form-group {
        margin-bottom: 16px;
      }
      
      .form-label {
        display: block;
        margin-bottom: 6px;
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
      }
      
      .form-input {
        width: 100%;
        padding: 10px 14px;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        font-size: 14px;
        transition: all 0.2s;
      }
      
      .form-input:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
      }
      
      .form-select {
        width: 100%;
        padding: 10px 14px;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        font-size: 14px;
        background: var(--bg-card);
        cursor: pointer;
      }
      
      /* 筛选栏 */
      .filter-bar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 20px;
        background: var(--bg-card);
        border-radius: var(--radius-lg);
        margin-bottom: 20px;
        box-shadow: var(--shadow-sm);
      }
      
      .filter-item {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .filter-label {
        font-size: 13px;
        color: var(--text-secondary);
      }
      
      /* 分页 */
      .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 16px;
      }
      
      .pagination-item {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius);
        border: 1px solid var(--border);
        cursor: pointer;
        transition: all 0.2s;
        font-size: 13px;
      }
      
      .pagination-item:hover,
      .pagination-item.active {
        border-color: var(--accent);
        background: var(--accent);
        color: #fff;
      }
      
      /* 进度条 */
      .progress {
        height: 8px;
        background: linear-gradient(90deg, #F1F5F9 0%, #E2E8F0 100%);
        border-radius: 8px;
        overflow: hidden;
      }
      
      .progress-bar {
        height: 100%;
        border-radius: 8px;
        transition: width 0.3s ease;
      }
      
      .progress-bar.success { background: linear-gradient(90deg, #10B981 0%, #059669 100%); }
      .progress-bar.primary { background: linear-gradient(90deg, #3B82F6 0%, #2563EB 100%); }
      .progress-bar.warning { background: linear-gradient(90deg, #F59E0B 0%, #D97706 100%); }
      .progress-bar.danger { background: linear-gradient(90deg, #EF4444 0%, #DC2626 100%); }
      
      /* 列表项 */
      .list-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 0;
        border-bottom: 1px solid var(--border);
      }
      
      .list-item:last-child {
        border-bottom: none;
      }
      
      /* 用户头像组 */
      .user-cell {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      
      .user-cell-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--accent), var(--primary));
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-weight: 600;
        font-size: 14px;
      }
      
      .user-cell-avatar svg {
        width: 20px;
        height: 20px;
        stroke: #FFFFFF;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      .user-cell-info {
        display: flex;
        flex-direction: column;
      }
      
      .user-cell-name {
        font-weight: 500;
        color: var(--text-primary);
      }
      
      .user-cell-desc {
        font-size: 12px;
        color: var(--text-muted);
      }
      
      /* 操作按钮组 */
      .action-btns {
        display: flex;
        gap: 8px;
      }
      
      /* 空状态 */
      .empty-state {
        text-align: center;
        padding: 48px 24px;
        color: var(--text-muted);
      }
      
      .empty-icon {
        font-size: 48px;
        margin-bottom: 16px;
      }
      
      /* 图表容器 */
      .chart-container {
        height: 300px;
        padding: 16px;
      }
      
      /* 标签页 */
      .tabs {
        display: flex;
        gap: 4px;
        background: var(--bg-secondary);
        padding: 4px;
        border-radius: var(--radius);
        margin-bottom: 20px;
      }
      
      .tab-item {
        padding: 8px 16px;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        color: var(--text-secondary);
      }
      
      .tab-item:hover {
        color: var(--text-primary);
      }
      
      .tab-item.active {
        background: var(--bg-card);
        color: var(--accent);
        box-shadow: var(--shadow-sm);
      }
      
      /* AI审核相关样式 */
      .ai-mode-switch {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        background: rgba(59,130,246,0.1);
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;
        color: var(--accent);
      }
      
      .ai-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
      }
      
      .ai-badge svg {
        width: 14px;
        height: 14px;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      
      .ai-badge-analyzing {
        background: rgba(59,130,246,0.15);
        color: #2563EB;
      }
      
      .ai-badge-analyzing svg { stroke: #2563EB; }
      
      .ai-badge-pass {
        background: rgba(16,185,129,0.15);
        color: #10B981;
      }
      
      .ai-badge-pass svg { stroke: #10B981; }
      
      .ai-badge-warning {
        background: rgba(245,158,11,0.15);
        color: #F59E0B;
      }
      
      .ai-badge-warning svg { stroke: #F59E0B; }
      
      .ai-badge-danger {
        background: rgba(239,68,68,0.15);
        color: #EF4444;
      }
      
      .ai-badge-danger svg { stroke: #EF4444; }
      
      .ai-analysis-card {
        background: rgba(59,130,246,0.05);
        border: 1px solid rgba(59,130,246,0.15);
        border-radius: 12px;
        padding: 16px;
        margin-top: 12px;
      }
      
      .ai-analysis-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }
      
      .ai-confidence {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .ai-confidence-bar {
        width: 120px;
        height: 6px;
        background: rgba(0,0,0,0.1);
        border-radius: 3px;
        overflow: hidden;
      }
      
      .ai-confidence-fill {
        height: 100%;
        border-radius: 3px;
        transition: width 0.3s ease;
      }
      
      .ai-confidence-fill.high { background: linear-gradient(90deg, #10B981, #34D399); }
      .ai-confidence-fill.medium { background: linear-gradient(90deg, #F59E0B, #FBBF24); }
      .ai-confidence-fill.low { background: linear-gradient(90deg, #EF4444, #F87171); }
      
      .ai-check-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 0;
        border-bottom: 1px solid rgba(0,0,0,0.05);
        font-size: 13px;
      }
      
      .ai-check-item:last-child {
        border-bottom: none;
      }
      
      .ai-check-icon {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        flex-shrink: 0;
      }
      
      .ai-check-icon.pass {
        background: rgba(16,185,129,0.15);
        color: #10B981;
      }
      
      .ai-check-icon.warning {
        background: rgba(245,158,11,0.15);
        color: #F59E0B;
      }
      
      .ai-check-icon.fail {
        background: rgba(239,68,68,0.15);
        color: #EF4444;
      }
      
      .ai-suggestion {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 12px;
        background: rgba(16,185,129,0.1);
        border-radius: 8px;
        margin-top: 12px;
        font-size: 13px;
        color: #059669;
      }
      
      .ai-risk-warning {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 12px;
        background: rgba(239,68,68,0.1);
        border-radius: 8px;
        margin-top: 12px;
        font-size: 13px;
        color: #DC2626;
      }
      
      .ai-score-display {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        background: rgba(59,130,246,0.08);
        border-radius: 12px;
        margin-bottom: 16px;
      }
      
      .ai-score-circle {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        font-weight: 700;
        position: relative;
      }
      
      .ai-score-circle::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 4px solid currentColor;
        opacity: 0.2;
      }
      
      .ai-score-circle.high { color: #10B981; background: rgba(16,185,129,0.1); }
      .ai-score-circle.medium { color: #F59E0B; background: rgba(245,158,11,0.1); }
      .ai-score-circle.low { color: #EF4444; background: rgba(239,68,68,0.1); }
      
      .ai-efficiency-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 20px;
      }
      
      .ai-efficiency-item {
        text-align: center;
        padding: 16px;
        background: var(--bg-secondary);
        border-radius: 12px;
      }
      
      .ai-efficiency-value {
        font-size: 24px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
      }
      
      .ai-efficiency-label {
        font-size: 12px;
        color: var(--text-muted);
        margin-bottom: 4px;
      }
      
      .ai-efficiency-change {
        font-size: 12px;
        font-weight: 500;
      }
      
      .ai-efficiency-change.up { color: var(--success); }
      .ai-efficiency-change.down { color: var(--danger); }
      
      /* 响应式 */
      @media screen and (max-width: 1400px) {
        .stats-grid { grid-template-columns: repeat(2, 1fr); }
        .quick-grid { grid-template-columns: repeat(2, 1fr); }
      }
      
      @media screen and (max-width: 768px) {
        .sidebar { transform: translateX(-100%); }
        .sidebar.open { transform: translateX(0); }
        .main-wrapper { margin-left: 0; }
        .stats-grid { grid-template-columns: 1fr; }
        .quick-grid { grid-template-columns: 1fr; }
        .search-box { display: none; }
      }
    `;
  }

  // 获取侧边栏HTML - 清新浅蓝风格
  private getSidebar(activeItem: string): string {
    const icons = this.getIcons();
    
    const menuItems = [
      { section: '核心功能', items: [
        { id: 'home', icon: 'home', label: '首页概览', href: '/api/admin-html' },
        { id: 'enterprises', icon: 'building', label: '企业管理', href: '/api/admin-html/enterprises', badge: '5' },
        { id: 'jobfairs', icon: 'calendar', label: '招聘会管理', href: '/api/admin-html/jobfairs' },
        { id: 'students', icon: 'users', label: '学生数据管理', href: '/api/admin-html/students' },
      ]},
      { section: 'AI智能审核', items: [
        { id: 'audit', icon: 'bot', label: 'AI审核中心', href: '/api/admin-html/audit', badge: '17' },
        { id: 'job-audit', icon: 'zap', label: 'AI岗位审核', href: '/api/admin-html/job-audit', badge: '12' },
        { id: 'booth-assign', icon: 'map', label: '展位分配', href: '/api/admin-html/booth-assign' },
      ]},
      { section: '数据分析', items: [
        { id: 'statistics', icon: 'barChart', label: '数据统计', href: '/api/admin-html/statistics' },
        { id: 'reports', icon: 'fileText', label: '报表导出', href: '/api/admin-html/reports' },
        { id: 'dashboard', icon: 'trendingUp', label: '数据大屏', href: '/api/admin-html/dashboard' },
        { id: 'export-center', icon: 'upload', label: '导出中心', href: '/api/admin-html/export-center' },
      ]},
      { section: '招聘会运营', items: [
        { id: 'jobfair-workspace', icon: 'target', label: '招聘会工作台', href: '/api/admin-html/jobfair-workspace' },
        { id: 'onsite-dashboard', icon: 'smartphone', label: '现场管理', href: '/api/admin-html/onsite-dashboard' },
        { id: 'onsite-screen', icon: 'monitor', label: '大屏展示', href: '/api/admin-html/onsite-screen' },
      ]},
      { section: '高级功能', items: [
        { id: 'data-quality', icon: 'sparkles', label: '数据质量', href: '/api/admin-html/data-quality' },
        { id: 'blacklist', icon: 'ban', label: '黑名单管理', href: '/api/admin-html/blacklist' },
        { id: 'notice-publish', icon: 'megaphone', label: '通知发布', href: '/api/admin-html/notice-publish' },
      ]},
      { section: '系统管理', items: [
        { id: 'colleges', icon: 'landmark', label: '学院督导', href: '/api/admin-html/colleges' },
        { id: 'messages', icon: 'messageCircle', label: '消息通知', href: '/api/admin-html/messages' },
        { id: 'permission', icon: 'lock', label: '权限管理', href: '/api/admin-html/permission' },
        { id: 'logs', icon: 'list', label: '系统日志', href: '/api/admin-html/logs' },
        { id: 'backup', icon: 'hardDrive', label: '数据备份', href: '/api/admin-html/backup' },
        { id: 'data-import', icon: 'download', label: '数据导入', href: '/api/admin-html/data-import' },
        { id: 'option-config', icon: 'settings', label: '选项配置', href: '/api/admin-html/option-config' },
        { id: 'profile', icon: 'user', label: '个人中心', href: '/api/admin-html/profile' },
        { id: 'settings', icon: 'settings', label: '系统设置', href: '/api/admin-html/settings' },
      ]},
    ];

    return `
      <div class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #fff;">
              <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
              <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>
              <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>
              <path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/>
              <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/>
              <path d="M3.477 10.896a4 4 0 0 1 .585-.396"/>
              <path d="M19.938 10.5a4 4 0 0 1 .585.396"/>
              <path d="M6 18a4 4 0 0 1-1.967-.516"/>
              <path d="M19.967 17.484A4 4 0 0 1 18 18"/>
            </svg>
          </div>
          <div class="sidebar-title">AI智就脑</div>
        </div>
        <nav class="sidebar-nav">
          ${menuItems.map(section => `
            <div class="nav-section ${section.section.includes('AI') ? 'nav-section-ai' : ''}" data-section="${section.section}">
              <div class="nav-section-title" onclick="toggleSection(this)">${section.section}</div>
              <div class="nav-section-items">
                ${section.items.map(item => `
                  <a href="${item.href}" class="nav-item ${activeItem === item.id ? 'active' : ''}">
                    <span class="nav-icon">${icons[item.icon] || ''}</span>
                    <span>${item.label}</span>
                    ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
                  </a>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </nav>
      </div>
      <script>
        // 展开/收起导航分组
        function toggleSection(titleEl) {
          const section = titleEl.parentElement;
          section.classList.toggle('collapsed');
          // 保存状态到localStorage
          const sectionName = section.dataset.section;
          const isCollapsed = section.classList.contains('collapsed');
          localStorage.setItem('nav_collapsed_' + sectionName, isCollapsed);
        }
        
        // 页面加载时恢复折叠状态
        document.addEventListener('DOMContentLoaded', function() {
          document.querySelectorAll('.nav-section').forEach(section => {
            const sectionName = section.dataset.section;
            const isCollapsed = localStorage.getItem('nav_collapsed_' + sectionName);
            if (isCollapsed === 'true') {
              section.classList.add('collapsed');
            }
          });
        });
      </script>
    `;
  }

  // 获取顶部导航栏HTML - 清新浅蓝风格
  private getTopbar(title: string): string {
    const icons = this.getIcons();
    const searchIcon = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
    const bellIcon = '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
    const clipboardIcon = '<svg viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>';
    
    return `
      <div class="topbar">
        <div class="topbar-left">
          <h1 class="page-title">${title}</h1>
        </div>
        <div class="topbar-right">
          <div class="search-box">
            <span class="search-icon">${searchIcon}</span>
            <input type="text" class="search-input" placeholder="搜索企业、学生、招聘会...">
          </div>
          <div class="topbar-icon" title="消息通知">
            ${bellIcon}
            <span class="icon-badge">8</span>
          </div>
          <div class="topbar-icon" title="待办事项">
            ${clipboardIcon}
            <span class="icon-badge">5</span>
          </div>
          <div class="user-profile">
            <div class="user-avatar">
              ${icons.brain}
            </div>
            <div class="user-info">
              <span class="user-name">Admin</span>
              <span class="user-role">招就处管理员</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 首页概览
  @Get()
  async getAdminHome(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateHomePage());
  }

  private generateHomePage(): string {
    const icons = this.getIcons();
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>首页概览 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
  <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('home')}
    <div class="main-wrapper">
      ${this.getTopbar('首页概览')}
      <div class="content">
        <!-- 就业数据概览 -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">2024届毕业生</div>
                <div class="stat-value">3,256</div>
                <div class="stat-change up">↑ 3.5% 同比增长</div>
              </div>
              <div class="stat-icon blue">${icons.users}</div>
            </div>
            <div class="progress" style="margin-top: 12px;">
              <div class="progress-bar primary" style="width: 79.5%"></div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; color: var(--text-muted);">
              <span>已就业: 2,587人</span>
              <span>就业率: 79.5%</span>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">入驻企业</div>
                <div class="stat-value">156</div>
                <div class="stat-change up">↑ 12 本月新增</div>
              </div>
              <div class="stat-icon green">${icons.building}</div>
            </div>
            <div style="display: flex; gap: 16px; margin-top: 12px;">
              <div>
                <div style="font-size: 18px; font-weight: 600; color: var(--success);">148</div>
                <div style="font-size: 12px; color: var(--text-muted);">已认证</div>
              </div>
              <div>
                <div style="font-size: 18px; font-weight: 600; color: var(--warning);">5</div>
                <div style="font-size: 12px; color: var(--text-muted);">待审核</div>
              </div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">招聘岗位</div>
                <div class="stat-value">892</div>
                <div class="stat-change up">↑ 86 本周新增</div>
              </div>
              <div class="stat-icon orange">${icons.briefcase}</div>
            </div>
            <div style="display: flex; gap: 16px; margin-top: 12px;">
              <div>
                <div style="font-size: 18px; font-weight: 600; color: var(--accent);">12</div>
                <div style="font-size: 12px; color: var(--text-muted);">待审核</div>
              </div>
              <div>
                <div style="font-size: 18px; font-weight: 600; color: var(--success);">880</div>
                <div style="font-size: 12px; color: var(--text-muted);">已发布</div>
              </div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">招聘会</div>
                <div class="stat-value">12</div>
                <div class="stat-change up">3场进行中</div>
              </div>
              <div class="stat-icon purple">${icons.calendar}</div>
            </div>
            <div style="display: flex; gap: 16px; margin-top: 12px;">
              <div>
                <div style="font-size: 18px; font-weight: 600; color: var(--info);">2</div>
                <div style="font-size: 12px; color: var(--text-muted);">待举办</div>
              </div>
              <div>
                <div style="font-size: 18px; font-weight: 600; color: var(--text-muted);">7</div>
                <div style="font-size: 12px; color: var(--text-muted);">已结束</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 待审核提醒 -->
        <div class="card" style="border-left: 4px solid var(--warning);">
          <div class="card-header">
            <div class="card-title">待处理事项</div>
            <a href="/api/admin-html/audit" class="btn btn-outline btn-sm">查看全部</a>
          </div>
          <div class="card-body" style="padding: 16px 20px;">
            <div style="display: flex; gap: 24px;">
              <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick="location.href='/api/admin-html/audit'">
                <div class="list-icon">${icons.building}</div>
                <div>
                  <div style="font-size: 24px; font-weight: 700; color: var(--warning);">5</div>
                  <div style="font-size: 12px; color: var(--text-muted);">企业入驻审核</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick="location.href='/api/admin-html/job-audit'">
                <div class="list-icon">${icons.briefcase}</div>
                <div>
                  <div style="font-size: 24px; font-weight: 700; color: var(--accent);">12</div>
                  <div style="font-size: 12px; color: var(--text-muted);">岗位待审核</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick="location.href='/api/admin-html/jobfairs'">
                <div class="list-icon">${icons.calendar}</div>
                <div>
                  <div style="font-size: 24px; font-weight: 700; color: #6366F1;">3</div>
                  <div style="font-size: 12px; color: var(--text-muted);">招聘会报名审核</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick="location.href='/api/admin-html/colleges'">
                <div class="list-icon">${icons.fileCheck}</div>
                <div>
                  <div style="font-size: 24px; font-weight: 700; color: var(--success);">8</div>
                  <div style="font-size: 12px; color: var(--text-muted);">就业材料审批</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 快捷入口 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">快捷入口</div>
          </div>
          <div class="card-body">
            <div class="quick-grid">
              <a href="/api/admin-html/enterprises" class="quick-item">
                <div class="quick-icon">${icons.building}</div>
                <div class="quick-label">企业管理</div>
                <div class="quick-desc">审核入驻企业</div>
              </a>
              <a href="/api/admin-html/jobfairs" class="quick-item">
                <div class="quick-icon">${icons.calendar}</div>
                <div class="quick-label">招聘会管理</div>
                <div class="quick-desc">创建和管理招聘会</div>
              </a>
              <a href="/api/admin-html/students" class="quick-item">
                <div class="quick-icon">${icons.users}</div>
                <div class="quick-label">学生数据</div>
                <div class="quick-desc">查询学生就业状态</div>
              </a>
              <a href="/api/admin-html/statistics" class="quick-item">
                <div class="quick-icon">${icons.barChart}</div>
                <div class="quick-label">数据统计</div>
                <div class="quick-desc">就业数据分析</div>
              </a>
              <a href="/api/admin-html/audit" class="quick-item">
                <div class="quick-icon">${icons.bot}</div>
                <div class="quick-label">审核中心</div>
                <div class="quick-desc">统一审核入口</div>
              </a>
              <a href="/api/admin-html/reports" class="quick-item">
                <div class="quick-icon">${icons.fileText}</div>
                <div class="quick-label">报表导出</div>
                <div class="quick-desc">生成就业报表</div>
              </a>
              <a href="/api/admin-html/booth-assign" class="quick-item">
                <div class="quick-icon">${icons.map}</div>
                <div class="quick-label">展位分配</div>
                <div class="quick-desc">招聘会展位管理</div>
              </a>
              <a href="/api/admin-html/messages" class="quick-item">
                <div class="quick-icon">${icons.megaphone}</div>
                <div class="quick-label">消息通知</div>
                <div class="quick-desc">发送通知公告</div>
              </a>
            </div>
          </div>
        </div>

        <!-- 就业趋势图表 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">就业率趋势</div>
          </div>
          <div class="card-body">
            <div id="trendChart" style="width: 100%; height: 320px;"></div>
          </div>
        </div>

        <!-- 学院就业率排名 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">学院就业率排名</div>
            <a href="/api/admin-html/statistics" class="btn btn-outline btn-sm">详细报表</a>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>学院</th>
                    <th>毕业生</th>
                    <th>已就业</th>
                    <th>就业率</th>
                    <th>趋势</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span style="background: #FCD34D; color: #92400E; padding: 2px 8px; border-radius: 10px; font-weight: 600;">1</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #3B82F6, #2563EB);">计</div><span>计算机学院</span></div></td>
                    <td>328人</td>
                    <td>302人</td>
                    <td><span class="badge badge-success">92.1%</span></td>
                    <td style="color: var(--success);">↑ 3.2%</td>
                  </tr>
                  <tr>
                    <td><span style="background: #E5E7EB; color: #374151; padding: 2px 8px; border-radius: 10px; font-weight: 600;">2</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #2563EB, #3B82F6);">软</div><span>软件学院</span></div></td>
                    <td>256人</td>
                    <td>230人</td>
                    <td><span class="badge badge-success">89.8%</span></td>
                    <td style="color: var(--success);">↑ 2.1%</td>
                  </tr>
                  <tr>
                    <td><span style="background: #FED7AA; color: #9A3412; padding: 2px 8px; border-radius: 10px; font-weight: 600;">3</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #10B981, #06B6D4);">经</div><span>经济学院</span></div></td>
                    <td>312人</td>
                    <td>262人</td>
                    <td><span class="badge badge-success">84.0%</span></td>
                    <td style="color: var(--text-muted);">→ 持平</td>
                  </tr>
                  <tr>
                    <td><span>4</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #F59E0B, #EF4444);">机</div><span>机械工程学院</span></div></td>
                    <td>289人</td>
                    <td>235人</td>
                    <td><span class="badge badge-primary">81.3%</span></td>
                    <td style="color: var(--success);">↑ 1.5%</td>
                  </tr>
                  <tr>
                    <td><span>5</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #60A5FA, #3B82F6);">外</div><span>外国语学院</span></div></td>
                    <td>245人</td>
                    <td>198人</td>
                    <td><span class="badge badge-primary">80.8%</span></td>
                    <td style="color: var(--danger);">↓ 0.8%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 最新动态 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">最新动态</div>
            <a href="/api/admin-html/messages" class="btn btn-outline btn-sm">查看全部</a>
          </div>
          <div class="card-body">
            <div class="list-item">
              <div class="user-cell">
                <div class="user-cell-avatar" style="background: linear-gradient(135deg, #F59E0B, #EF4444);">${icons.building}</div>
                <div class="user-cell-info">
                  <div class="user-cell-name">华为技术有限公司申请入驻</div>
                  <div class="user-cell-desc">通信/硬件行业 · 10000人以上 · 王总监</div>
                </div>
              </div>
              <div style="text-align: right;">
                <span class="badge badge-warning">待审核</span>
                <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">今天 10:30</div>
              </div>
            </div>
            <div class="list-item">
              <div class="user-cell">
                <div class="user-cell-avatar" style="background: linear-gradient(135deg, #10B981, #06B6D4);">${icons.calendar}</div>
                <div class="user-cell-info">
                  <div class="user-cell-name">2024春季校园招聘会审批通过</div>
                  <div class="user-cell-desc">计算机学院主办 · 156家企业参会</div>
                </div>
              </div>
              <div style="text-align: right;">
                <span class="badge badge-success">已通过</span>
                <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">昨天 15:00</div>
              </div>
            </div>
            <div class="list-item">
              <div class="user-cell">
                <div class="user-cell-avatar" style="background: linear-gradient(135deg, #2563EB, #3B82F6);">${icons.users}</div>
                <div class="user-cell-info">
                  <div class="user-cell-name">张三 签订三方协议</div>
                  <div class="user-cell-desc">计算机学院 · 阿里巴巴 · 前端工程师 · 25K</div>
                </div>
              </div>
              <div style="text-align: right;">
                <span class="badge badge-info">已签约</span>
                <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">今天 09:15</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    // 初始化趋势图
    const trendChart = echarts.init(document.getElementById('trendChart'));
    const option = {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        textStyle: { color: '#1E293B' }
      },
      legend: {
        data: ['今年就业率', '去年同期'],
        bottom: 0
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '12%',
        top: '8%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['9月', '10月', '11月', '12月', '1月', '2月', '3月'],
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisLabel: { color: '#64748B' }
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#E2E8F0', type: 'dashed' } },
        axisLabel: { color: '#64748B', formatter: '{value}%' }
      },
      series: [
        {
          name: '今年就业率',
          type: 'line',
          smooth: true,
          data: [15.2, 32.5, 48.3, 58.6, 65.8, 72.1, 80.2],
          lineStyle: { width: 3, color: '#3B82F6' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(59,130,246,0.3)' },
                { offset: 1, color: 'rgba(59,130,246,0.05)' }
              ]
            }
          },
          itemStyle: { color: '#3B82F6' }
        },
        {
          name: '去年同期',
          type: 'line',
          smooth: true,
          data: [12.8, 28.5, 42.1, 52.3, 60.2, 68.5, 75.8],
          lineStyle: { width: 2, color: '#94A3B8', type: 'dashed' },
          itemStyle: { color: '#94A3B8' }
        }
      ]
    };
    trendChart.setOption(option);

    // 响应式调整
    window.addEventListener('resize', function() {
      trendChart.resize();
    });
  </script>
</body>
</html>`;
  }

  // 企业管理页面
  @Get('enterprises')
  async getEnterprises(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateEnterprisesPage());
  }

  private generateEnterprisesPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>企业管理 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('enterprises')}
    <div class="main-wrapper">
      ${this.getTopbar('企业管理')}
      <div class="content">
        <!-- 统计卡片 -->
        <div class="stats-grid" style="grid-template-columns: repeat(5, 1fr);">
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">全部企业</div>
                <div class="stat-value">156</div>
              </div>
              <div class="stat-icon blue">${this.getIcons()['building']}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">已认证</div>
                <div class="stat-value" style="color: var(--success);">148</div>
              </div>
              <div class="stat-icon green">✓</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">待审核</div>
                <div class="stat-value" style="color: var(--warning);">5</div>
              </div>
              <div class="stat-icon orange">${this.getIcons()['clock']}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">已驳回</div>
                <div class="stat-value" style="color: var(--danger);">2</div>
              </div>
              <div class="stat-icon pink">✕</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">已停用</div>
                <div class="stat-value" style="color: var(--text-muted);">1</div>
              </div>
              <div class="stat-icon" style="background: var(--bg-secondary); color: var(--text-muted);">${this.getIcons()['ban']}</div>
            </div>
          </div>
        </div>

        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">状态：</span>
            <select class="form-select" style="width: 120px;">
              <option>全部</option>
              <option>待审核</option>
              <option>已认证</option>
              <option>已驳回</option>
              <option>已停用</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">行业：</span>
            <select class="form-select" style="width: 140px;">
              <option>全部行业</option>
              <option>互联网/IT</option>
              <option>金融</option>
              <option>制造业</option>
              <option>教育</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">规模：</span>
            <select class="form-select" style="width: 120px;">
              <option>全部规模</option>
              <option>1-50人</option>
              <option>50-200人</option>
              <option>200-500人</option>
              <option>500人以上</option>
            </select>
          </div>
          <div style="flex: 1;"></div>
          <input type="text" class="form-input" placeholder="搜索企业名称、联系人..." style="width: 240px;">
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-outline">重置</button>
        </div>

        <!-- 企业列表 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">企业列表</div>
            <div class="action-btns">
              <button class="btn btn-outline btn-sm">导出数据</button>
            </div>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>企业名称</th>
                    <th>行业</th>
                    <th>规模</th>
                    <th>联系人</th>
                    <th>联系电话</th>
                    <th>岗位数</th>
                    <th>已录用</th>
                    <th>状态</th>
                    <th>注册时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #F59E0B, #EF4444);">华</div><span style="font-weight: 500;">华为技术有限公司</span></div></td>
                    <td>通信/硬件</td>
                    <td>10000人以上</td>
                    <td>王总监</td>
                    <td>138****8001</td>
                    <td><span style="font-weight: 600;">25</span></td>
                    <td><span style="font-weight: 600; color: var(--success);">18</span></td>
                    <td><span class="badge badge-warning">待审核</span></td>
                    <td>2024-03-15</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-primary btn-sm" onclick="handleAudit(1)">审核</button>
                        <button class="btn btn-outline btn-sm">详情</button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #3B82F6, #2563EB);">阿</div><span style="font-weight: 500;">阿里巴巴集团</span></div></td>
                    <td>互联网/电商</td>
                    <td>10000人以上</td>
                    <td>张经理</td>
                    <td>139****9002</td>
                    <td><span style="font-weight: 600;">32</span></td>
                    <td><span style="font-weight: 600; color: var(--success);">24</span></td>
                    <td><span class="badge badge-success">已认证</span></td>
                    <td>2024-01-10</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-outline btn-sm">详情</button>
                        <button class="btn btn-outline btn-sm">岗位</button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #10B981, #06B6D4);">腾</div><span style="font-weight: 500;">腾讯科技</span></div></td>
                    <td>互联网/社交</td>
                    <td>10000人以上</td>
                    <td>李主管</td>
                    <td>137****7003</td>
                    <td><span style="font-weight: 600;">28</span></td>
                    <td><span style="font-weight: 600; color: var(--success);">21</span></td>
                    <td><span class="badge badge-success">已认证</span></td>
                    <td>2024-01-08</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-outline btn-sm">详情</button>
                        <button class="btn btn-outline btn-sm">岗位</button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #2563EB, #3B82F6);">字</div><span style="font-weight: 500;">字节跳动</span></div></td>
                    <td>互联网/短视频</td>
                    <td>5000-10000人</td>
                    <td>赵HR</td>
                    <td>136****6004</td>
                    <td><span style="font-weight: 600;">20</span></td>
                    <td><span style="font-weight: 600; color: var(--success);">15</span></td>
                    <td><span class="badge badge-success">已认证</span></td>
                    <td>2024-02-15</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-outline btn-sm">详情</button>
                        <button class="btn btn-outline btn-sm">岗位</button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #F59E0B, #EF4444);">美</div><span style="font-weight: 500;">美团点评</span></div></td>
                    <td>互联网/本地生活</td>
                    <td>5000-10000人</td>
                    <td>孙专员</td>
                    <td>135****5005</td>
                    <td><span style="font-weight: 600;">15</span></td>
                    <td><span style="font-weight: 600; color: var(--success);">10</span></td>
                    <td><span class="badge badge-success">已认证</span></td>
                    <td>2024-02-20</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-outline btn-sm">详情</button>
                        <button class="btn btn-outline btn-sm">岗位</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <!-- 分页 -->
          <div class="pagination">
            <div class="pagination-item">‹</div>
            <div class="pagination-item active">1</div>
            <div class="pagination-item">2</div>
            <div class="pagination-item">3</div>
            <div class="pagination-item">...</div>
            <div class="pagination-item">16</div>
            <div class="pagination-item">›</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    function handleAudit(id) {
      if (confirm('确认通过该企业的入驻申请？')) {
        alert('审核通过！');
      }
    }
  </script>
</body>
</html>`;
  }

  // 招聘会管理页面
  @Get('jobfairs')
  async getJobfairs(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateJobfairsPage());
  }

  private generateJobfairsPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>招聘会管理 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('jobfairs')}
    <div class="main-wrapper">
      ${this.getTopbar('招聘会管理')}
      <div class="content">
        <!-- 统计卡片 -->
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);">
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">招聘会总数</div>
                <div class="stat-value">12</div>
              </div>
              <div class="stat-icon purple">${this.getIcons()['calendar']}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">进行中</div>
                <div class="stat-value" style="color: var(--success);">3</div>
              </div>
              <div class="stat-icon green">▶️</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">待举办</div>
                <div class="stat-value" style="color: var(--warning);">2</div>
              </div>
              <div class="stat-icon orange">${this.getIcons()['clock']}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">已结束</div>
                <div class="stat-value" style="color: var(--text-muted);">7</div>
              </div>
              <div class="stat-icon" style="background: var(--bg-secondary); color: var(--text-muted);">✓</div>
            </div>
          </div>
        </div>

        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">状态：</span>
            <select class="form-select" style="width: 120px;">
              <option>全部</option>
              <option>进行中</option>
              <option>待举办</option>
              <option>已结束</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">类型：</span>
            <select class="form-select" style="width: 140px;">
              <option>全部类型</option>
              <option>综合招聘会</option>
              <option>行业专场</option>
              <option>学院专场</option>
              <option>线上招聘会</option>
            </select>
          </div>
          <div style="flex: 1;"></div>
          <input type="text" class="form-input" placeholder="搜索招聘会名称..." style="width: 200px;">
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-success">+ 发布招聘会</button>
        </div>

        <!-- 招聘会列表 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">招聘会列表</div>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>招聘会名称</th>
                    <th>类型</th>
                    <th>举办时间</th>
                    <th>地点</th>
                    <th>企业数</th>
                    <th>岗位数</th>
                    <th>报名人数</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span style="font-weight: 600;">2024春季校园招聘会</span></td>
                    <td><span class="badge badge-primary">综合招聘会</span></td>
                    <td>2024-03-20 09:00-17:00</td>
                    <td>体育馆A馆</td>
                    <td><span style="font-weight: 600;">156</span></td>
                    <td><span style="font-weight: 600;">892</span></td>
                    <td><span style="font-weight: 600; color: var(--accent);">1,256</span></td>
                    <td><span class="badge badge-success">进行中</span></td>
                    <td>
                      <div class="action-btns">
                        <a href="/api/admin-html/jobfair/1" class="btn btn-outline btn-sm">详情</a>
                        <a href="/api/admin-html/jobfair-workspace" class="btn btn-primary btn-sm">现场管理</a>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><span style="font-weight: 600;">金融行业专场招聘会</span></td>
                    <td><span class="badge badge-info">行业专场</span></td>
                    <td>2024-03-25 14:00-17:00</td>
                    <td>经济学院报告厅</td>
                    <td><span style="font-weight: 600;">45</span></td>
                    <td><span style="font-weight: 600;">186</span></td>
                    <td><span style="font-weight: 600; color: var(--accent);">428</span></td>
                    <td><span class="badge badge-warning">待举办</span></td>
                    <td>
                      <div class="action-btns">
                        <a href="/api/admin-html/jobfair/2" class="btn btn-outline btn-sm">详情</a>
                        <a href="/api/admin-html/jobfair-create" class="btn btn-outline btn-sm">编辑</a>
                        <a href="/api/admin-html/booth-assign" class="btn btn-outline btn-sm">展位分配</a>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><span style="font-weight: 600;">计算机学院专场招聘会</span></td>
                    <td><span class="badge badge-primary">学院专场</span></td>
                    <td>2024-03-18 09:00-12:00</td>
                    <td>计算机学院</td>
                    <td><span style="font-weight: 600;">68</span></td>
                    <td><span style="font-weight: 600;">324</span></td>
                    <td><span style="font-weight: 600; color: var(--accent);">562</span></td>
                    <td><span class="badge badge-success">进行中</span></td>
                    <td>
                      <div class="action-btns">
                        <a href="/api/admin-html/jobfair/3" class="btn btn-outline btn-sm">详情</a>
                        <a href="/api/admin-html/jobfair-workspace" class="btn btn-primary btn-sm">现场管理</a>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><span style="font-weight: 600;">2024寒假实习双选会</span></td>
                    <td><span class="badge badge-secondary">实习招聘</span></td>
                    <td>2024-01-15 09:00-17:00</td>
                    <td>学生活动中心</td>
                    <td><span style="font-weight: 600;">98</span></td>
                    <td><span style="font-weight: 600;">456</span></td>
                    <td><span style="font-weight: 600; color: var(--text-muted);">892</span></td>
                    <td><span class="badge badge-secondary">已结束</span></td>
                    <td>
                      <div class="action-btns">
                        <a href="/api/admin-html/jobfair/4" class="btn btn-outline btn-sm">详情</a>
                        <a href="/api/admin-html/statistics" class="btn btn-outline btn-sm">数据统计</a>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><span style="font-weight: 600;">2023秋季校园招聘会</span></td>
                    <td><span class="badge badge-primary">综合招聘会</span></td>
                    <td>2023-10-20 09:00-17:00</td>
                    <td>体育馆A馆</td>
                    <td><span style="font-weight: 600;">186</span></td>
                    <td><span style="font-weight: 600;">1,256</span></td>
                    <td><span style="font-weight: 600; color: var(--text-muted);">2,345</span></td>
                    <td><span class="badge badge-secondary">已结束</span></td>
                    <td>
                      <div class="action-btns">
                        <a href="/api/admin-html/jobfair/5" class="btn btn-outline btn-sm">详情</a>
                        <a href="/api/admin-html/statistics" class="btn btn-outline btn-sm">数据统计</a>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="pagination">
            <div class="pagination-item">‹</div>
            <div class="pagination-item active">1</div>
            <div class="pagination-item">2</div>
            <div class="pagination-item">›</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 学生数据页面
  @Get('students')
  async getStudents(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateStudentsPage());
  }

  private generateStudentsPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>学生数据 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('students')}
    <div class="main-wrapper">
      ${this.getTopbar('学生数据')}
      <div class="content">
        <!-- 统计卡片 -->
        <div class="stats-grid" style="grid-template-columns: repeat(5, 1fr);">
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">毕业生总数</div>
                <div class="stat-value">3,256</div>
              </div>
              <div class="stat-icon blue">${this.getIcons()['users']}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">已就业</div>
                <div class="stat-value" style="color: var(--success);">2,587</div>
              </div>
              <div class="stat-icon green">✓</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">求职中</div>
                <div class="stat-value" style="color: var(--warning);">456</div>
              </div>
              <div class="stat-icon orange">${this.getIcons()['search']}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">升学/出国</div>
                <div class="stat-value" style="color: var(--info);">186</div>
              </div>
              <div class="stat-icon cyan">📚</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div>
                <div class="stat-title">未就业</div>
                <div class="stat-value" style="color: var(--danger);">27</div>
              </div>
              <div class="stat-icon pink">!</div>
            </div>
          </div>
        </div>

        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">学院：</span>
            <select class="form-select" style="width: 140px;">
              <option>全部学院</option>
              <option>计算机学院</option>
              <option>软件学院</option>
              <option>经济学院</option>
              <option>机械工程学院</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">专业：</span>
            <select class="form-select" style="width: 160px;">
              <option>全部专业</option>
              <option>计算机科学与技术</option>
              <option>软件工程</option>
              <option>网络工程</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">就业状态：</span>
            <select class="form-select" style="width: 120px;">
              <option>全部状态</option>
              <option>已就业</option>
              <option>求职中</option>
              <option>升学</option>
              <option>未就业</option>
            </select>
          </div>
          <div style="flex: 1;"></div>
          <input type="text" class="form-input" placeholder="搜索姓名、学号、企业..." style="width: 220px;">
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-outline">导出</button>
        </div>

        <!-- 学生列表 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">学生列表</div>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>学生信息</th>
                    <th>学院/专业</th>
                    <th>班级</th>
                    <th>联系方式</th>
                    <th>就业状态</th>
                    <th>就业单位</th>
                    <th>岗位</th>
                    <th>三方协议</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div class="user-cell">
                        <div class="user-cell-avatar">张</div>
                        <div class="user-cell-info">
                          <div class="user-cell-name">张三</div>
                          <div class="user-cell-desc">2020001 · 男</div>
                        </div>
                      </div>
                    </td>
                    <td>计算机学院<br><span style="color: var(--text-muted); font-size: 12px;">计算机科学与技术</span></td>
                    <td>计科2001</td>
                    <td>138****8001<br><span style="color: var(--text-muted); font-size: 12px;">zhangsan@edu.cn</span></td>
                    <td><span class="badge badge-success">已就业</span></td>
                    <td>阿里巴巴</td>
                    <td>前端工程师</td>
                    <td><span class="badge badge-primary">已签订</span></td>
                    <td><button class="btn btn-outline btn-sm">详情</button></td>
                  </tr>
                  <tr>
                    <td>
                      <div class="user-cell">
                        <div class="user-cell-avatar" style="background: linear-gradient(135deg, #60A5FA, #3B82F6);">李</div>
                        <div class="user-cell-info">
                          <div class="user-cell-name">李四</div>
                          <div class="user-cell-desc">2020002 · 女</div>
                        </div>
                      </div>
                    </td>
                    <td>计算机学院<br><span style="color: var(--text-muted); font-size: 12px;">软件工程</span></td>
                    <td>软工2001</td>
                    <td>139****9002<br><span style="color: var(--text-muted); font-size: 12px;">lisi@edu.cn</span></td>
                    <td><span class="badge badge-success">已就业</span></td>
                    <td>腾讯科技</td>
                    <td>后端开发</td>
                    <td><span class="badge badge-primary">已签订</span></td>
                    <td><button class="btn btn-outline btn-sm">详情</button></td>
                  </tr>
                  <tr>
                    <td>
                      <div class="user-cell">
                        <div class="user-cell-avatar" style="background: linear-gradient(135deg, #10B981, #06B6D4);">王</div>
                        <div class="user-cell-info">
                          <div class="user-cell-name">王五</div>
                          <div class="user-cell-desc">2020003 · 男</div>
                        </div>
                      </div>
                    </td>
                    <td>软件学院<br><span style="color: var(--text-muted); font-size: 12px;">软件工程</span></td>
                    <td>软工2002</td>
                    <td>138****8003<br><span style="color: var(--text-muted); font-size: 12px;">wangwu@edu.cn</span></td>
                    <td><span class="badge badge-warning">求职中</span></td>
                    <td>-</td>
                    <td>-</td>
                    <td><span class="badge badge-secondary">未签订</span></td>
                    <td><button class="btn btn-outline btn-sm">详情</button></td>
                  </tr>
                  <tr>
                    <td>
                      <div class="user-cell">
                        <div class="user-cell-avatar" style="background: linear-gradient(135deg, #06B6D4, #3B82F6);">赵</div>
                        <div class="user-cell-info">
                          <div class="user-cell-name">赵六</div>
                          <div class="user-cell-desc">2020004 · 女</div>
                        </div>
                      </div>
                    </td>
                    <td>经济学院<br><span style="color: var(--text-muted); font-size: 12px;">金融学</span></td>
                    <td>金融2001</td>
                    <td>137****7004<br><span style="color: var(--text-muted); font-size: 12px;">zhaoliu@edu.cn</span></td>
                    <td><span class="badge badge-info">升学</span></td>
                    <td>-</td>
                    <td>-</td>
                    <td><span class="badge badge-secondary">未签订</span></td>
                    <td><button class="btn btn-outline btn-sm">详情</button></td>
                  </tr>
                  <tr>
                    <td>
                      <div class="user-cell">
                        <div class="user-cell-avatar" style="background: linear-gradient(135deg, #F59E0B, #EF4444);">钱</div>
                        <div class="user-cell-info">
                          <div class="user-cell-name">钱七</div>
                          <div class="user-cell-desc">2020005 · 男</div>
                        </div>
                      </div>
                    </td>
                    <td>机械工程学院<br><span style="color: var(--text-muted); font-size: 12px;">机械设计制造及其自动化</span></td>
                    <td>机械2001</td>
                    <td>136****6005<br><span style="color: var(--text-muted); font-size: 12px;">qianqi@edu.cn</span></td>
                    <td><span class="badge badge-danger">未就业</span></td>
                    <td>-</td>
                    <td>-</td>
                    <td><span class="badge badge-secondary">未签订</span></td>
                    <td><button class="btn btn-outline btn-sm">详情</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="pagination">
            <div class="pagination-item">‹</div>
            <div class="pagination-item active">1</div>
            <div class="pagination-item">2</div>
            <div class="pagination-item">3</div>
            <div class="pagination-item">...</div>
            <div class="pagination-item">65</div>
            <div class="pagination-item">›</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 审核中心页面
  @Get('audit')
  async getAudit(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateAuditPage());
  }

  private generateAuditPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI审核中心 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('audit')}
    <div class="main-wrapper">
      ${this.getTopbar('AI审核中心')}
      <div class="content">
        <!-- 顶部AI模式开关 -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <div class="ai-mode-switch">
            <span>${this.getIcons()['bot']}</span>
            <span>AI智能审核模式</span>
            <label style="display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" checked style="width: 40px; height: 20px; accent-color: var(--accent);">
            </label>
          </div>
          <button class="btn btn-primary">${this.getIcons()['zap']} 一键AI审核全部</button>
        </div>

        <!-- 统计卡片 -->
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr); margin-bottom: 20px;">
          <div class="stat-card" style="border-left: 4px solid var(--warning);">
            <div class="stat-header">
              <div>
                <div class="stat-title">待AI审核</div>
                <div class="stat-value" style="color: var(--warning);">17</div>
              </div>
              <div class="stat-icon orange">${this.getIcons()['bot']}</div>
            </div>
          </div>
          <div class="stat-card" style="border-left: 4px solid var(--accent);">
            <div class="stat-header">
              <div>
                <div class="stat-title">AI审核中</div>
                <div class="stat-value">5</div>
              </div>
              <div class="stat-icon blue">${this.getIcons()['zap']}</div>
            </div>
          </div>
          <div class="stat-card" style="border-left: 4px solid #3B82F6;">
            <div class="stat-header">
              <div>
                <div class="stat-title">待人工复核</div>
                <div class="stat-value">3</div>
              </div>
              <div class="stat-icon purple">${this.getIcons()['eye']}</div>
            </div>
          </div>
          <div class="stat-card" style="border-left: 4px solid var(--success);">
            <div class="stat-header">
              <div>
                <div class="stat-title">今日已完成</div>
                <div class="stat-value">42</div>
              </div>
              <div class="stat-icon green">${this.getIcons()['check']}</div>
            </div>
          </div>
        </div>

        <!-- AI审核效率概览 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['barChart']} AI审核效率概览</span>
          </div>
          <div class="ai-efficiency-grid">
            <div class="ai-efficiency-item">
              <div class="ai-efficiency-value">78.5%</div>
              <div class="ai-efficiency-label">自动通过率</div>
              <div class="ai-efficiency-change up">↑ 5.2%</div>
            </div>
            <div class="ai-efficiency-item">
              <div class="ai-efficiency-value">12.3%</div>
              <div class="ai-efficiency-label">风险拦截率</div>
              <div class="ai-efficiency-change down">↓ 2.1%</div>
            </div>
            <div class="ai-efficiency-item">
              <div class="ai-efficiency-value">2.3秒</div>
              <div class="ai-efficiency-label">平均审核时长</div>
              <div class="ai-efficiency-change down">↓ 0.5秒</div>
            </div>
            <div class="ai-efficiency-item">
              <div class="ai-efficiency-value">99.2%</div>
              <div class="ai-efficiency-label">准确率</div>
              <div class="ai-efficiency-change up">↑ 0.3%</div>
            </div>
          </div>
        </div>

        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="tabs" style="margin: 0; background: transparent; padding: 0;">
            <div class="tab-item active">全部待审 (17)</div>
            <div class="tab-item">企业入驻 (5)</div>
            <div class="tab-item">岗位审核 (12)</div>
            <div class="tab-item">就业材料 (8)</div>
          </div>
          <div style="flex: 1;"></div>
          <button class="btn btn-outline">${this.getIcons()['refreshCw']} 刷新</button>
        </div>

        <!-- AI审核列表 -->
        <div class="card">
          <div class="card-body" style="padding: 0;">
            <!-- 审核项 1 - 企业入驻 -->
            <div style="padding: 20px; border-bottom: 1px solid var(--border);">
              <div style="display: flex; align-items: flex-start; gap: 16px;">
                <div class="list-icon">${this.getIcons()['building']}</div>
                <div style="flex: 1;">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <span class="badge badge-primary">企业入驻</span>
                    <span class="ai-badge ai-badge-analyzing">${this.getIcons()['bot']} AI分析完成</span>
                  </div>
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">华为技术有限公司入驻申请</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">通信/硬件行业 · 10000人以上规模</div>
                  
                  <!-- AI分析结果 -->
                  <div class="ai-analysis-card">
                    <div class="ai-analysis-header">
                      <div style="font-weight: 600; font-size: 13px;">${this.getIcons()['bot']} AI分析结果</div>
                      <div class="ai-confidence">
                        <span style="font-size: 12px; color: var(--text-muted);">置信度:</span>
                        <div class="ai-confidence-bar">
                          <div class="ai-confidence-fill high" style="width: 92%;"></div>
                        </div>
                        <span style="font-size: 13px; font-weight: 600; color: #10B981;">92%</span>
                      </div>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>工商信息: 已核实（天眼查API）</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>企业资质: 符合要求（高新技术企业）</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon warning">⚠</div>
                      <span style="color: var(--warning);">风险提示: 近期有劳动仲裁记录（2条）</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>行业匹配: 通信/硬件（符合招聘方向）</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>规模核实: 10000人以上（与工商信息一致）</span>
                    </div>
                    <div class="ai-suggestion">
                      <span>${this.getIcons()['lightbulb']}</span>
                      <span><strong>AI建议:</strong> 自动通过，但建议关注劳动纠纷处理情况</span>
                    </div>
                  </div>
                  
                  <div style="display: flex; align-items: center; gap: 16px; font-size: 12px; color: var(--text-muted); margin-top: 12px;">
                    <span>申请人：王总监</span>
                    <span>提交时间：2024-03-15 10:30</span>
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <a href="/api/admin-html/enterprise-audit/1" class="btn btn-outline btn-sm">详情</a>
                  <button class="btn btn-danger btn-sm">驳回</button>
                  <button class="btn btn-success btn-sm">通过</button>
                </div>
              </div>
            </div>
            
            <!-- 审核项 2 - 岗位审核 -->
            <div style="padding: 20px; border-bottom: 1px solid var(--border);">
              <div style="display: flex; align-items: flex-start; gap: 16px;">
                <div class="list-icon">${this.getIcons()['briefcase']}</div>
                <div style="flex: 1;">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <span class="badge badge-success">岗位审核</span>
                    <span class="ai-badge ai-badge-analyzing">${this.getIcons()['bot']} AI分析完成</span>
                  </div>
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">前端工程师 - 阿里巴巴</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">薪资：20-35K · 要求：本科及以上 · 3年经验</div>
                  
                  <!-- AI分析结果 -->
                  <div class="ai-analysis-card">
                    <div class="ai-analysis-header">
                      <div style="font-weight: 600; font-size: 13px;">${this.getIcons()['bot']} AI分析结果</div>
                      <div class="ai-confidence">
                        <span style="font-size: 12px; color: var(--text-muted);">置信度:</span>
                        <div class="ai-confidence-bar">
                          <div class="ai-confidence-fill high" style="width: 88%;"></div>
                        </div>
                        <span style="font-size: 13px; font-weight: 600; color: #10B981;">88%</span>
                      </div>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>薪资范围: 20-35K（符合行业标准）</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>学历要求: 本科及以上（合理）</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon warning">⚠</div>
                      <span style="color: var(--warning);">岗位描述: 包含"弹性工作"，需确认加班情况</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>技能要求: 与专业匹配度85%</span>
                    </div>
                    <div class="ai-suggestion">
                      <span>${this.getIcons()['lightbulb']}</span>
                      <span><strong>AI建议:</strong> 自动通过，建议补充加班说明</span>
                    </div>
                  </div>
                  
                  <div style="display: flex; align-items: center; gap: 16px; font-size: 12px; color: var(--text-muted); margin-top: 12px;">
                    <span>发布人：张经理</span>
                    <span>提交时间：2024-03-15 09:00</span>
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <a href="/api/admin-html/job-audit-detail/1" class="btn btn-outline btn-sm">详情</a>
                  <button class="btn btn-danger btn-sm">驳回</button>
                  <button class="btn btn-success btn-sm">通过</button>
                </div>
              </div>
            </div>
            
            <!-- 审核项 3 - 就业材料（风险预警） -->
            <div style="padding: 20px; border-bottom: 1px solid var(--border); background: rgba(239,68,68,0.02);">
              <div style="display: flex; align-items: flex-start; gap: 16px;">
                <div class="list-icon">${this.getIcons()['fileText']}</div>
                <div style="flex: 1;">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <span class="badge badge-info">就业材料</span>
                    <span class="ai-badge ai-badge-danger">${this.getIcons()['alertTriangle']} 风险预警</span>
                  </div>
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">三方协议审批 - 李四</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">用人单位：某科技公司 · 岗位：软件工程师 · 薪资：15K</div>
                  
                  <!-- AI分析结果 -->
                  <div class="ai-analysis-card">
                    <div class="ai-analysis-header">
                      <div style="font-weight: 600; font-size: 13px;">${this.getIcons()['bot']} AI分析结果</div>
                      <div class="ai-confidence">
                        <span style="font-size: 12px; color: var(--text-muted);">置信度:</span>
                        <div class="ai-confidence-bar">
                          <div class="ai-confidence-fill low" style="width: 52%;"></div>
                        </div>
                        <span style="font-size: 13px; font-weight: 600; color: #EF4444;">52%</span>
                      </div>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>OCR识别: 成功提取关键字段</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon fail">✗</div>
                      <span style="color: var(--danger);">企业信息: 与系统登记不一致</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon fail">✗</div>
                      <span style="color: var(--danger);">签章检测: 企业公章模糊，无法识别</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon warning">⚠</div>
                      <span style="color: var(--warning);">防伪检测: 印章边缘有PS痕迹</span>
                    </div>
                    <div class="ai-risk-warning">
                      <span>${this.getIcons()['alertTriangle']}</span>
                      <span><strong>AI风险预警:</strong> 材料存在造假嫌疑，建议人工复核或驳回</span>
                    </div>
                  </div>
                  
                  <div style="display: flex; align-items: center; gap: 16px; font-size: 12px; color: var(--text-muted); margin-top: 12px;">
                    <span>学院：软件学院</span>
                    <span>提交时间：2024-03-15 11:00</span>
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <a href="/api/admin-html/material-audit/1" class="btn btn-outline btn-sm">详情</a>
                  <button class="btn btn-outline btn-sm" style="color: #2563EB;">人工复核</button>
                  <button class="btn btn-danger btn-sm">驳回</button>
                </div>
              </div>
            </div>
            
            <!-- 审核项 4 - 招聘会申请 -->
            <div style="padding: 20px; border-bottom: 1px solid var(--border);">
              <div style="display: flex; align-items: flex-start; gap: 16px;">
                <div class="list-icon">${this.getIcons()['calendar']}</div>
                <div style="flex: 1;">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <span class="badge badge-warning">招聘会申请</span>
                    <span class="ai-badge ai-badge-pass">${this.getIcons()['check']} AI推荐通过</span>
                  </div>
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">金融行业专场招聘会申请</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">2024-03-28 · 经济学院报告厅 · 15家企业</div>
                  
                  <!-- AI分析结果 -->
                  <div class="ai-analysis-card">
                    <div class="ai-analysis-header">
                      <div style="font-weight: 600; font-size: 13px;">${this.getIcons()['bot']} AI分析结果</div>
                      <div class="ai-confidence">
                        <span style="font-size: 12px; color: var(--text-muted);">置信度:</span>
                        <div class="ai-confidence-bar">
                          <div class="ai-confidence-fill high" style="width: 96%;"></div>
                        </div>
                        <span style="font-size: 13px; font-weight: 600; color: #10B981;">96%</span>
                      </div>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>场地冲突: 无冲突</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>企业资质: 15家企业均已通过审核</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>时间合理性: 工作日下午，适合招聘</span>
                    </div>
                    <div class="ai-check-item">
                      <div class="ai-check-icon pass">✓</div>
                      <span>容量预估: 预计参与学生500人，场地可容纳</span>
                    </div>
                    <div class="ai-suggestion">
                      <span>${this.getIcons()['lightbulb']}</span>
                      <span><strong>AI建议:</strong> 自动通过，建议配置现场服务人员10名</span>
                    </div>
                  </div>
                  
                  <div style="display: flex; align-items: center; gap: 16px; font-size: 12px; color: var(--text-muted); margin-top: 12px;">
                    <span>申请人：经济学院</span>
                    <span>提交时间：2024-03-15 09:00</span>
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <a href="/api/admin-html/jobfair-audit/1" class="btn btn-outline btn-sm">详情</a>
                  <button class="btn btn-danger btn-sm">驳回</button>
                  <button class="btn btn-success btn-sm">通过</button>
                </div>
              </div>
            </div>
            
            <!-- 审核项 5 - AI审核中状态 -->
            <div style="padding: 20px;">
              <div style="display: flex; align-items: flex-start; gap: 16px;">
                <div class="list-icon">${this.getIcons()['fileText']}</div>
                <div style="flex: 1;">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <span class="badge badge-info">就业材料</span>
                    <span class="ai-badge ai-badge-analyzing">${this.getIcons()['zap']} AI分析中...</span>
                  </div>
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">就业证明 - 王五</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">用人单位：腾讯科技 · 岗位：产品经理</div>
                  
                  <!-- AI分析进度 -->
                  <div class="ai-analysis-card" style="background: linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1));">
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                      <div style="width: 24px; height: 24px; border: 3px solid rgba(59,130,246,0.2); border-top-color: #3B82F6; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                      <span style="font-size: 13px; color: var(--accent);">AI正在分析材料...</span>
                    </div>
                    <div style="background: rgba(0,0,0,0.05); border-radius: 4px; height: 4px; overflow: hidden;">
                      <div style="width: 65%; height: 100%; background: linear-gradient(90deg, #3B82F6, #2563EB); transition: width 0.3s;"></div>
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">正在识别签章信息...</div>
                  </div>
                  
                  <div style="display: flex; align-items: center; gap: 16px; font-size: 12px; color: var(--text-muted); margin-top: 12px;">
                    <span>学院：计算机学院</span>
                    <span>提交时间：2024-03-15 14:00</span>
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <button class="btn btn-outline btn-sm" disabled style="opacity: 0.5;">等待AI分析</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <style>
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  </style>
</body>
</html>`;
  }

  // AI企业审核页面
  @Get('enterprise-audit/:id')
  async getEnterpriseAudit(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateEnterpriseAuditPage(id));
  }

  private generateEnterpriseAuditPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI企业审核详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('audit')}
    <div class="main-wrapper">
      ${this.getTopbar('AI企业审核详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/audit" class="btn btn-outline btn-sm">← 返回审核中心</a>
        </div>

        <!-- 企业基本信息 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
              <div style="display: flex; align-items: center; gap: 16px;">
                <div class="page-icon" style="width: 48px; height: 48px;">${this.getIcons()['building']}</div>
                <div>
                  <h2 style="font-size: 24px; font-weight: 600; margin-bottom: 4px;">华为技术有限公司</h2>
                  <div style="color: var(--text-secondary);">通信/硬件行业 · 10000人以上 · 高新技术企业</div>
                </div>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-outline">编辑信息</button>
                <button class="btn btn-success">通过审核</button>
                <button class="btn btn-danger">驳回申请</button>
              </div>
            </div>
          </div>
        </div>

        <!-- AI综合评分 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['bot']} AI综合评分</span>
          </div>
          <div class="card-body">
            <div class="ai-score-display">
              <div class="ai-score-circle high">92</div>
              <div style="flex: 1;">
                <div style="font-size: 20px; font-weight: 600; margin-bottom: 8px;">AI审核结果：建议通过</div>
                <div style="color: var(--text-secondary); font-size: 14px; margin-bottom: 12px;">
                  该企业资质良好，工商信息已核实，行业匹配度高，历史合作记录优秀。建议自动通过审核。
                </div>
                <div style="display: flex; gap: 16px;">
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <div style="width: 10px; height: 10px; border-radius: 50%; background: #10B981;"></div>
                    <span style="font-size: 13px;">自动通过阈值: 85分</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <div style="width: 10px; height: 10px; border-radius: 50%; background: #F59E0B;"></div>
                    <span style="font-size: 13px;">人工复核阈值: 60-85分</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <div style="width: 10px; height: 10px; border-radius: 50%; background: #EF4444;"></div>
                    <span style="font-size: 13px;">建议驳回: 60分以下</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- AI详细分析 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
          <!-- 工商信息核验 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">${this.getIcons()['list']} 工商信息核验</span>
              <span class="ai-badge ai-badge-pass">${this.getIcons()['check']} 已核实</span>
            </div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; justify-content: space-between; padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="color: var(--text-muted);">企业名称</span>
                  <span style="font-weight: 500;">华为技术有限公司</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="color: var(--text-muted);">统一社会信用代码</span>
                  <span style="font-weight: 500;">91440300XXXXXXXXXX</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="color: var(--text-muted);">注册资本</span>
                  <span style="font-weight: 500;">403.4亿人民币</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="color: var(--text-muted);">成立时间</span>
                  <span style="font-weight: 500;">1987年9月</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="color: var(--text-muted);">数据来源</span>
                  <span style="font-weight: 500; color: var(--accent);">天眼查API</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 企业资质评估 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">🏆 企业资质评估</span>
              <span class="ai-badge ai-badge-pass">${this.getIcons()['check']} 优秀</span>
            </div>
            <div class="card-body">
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-size: 13px;">高新技术企业</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">✓ 已认证</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 100%; height: 100%; background: linear-gradient(90deg, #10B981, #34D399); border-radius: 3px;"></div>
                </div>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-size: 13px;">行业百强企业</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">✓ 已认证</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 100%; height: 100%; background: linear-gradient(90deg, #10B981, #34D399); border-radius: 3px;"></div>
                </div>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-size: 13px;">质量体系认证</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">✓ ISO9001</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 100%; height: 100%; background: linear-gradient(90deg, #10B981, #34D399); border-radius: 3px;"></div>
                </div>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-size: 13px;">企业信用等级</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">AAA级</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 95%; height: 100%; background: linear-gradient(90deg, #10B981, #34D399); border-radius: 3px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 风险检测 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['alertTriangle']} 风险检测</span>
            <span class="ai-badge ai-badge-warning">${this.getIcons()['zap']} 存在风险提示</span>
          </div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 16px;">
              <div style="text-align: center; padding: 16px; background: rgba(16,185,129,0.1); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: #10B981;">0</div>
                <div style="font-size: 12px; color: var(--text-muted);">经营异常</div>
              </div>
              <div style="text-align: center; padding: 16px; background: rgba(245,158,11,0.1); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: #F59E0B;">2</div>
                <div style="font-size: 12px; color: var(--text-muted);">劳动仲裁</div>
              </div>
              <div style="text-align: center; padding: 16px; background: rgba(16,185,129,0.1); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: #10B981;">0</div>
                <div style="font-size: 12px; color: var(--text-muted);">行政处罚</div>
              </div>
              <div style="text-align: center; padding: 16px; background: rgba(16,185,129,0.1); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: #10B981;">0</div>
                <div style="font-size: 12px; color: var(--text-muted);">失信记录</div>
              </div>
            </div>
            
            <div style="background: rgba(245,158,11,0.1); border-radius: 12px; padding: 16px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                <span style="font-size: 16px;">${this.getIcons()['alertTriangle']}</span>
                <span style="font-weight: 600; color: #F59E0B;">劳动仲裁记录（2条）</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: var(--text-secondary);">
                <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 6px;">
                  <span>2023-08-15 · 劳动争议</span>
                  <span style="color: #10B981;">已结案</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 6px;">
                  <span>2023-05-20 · 加班费纠纷</span>
                  <span style="color: #10B981;">已调解</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 招聘历史 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['barChart']} 招聘历史记录</span>
            <span class="ai-badge ai-badge-pass">${this.getIcons()['check']} 优秀合作企业</span>
          </div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px;">
              <div style="text-align: center; padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: var(--accent);">3年</div>
                <div style="font-size: 12px; color: var(--text-muted);">合作时长</div>
              </div>
              <div style="text-align: center; padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: var(--accent);">12场</div>
                <div style="font-size: 12px; color: var(--text-muted);">参与招聘会</div>
              </div>
              <div style="text-align: center; padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: #10B981;">156人</div>
                <div style="font-size: 12px; color: var(--text-muted);">录用学生</div>
              </div>
              <div style="text-align: center; padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="font-size: 24px; font-weight: 700; color: #10B981;">92%</div>
                <div style="font-size: 12px; color: var(--text-muted);">学生满意度</div>
              </div>
            </div>
            
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr><th>招聘会</th><th>时间</th><th>投递数</th><th>面试数</th><th>录用数</th><th>评价</th></tr>
                </thead>
                <tbody>
                  <tr><td>2024春季校园招聘会</td><td>2024-03</td><td>86</td><td>32</td><td>12</td><td><span class="badge badge-success">优秀</span></td></tr>
                  <tr><td>2023秋季校园招聘会</td><td>2023-10</td><td>92</td><td>28</td><td>15</td><td><span class="badge badge-success">优秀</span></td></tr>
                  <tr><td>计算机学院专场</td><td>2023-06</td><td>45</td><td>18</td><td>8</td><td><span class="badge badge-success">优秀</span></td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- AI建议 -->
        <div class="card" style="background: linear-gradient(135deg, rgba(16,185,129,0.1), rgba(59,130,246,0.1)); border: 1px solid rgba(16,185,129,0.2);">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; align-items: flex-start; gap: 16px;">
              <div class="list-icon">${this.getIcons()['bot']}</div>
              <div style="flex: 1;">
                <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px; color: #059669;">AI审核建议：自动通过</div>
                <div style="color: var(--text-secondary); font-size: 14px; margin-bottom: 12px;">
                  综合评分92分，超过自动通过阈值（85分）。该企业资质良好，历史合作记录优秀，建议自动通过审核。
                  但需注意企业近期有2条劳动仲裁记录，建议在后续合作中关注劳动纠纷处理情况。
                </div>
                <div style="display: flex; gap: 12px;">
                  <button class="btn btn-success">${this.getIcons()['check']} 通过审核</button>
                  <button class="btn btn-outline">${this.getIcons()['eye']} 人工复核</button>
                  <button class="btn btn-danger">${this.getIcons()['x']} 驳回申请</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // AI岗位审核详情页面
  @Get('job-audit-detail/:id')
  async getJobAuditDetail(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateJobAuditDetailPage(id));
  }

  private generateJobAuditDetailPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI岗位审核详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('audit')}
    <div class="main-wrapper">
      ${this.getTopbar('AI岗位审核详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/audit" class="btn btn-outline btn-sm">← 返回审核中心</a>
        </div>

        <!-- 岗位基本信息 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                  <h2 style="font-size: 24px; font-weight: 600;">前端工程师</h2>
                  <span class="badge badge-success">招聘中</span>
                </div>
                <div style="color: var(--text-secondary); margin-bottom: 8px;">阿里巴巴集团 · 互联网行业</div>
                <div style="display: flex; gap: 16px; font-size: 13px;">
                  <span>${this.getIcons()['banknote']} 20-35K</span>
                  <span>${this.getIcons()['mapPin']} 杭州</span>
                  <span>${this.getIcons()['graduationCap']} 本科及以上</span>
                  <span>${this.getIcons()['calendar']} 3年经验</span>
                </div>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-success">通过审核</button>
                <button class="btn btn-danger">驳回</button>
              </div>
            </div>
          </div>
        </div>

        <!-- AI综合评分 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['bot']} AI岗位分析</span>
          </div>
          <div class="card-body">
            <div class="ai-score-display">
              <div class="ai-score-circle high">88</div>
              <div style="flex: 1;">
                <div style="font-size: 20px; font-weight: 600; margin-bottom: 8px;">AI审核结果：建议通过</div>
                <div style="color: var(--text-secondary); font-size: 14px;">
                  薪资范围合理，学历要求适当，技能要求与专业匹配度高。岗位描述清晰，无明显违规内容。
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 详细分析 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
          <!-- 薪资分析 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">${this.getIcons()['banknote']} 薪资合理性分析</span>
              <span class="ai-badge ai-badge-pass">${this.getIcons()['check']} 合理</span>
            </div>
            <div class="card-body">
              <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-size: 13px;">本岗位薪资范围</span>
                  <span style="font-weight: 600;">20-35K</span>
                </div>
                <div style="height: 20px; background: linear-gradient(90deg, #10B981 0%, #10B981 60%, #F59E0B 60%, #F59E0B 80%, #EF4444 80%, #EF4444 100%); border-radius: 4px; position: relative;">
                  <div style="position: absolute; left: 35%; top: -4px; width: 2px; height: 28px; background: var(--accent);"></div>
                  <div style="position: absolute; left: 75%; top: -4px; width: 2px; height: 28px; background: var(--accent);"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); margin-top: 4px;">
                  <span>10K</span>
                  <span>20K</span>
                  <span>30K</span>
                  <span>40K</span>
                </div>
              </div>
              
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; justify-content: space-between; padding: 10px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="font-size: 13px;">行业平均薪资</span>
                  <span style="font-weight: 500;">18-30K</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 10px; background: var(--bg-secondary); border-radius: 8px;">
                  <span style="font-size: 13px;">本校平均薪资</span>
                  <span style="font-weight: 500;">22-32K</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 10px; background: rgba(16,185,129,0.1); border-radius: 8px;">
                  <span style="font-size: 13px; color: #059669;">薪资竞争力</span>
                  <span style="font-weight: 500; color: #059669;">高于行业平均15%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 技能匹配 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">${this.getIcons()['target']} 技能匹配度分析</span>
              <span class="ai-badge ai-badge-pass">85%匹配</span>
            </div>
            <div class="card-body">
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                  <span style="font-size: 13px;">React / Vue</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">✓ 95%匹配</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 95%; height: 100%; background: #10B981; border-radius: 3px;"></div>
                </div>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                  <span style="font-size: 13px;">TypeScript</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">✓ 90%匹配</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 90%; height: 100%; background: #10B981; border-radius: 3px;"></div>
                </div>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                  <span style="font-size: 13px;">Node.js</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10B981;">✓ 80%匹配</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 80%; height: 100%; background: #10B981; border-radius: 3px;"></div>
                </div>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                  <span style="font-size: 13px;">WebGL / Three.js</span>
                  <span style="font-size: 13px; font-weight: 600; color: #F59E0B;">60%匹配</span>
                </div>
                <div style="height: 6px; background: var(--bg-secondary); border-radius: 3px;">
                  <div style="width: 60%; height: 100%; background: #F59E0B; border-radius: 3px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 敏感词检测 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['search']} 敏感词检测</span>
            <span class="ai-badge ai-badge-warning">${this.getIcons()['zap']} 发现提示词</span>
          </div>
          <div class="card-body">
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: rgba(245,158,11,0.1); border-radius: 8px; border-left: 4px solid #F59E0B;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="color: #F59E0B;">${this.getIcons()['alertTriangle']}</span>
                  <span style="font-size: 13px;">发现关键词：<strong>"弹性工作"</strong></span>
                </div>
                <span style="font-size: 12px; color: var(--text-muted);">可能存在加班情况</span>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: rgba(16,185,129,0.1); border-radius: 8px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="color: #10B981;">✓</span>
                  <span style="font-size: 13px;">未发现歧视性词汇</span>
                </div>
                <span style="font-size: 12px; color: var(--text-muted);">检测通过</span>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: rgba(16,185,129,0.1); border-radius: 8px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="color: #10B981;">✓</span>
                  <span style="font-size: 13px;">未发现虚假宣传</span>
                </div>
                <span style="font-size: 12px; color: var(--text-muted);">检测通过</span>
              </div>
            </div>
          </div>
        </div>

        <!-- AI建议 -->
        <div class="card" style="background: linear-gradient(135deg, rgba(16,185,129,0.1), rgba(59,130,246,0.1)); border: 1px solid rgba(16,185,129,0.2);">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; align-items: flex-start; gap: 16px;">
              <div class="list-icon">${this.getIcons()['bot']}</div>
              <div style="flex: 1;">
                <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px; color: #059669;">AI审核建议：通过</div>
                <div style="color: var(--text-secondary); font-size: 14px; margin-bottom: 12px;">
                  综合评分88分，该岗位薪资合理、技能要求匹配度高。建议通过审核，但需提示求职者关注"弹性工作"可能涉及的加班情况。
                </div>
                <div style="display: flex; gap: 12px;">
                  <button class="btn btn-success">${this.getIcons()['check']} 通过审核</button>
                  <button class="btn btn-outline">${this.getIcons()['fileText']} 补充说明后通过</button>
                  <button class="btn btn-danger">${this.getIcons()['x']} 驳回</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // AI材料审核详情页面
  @Get('material-audit/:id')
  async getMaterialAudit(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateMaterialAuditPage(id));
  }

  private generateMaterialAuditPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI材料审核详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('audit')}
    <div class="main-wrapper">
      ${this.getTopbar('AI材料审核详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/audit" class="btn btn-outline btn-sm">← 返回审核中心</a>
        </div>

        <!-- 材料基本信息 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div style="display: flex; align-items: center; gap: 16px;">
                <div class="page-icon" style="width: 48px; height: 48px;">${this.getIcons()['fileText']}</div>
                <div>
                  <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 4px;">
                    <h2 style="font-size: 24px; font-weight: 600;">三方协议审批</h2>
                    <span class="ai-badge ai-badge-danger">${this.getIcons()['alertTriangle']} 风险预警</span>
                  </div>
                  <div style="color: var(--text-secondary);">李四 · 软件学院 · 软件工程2024届</div>
                </div>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-outline" style="color: #2563EB;">${this.getIcons()['eye']} 人工复核</button>
                <button class="btn btn-danger">驳回申请</button>
              </div>
            </div>
          </div>
        </div>

        <!-- AI综合评分（低分预警） -->
        <div class="card" style="margin-bottom: 20px; border-color: rgba(239,68,68,0.3);">
          <div class="card-header">
            <span class="card-title">${this.getIcons()['bot']} AI材料分析</span>
          </div>
          <div class="card-body">
            <div class="ai-score-display" style="background: linear-gradient(135deg, rgba(239,68,68,0.1), rgba(245,158,11,0.1));">
              <div class="ai-score-circle low">52</div>
              <div style="flex: 1;">
                <div style="font-size: 20px; font-weight: 600; margin-bottom: 8px; color: #DC2626;">AI审核结果：建议人工复核或驳回</div>
                <div style="color: var(--text-secondary); font-size: 14px;">
                  材料存在多项风险：企业信息不一致、签章模糊、疑似PS痕迹。置信度仅52%，建议人工复核确认。
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 20px;">
          <!-- 材料预览 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">${this.getIcons()['camera']} 材料预览</span>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-outline btn-sm">原图</button>
                <button class="btn btn-primary btn-sm">AI标注</button>
              </div>
            </div>
            <div class="card-body">
              <div style="background: var(--bg-secondary); border-radius: 12px; padding: 20px; text-align: center; min-height: 300px; display: flex; flex-direction: column; justify-content: center;">
                <div style="font-size: 48px; margin-bottom: 12px;">${this.getIcons()['fileText']}</div>
                <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">三方协议扫描件</div>
                <div style="font-size: 13px; color: var(--text-muted);">点击查看原图或AI标注图</div>
                <div style="display: flex; justify-content: center; gap: 16px; margin-top: 16px;">
                  <button class="btn btn-outline btn-sm">${this.getIcons()['search']} 放大查看</button>
                  <button class="btn btn-outline btn-sm">⬇️ 下载材料</button>
                </div>
              </div>
            </div>
          </div>

          <!-- OCR识别结果 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">${this.getIcons()['fileText']} OCR识别结果</span>
              <span class="ai-badge ai-badge-pass">${this.getIcons()['check']} 已提取</span>
            </div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <div style="padding: 10px; background: var(--bg-secondary); border-radius: 8px;">
                  <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">学生姓名</div>
                  <div style="font-weight: 500;">李四</div>
                </div>
                <div style="padding: 10px; background: var(--bg-secondary); border-radius: 8px;">
                  <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">学号</div>
                  <div style="font-weight: 500;">2021XXXXX</div>
                </div>
                <div style="padding: 10px; background: rgba(239,68,68,0.1); border-radius: 8px; border-left: 3px solid #EF4444;">
                  <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">用人单位</div>
                  <div style="font-weight: 500; color: #DC2626;">某科技有限公司 ${this.getIcons()['alertTriangle']}</div>
                  <div style="font-size: 11px; color: #EF4444;">与系统登记不一致</div>
                </div>
                <div style="padding: 10px; background: var(--bg-secondary); border-radius: 8px;">
                  <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">薪资待遇</div>
                  <div style="font-weight: 500;">15000元/月</div>
                </div>
                <div style="padding: 10px; background: var(--bg-secondary); border-radius: 8px;">
                  <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">岗位名称</div>
                  <div style="font-weight: 500;">软件工程师</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 详细检测结果 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 20px;">
          <!-- 签章检测 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">🔴 签章检测</span>
              <span class="ai-badge ai-badge-danger">${this.getIcons()['x']} 异常</span>
            </div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">企业公章</span>
                  <span style="font-size: 13px; color: #EF4444; font-weight: 500;">${this.getIcons()['x']} 模糊无法识别</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">学校公章</span>
                  <span style="font-size: 13px; color: #F59E0B; font-weight: 500;">${this.getIcons()['alertTriangle']} 清晰度不足</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">学生签字</span>
                  <span style="font-size: 13px; color: #10B981; font-weight: 500;">${this.getIcons()['check']} 已识别</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 防伪检测 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">🔒 防伪检测</span>
              <span class="ai-badge ai-badge-danger">${this.getIcons()['alertTriangle']} 疑似造假</span>
            </div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">印章边缘</span>
                  <span style="font-size: 13px; color: #EF4444; font-weight: 500;">${this.getIcons()['x']} 有PS痕迹</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">水印检测</span>
                  <span style="font-size: 13px; color: #F59E0B; font-weight: 500;">${this.getIcons()['alertTriangle']} 不完整</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">纸张纹理</span>
                  <span style="font-size: 13px; color: #10B981; font-weight: 500;">${this.getIcons()['check']} 正常</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 信息一致性 -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">🔗 信息一致性</span>
              <span class="ai-badge ai-badge-danger">${this.getIcons()['x']} 存在差异</span>
            </div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">学生信息</span>
                  <span style="font-size: 13px; color: #10B981; font-weight: 500;">${this.getIcons()['check']} 一致</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">企业信息</span>
                  <span style="font-size: 13px; color: #EF4444; font-weight: 500;">${this.getIcons()['x']} 不一致</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 13px;">薪资信息</span>
                  <span style="font-size: 13px; color: #10B981; font-weight: 500;">${this.getIcons()['check']} 一致</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- AI风险预警 -->
        <div class="card" style="background: linear-gradient(135deg, rgba(239,68,68,0.1), rgba(245,158,11,0.1)); border: 1px solid rgba(239,68,68,0.3); margin-bottom: 20px;">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; align-items: flex-start; gap: 16px;">
              <div class="list-icon">${this.getIcons()['alertTriangle']}</div>
              <div style="flex: 1;">
                <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px; color: #DC2626;">AI风险预警</div>
                <div style="color: var(--text-secondary); font-size: 14px; margin-bottom: 12px;">
                  该材料存在以下风险：
                </div>
                <ul style="margin: 0; padding-left: 20px; color: var(--text-secondary); font-size: 14px; margin-bottom: 16px;">
                  <li style="margin-bottom: 6px;">企业信息与系统登记不一致，可能存在虚假签约风险</li>
                  <li style="margin-bottom: 6px;">企业公章模糊，无法确认真伪</li>
                  <li style="margin-bottom: 6px;">印章边缘检测到PS痕迹，疑似伪造</li>
                </ul>
                <div style="display: flex; gap: 12px;">
                  <button class="btn btn-outline" style="color: #2563EB; border-color: #2563EB;">${this.getIcons()['eye']} 提交人工复核</button>
                  <button class="btn btn-danger">${this.getIcons()['x']} 驳回申请</button>
                  <button class="btn btn-outline">${this.getIcons()['phone']} 联系学生核实</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 数据统计页面
  @Get('statistics')
  async getStatistics(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateStatisticsPage());
  }

  private generateStatisticsPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>数据统计 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
  <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('statistics')}
    <div class="main-wrapper">
      ${this.getTopbar('数据统计')}
      <div class="content">
        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">年份：</span>
            <select class="form-select" style="width: 100px;">
              <option>2024届</option>
              <option>2023届</option>
              <option>2022届</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">学院：</span>
            <select class="form-select" style="width: 140px;">
              <option>全校</option>
              <option>计算机学院</option>
              <option>软件学院</option>
              <option>经济学院</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">专业：</span>
            <select class="form-select" style="width: 160px;">
              <option>全部专业</option>
              <option>计算机科学与技术</option>
              <option>软件工程</option>
            </select>
          </div>
          <div style="flex: 1;"></div>
          <button class="btn btn-outline">导出报表</button>
        </div>

        <!-- 核心指标 -->
        <div class="card" style="background: linear-gradient(135deg, #1E3A5F, #2C5282); color: #fff; margin-bottom: 24px;">
          <div style="padding: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <div>
                <div style="font-size: 14px; opacity: 0.8;">全校就业率</div>
                <div style="display: flex; align-items: baseline; gap: 8px;">
                  <span style="font-size: 48px; font-weight: 700;">79.5</span>
                  <span style="font-size: 24px;">%</span>
                  <span style="background: rgba(16,185,129,0.2); color: #10B981; padding: 4px 8px; border-radius: 12px; font-size: 12px;">↑ 3.5%</span>
                </div>
                <div style="font-size: 12px; opacity: 0.7; margin-top: 4px;">同比上升3.5个百分点</div>
              </div>
              <div style="display: flex; gap: 24px;">
                <div style="text-align: center;">
                  <div style="font-size: 28px; font-weight: 600;">3,256</div>
                  <div style="font-size: 12px; opacity: 0.7;">毕业生总数</div>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 28px; font-weight: 600; color: #10B981;">2,587</div>
                  <div style="font-size: 12px; opacity: 0.7;">已就业</div>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 28px; font-weight: 600; color: #F59E0B;">669</div>
                  <div style="font-size: 12px; opacity: 0.7;">待就业</div>
                </div>
              </div>
            </div>
            <div class="progress" style="height: 12px; background: rgba(255,255,255,0.2);">
              <div class="progress-bar success" style="width: 79.5%;"></div>
            </div>
          </div>
        </div>

        <!-- Tab切换 -->
        <div class="tabs">
          <div class="tab-item active" onclick="showTab('overview')">总览</div>
          <div class="tab-item" onclick="showTab('salary')">薪资</div>
          <div class="tab-item" onclick="showTab('unemployment')">未就业</div>
          <div class="tab-item" onclick="showTab('industry')">行业</div>
        </div>

        <!-- 学院就业率排名 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">学院就业率排名</div>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>学院</th>
                    <th>毕业生</th>
                    <th>已就业</th>
                    <th>就业率</th>
                    <th>进度</th>
                    <th>趋势</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span style="background: #FCD34D; color: #92400E; padding: 4px 10px; border-radius: 10px; font-weight: 600;">1</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #3B82F6, #2563EB);">计</div><span style="font-weight: 500;">计算机学院</span></div></td>
                    <td>328人</td>
                    <td>302人</td>
                    <td><span style="font-weight: 600; color: var(--success);">92.1%</span></td>
                    <td style="width: 150px;"><div class="progress"><div class="progress-bar success" style="width: 92.1%"></div></div></td>
                    <td style="color: var(--success);">↑ 3.2%</td>
                  </tr>
                  <tr>
                    <td><span style="background: #E5E7EB; color: #374151; padding: 4px 10px; border-radius: 10px; font-weight: 600;">2</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #2563EB, #3B82F6);">软</div><span style="font-weight: 500;">软件学院</span></div></td>
                    <td>256人</td>
                    <td>230人</td>
                    <td><span style="font-weight: 600; color: var(--success);">89.8%</span></td>
                    <td><div class="progress"><div class="progress-bar success" style="width: 89.8%"></div></div></td>
                    <td style="color: var(--success);">↑ 2.1%</td>
                  </tr>
                  <tr>
                    <td><span style="background: #FED7AA; color: #9A3412; padding: 4px 10px; border-radius: 10px; font-weight: 600;">3</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #10B981, #06B6D4);">经</div><span style="font-weight: 500;">经济学院</span></div></td>
                    <td>312人</td>
                    <td>262人</td>
                    <td><span style="font-weight: 600; color: var(--success);">84.0%</span></td>
                    <td><div class="progress"><div class="progress-bar success" style="width: 84%"></div></div></td>
                    <td style="color: var(--text-muted);">→ 持平</td>
                  </tr>
                  <tr>
                    <td><span style="color: var(--text-muted);">4</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #F59E0B, #EF4444);">机</div><span style="font-weight: 500;">机械工程学院</span></div></td>
                    <td>289人</td>
                    <td>235人</td>
                    <td><span style="font-weight: 600; color: var(--accent);">81.3%</span></td>
                    <td><div class="progress"><div class="progress-bar primary" style="width: 81.3%"></div></div></td>
                    <td style="color: var(--success);">↑ 1.5%</td>
                  </tr>
                  <tr>
                    <td><span style="color: var(--text-muted);">5</span></td>
                    <td><div class="user-cell"><div class="user-cell-avatar" style="background: linear-gradient(135deg, #60A5FA, #3B82F6);">外</div><span style="font-weight: 500;">外国语学院</span></div></td>
                    <td>245人</td>
                    <td>198人</td>
                    <td><span style="font-weight: 600; color: var(--accent);">80.8%</span></td>
                    <td><div class="progress"><div class="progress-bar primary" style="width: 80.8%"></div></div></td>
                    <td style="color: var(--danger);">↓ 0.8%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 图表区域 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div class="card">
            <div class="card-header">
              <div class="card-title">就业率趋势</div>
            </div>
            <div class="card-body">
              <div id="trendChart" style="height: 280px;"></div>
            </div>
          </div>
          <div class="card">
            <div class="card-header">
              <div class="card-title">薪资分布</div>
            </div>
            <div class="card-body">
              <div id="salaryChart" style="height: 280px;"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    // 趋势图
    const trendChart = echarts.init(document.getElementById('trendChart'));
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['今年', '去年'], bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '8%', containLabel: true },
      xAxis: { type: 'category', data: ['9月', '10月', '11月', '12月', '1月', '2月', '3月'] },
      yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      series: [
        { name: '今年', type: 'line', smooth: true, data: [15.2, 32.5, 48.3, 58.6, 65.8, 72.1, 80.2], lineStyle: { color: '#3B82F6' }, itemStyle: { color: '#3B82F6' } },
        { name: '去年', type: 'line', smooth: true, data: [12.8, 28.5, 42.1, 52.3, 60.2, 68.5, 75.8], lineStyle: { color: '#94A3B8', type: 'dashed' }, itemStyle: { color: '#94A3B8' } }
      ]
    });

    // 薪资图
    const salaryChart = echarts.init(document.getElementById('salaryChart'));
    salaryChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 156, name: '5K以下', itemStyle: { color: '#EF4444' } },
          { value: 623, name: '5-8K', itemStyle: { color: '#F59E0B' } },
          { value: 845, name: '8-12K', itemStyle: { color: '#3B82F6' } },
          { value: 495, name: '12-15K', itemStyle: { color: '#3B82F6' } },
          { value: 312, name: '15-20K', itemStyle: { color: '#10B981' } },
          { value: 161, name: '20K以上', itemStyle: { color: '#EC4899' } }
        ]
      }]
    });

    window.addEventListener('resize', () => { trendChart.resize(); salaryChart.resize(); });
  </script>
</body>
</html>`;
  }

  // 报表导出页面
  @Get('reports')
  async getReports(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportsPage());
  }

  // ==================== 详情页路由 ====================

  @Get('enterprise/:id')
  async getEnterpriseDetail(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateEnterpriseDetailPage(id));
  }

  @Get('jobfair/:id')
  async getJobfairDetail(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateJobfairDetailPage(id));
  }

  @Get('jobfair-create')
  async getJobfairCreate(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateJobfairCreatePage());
  }

  @Get('student/:id')
  async getStudentDetail(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateStudentDetailPage(id));
  }

  @Get('message/:id')
  async getMessageDetail(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateMessageDetailPage(id));
  }

  // ==================== 报表详情路由 ====================

  @Get('report/employment-rate')
  async getEmploymentRateReport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportPage('employment-rate', '就业率报表'));
  }

  @Get('report/enterprise-stats')
  async getEnterpriseStatsReport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportPage('enterprise-stats', '企业统计报表'));
  }

  @Get('report/graduate-destination')
  async getGraduateDestinationReport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportPage('graduate-destination', '毕业去向报表'));
  }

  @Get('report/salary-stats')
  async getSalaryStatsReport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportPage('salary-stats', '薪资统计报表'));
  }

  @Get('report/jobfair-summary')
  async getJobfairSummaryReport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportPage('jobfair-summary', '招聘会汇总报表'));
  }

  @Get('report/student-detail')
  async getStudentDetailReport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateReportPage('student-detail', '学生明细报表'));
  }

  // ==================== 系统管理路由 ====================

  @Get('logs')
  async getLogs(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateLogsPage());
  }

  @Get('backup')
  async getBackup(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateBackupPage());
  }

  @Get('profile')
  async getProfile(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateProfilePage());
  }

  @Get('option-config')
  async getOptionConfig(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateOptionConfigPage());
  }

  @Get('data-import')
  async getDataImport(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateDataImportPage());
  }

  @Get('permission')
  async getPermission(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generatePermissionPage());
  }

  @Get('role-edit')
  async getRoleEdit(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateRoleEditPage());
  }

  // ==================== 高级功能路由 ====================

  @Get('data-quality')
  async getDataQuality(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateDataQualityPage());
  }

  @Get('blacklist')
  async getBlacklist(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateBlacklistPage());
  }

  @Get('notice-publish')
  async getNoticePublish(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateNoticePublishPage());
  }

  @Get('onsite-dashboard')
  async getOnsiteDashboard(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateOnsiteDashboardPage());
  }

  @Get('jobfair-workspace')
  async getJobfairWorkspace(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateJobfairWorkspacePage());
  }

  @Get('export-center')
  async getExportCenter(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateExportCenterPage());
  }

  // ==================== 现场管理子页面路由 ====================

  // 入场管理功能暂时注释
  // @Get('onsite-entry')
  // async getOnsiteEntry(@Res() res: Response) {
  //   res.setHeader('Content-Type', 'text/html; charset=utf-8');
  //   res.send(this.generateOnsiteEntryPage());
  // }

  @Get('onsite-screen')
  async getOnsiteScreen(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateOnsiteScreenPage());
  }

  private generateReportsPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>报表导出 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('reports')}
    <div class="main-wrapper">
      ${this.getTopbar('报表导出')}
      <div class="content">
        <!-- 报表类型列表 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">报表类型</div>
          </div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
              <!-- 报表项 -->
              <div style="border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; gap: 16px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div class="list-icon">${this.getIcons()['barChart']}</div>
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">就业率统计报表</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">各学院就业率对比、就业趋势分析</div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 12px; color: var(--text-muted);">最近更新：2024-03-15 10:30</span>
                    <button class="btn btn-primary btn-sm">导出</button>
                  </div>
                </div>
              </div>
              <div style="border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; gap: 16px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div class="list-icon">${this.getIcons()['building']}</div>
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">企业招聘统计报表</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">企业招聘数据汇总、岗位分析</div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 12px; color: var(--text-muted);">最近更新：2024-03-15 09:00</span>
                    <button class="btn btn-primary btn-sm">导出</button>
                  </div>
                </div>
              </div>
              <div style="border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; gap: 16px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div class="list-icon">${this.getIcons()['users']}</div>
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">毕业生去向统计报表</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">去向分布、地域分布、升学出国统计</div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 12px; color: var(--text-muted);">最近更新：2024-03-15 08:30</span>
                    <button class="btn btn-primary btn-sm">导出</button>
                  </div>
                </div>
              </div>
              <div style="border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; gap: 16px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div class="list-icon">${this.getIcons()['banknote']}</div>
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">薪资统计报表</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">薪资分布、各专业薪资对比、行业薪资分析</div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 12px; color: var(--text-muted);">最近更新：2024-03-14 16:00</span>
                    <button class="btn btn-primary btn-sm">导出</button>
                  </div>
                </div>
              </div>
              <div style="border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; gap: 16px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div class="list-icon">${this.getIcons()['calendar']}</div>
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">招聘会汇总报表</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">招聘会举办情况、参会企业统计</div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 12px; color: var(--text-muted);">最近更新：2024-03-14 14:00</span>
                    <button class="btn btn-primary btn-sm">导出</button>
                  </div>
                </div>
              </div>
              <div style="border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; gap: 16px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div class="list-icon">${this.getIcons()['fileText']}</div>
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">学生就业明细报表</div>
                  <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 8px;">学生就业信息汇总、三方协议统计</div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 12px; color: var(--text-muted);">最近更新：2024-03-14 11:00</span>
                    <button class="btn btn-primary btn-sm">导出</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 导出历史 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">导出历史</div>
            <span style="font-size: 13px; color: var(--text-muted);">近7天</span>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>文件名</th>
                    <th>类型</th>
                    <th>导出时间</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024届就业率统计报表_20240315.xlsx</td>
                    <td><span class="badge badge-primary">就业率统计</span></td>
                    <td>2024-03-15 10:30</td>
                    <td><span class="badge badge-success">成功</span></td>
                    <td><button class="btn btn-outline btn-sm">下载</button></td>
                  </tr>
                  <tr>
                    <td>企业招聘统计报表_20240315.xlsx</td>
                    <td><span class="badge badge-success">企业统计</span></td>
                    <td>2024-03-15 09:00</td>
                    <td><span class="badge badge-success">成功</span></td>
                    <td><button class="btn btn-outline btn-sm">下载</button></td>
                  </tr>
                  <tr>
                    <td>学生就业明细报表_20240314.xlsx</td>
                    <td><span class="badge badge-info">学生明细</span></td>
                    <td>2024-03-14 16:00</td>
                    <td><span class="badge badge-success">成功</span></td>
                    <td><button class="btn btn-outline btn-sm">下载</button></td>
                  </tr>
                  <tr>
                    <td>招聘会汇总报表_20240314.xlsx</td>
                    <td><span class="badge badge-warning">招聘会汇总</span></td>
                    <td>2024-03-14 14:00</td>
                    <td><span class="badge badge-danger">失败</span></td>
                    <td><button class="btn btn-outline btn-sm">重试</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 岗位审核页面
  @Get('job-audit')
  async getJobAudit(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateJobAuditPage());
  }

  // 展位分配页面
  @Get('booth-assign')
  async getBoothAssign(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateBoothAssignPage());
  }

  // 学院督导页面
  @Get('colleges')
  async getColleges(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateCollegesPage());
  }

  // 消息通知页面
  @Get('messages')
  async getMessages(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateMessagesPage());
  }

  // 系统设置页面
  @Get('settings')
  async getSettings(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateSettingsPage());
  }

  // 数据大屏
  @Get('dashboard')
  async getDashboard(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateDashboardHtml('就业数据大屏'));
  }

  // 招聘会数据大屏
  @Get('jobfair-dashboard')
  async getJobfairDashboard(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(this.generateDashboardHtml('招聘会数据大屏'));
  }

  private generatePlaceholderPage(title: string, activeItem: string, description: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar(activeItem)}
    <div class="main-wrapper">
      ${this.getTopbar(title)}
      <div class="content">
        <div class="card">
          <div class="card-body" style="padding: 60px; text-align: center;">
            <div style="font-size: 64px; margin-bottom: 20px;">🚧</div>
            <div style="font-size: 20px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">${title}</div>
            <div style="color: var(--text-secondary); margin-bottom: 24px;">${description}</div>
            <div style="color: var(--text-muted); font-size: 13px;">此功能模块正在开发中，敬请期待...</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // ==================== 占位页面完整实现 ====================

  // 岗位审核页面
  private generateJobAuditPage(): string {
    const jobs = [
      { id: 1, title: '前端开发工程师', company: '阿里巴巴集团', salary: '20-35K', location: '杭州', education: '本科', status: 'pending', time: '2024-03-20 10:30' },
      { id: 2, title: '后端开发工程师', company: '腾讯科技', salary: '25-40K', location: '深圳', education: '本科', status: 'pending', time: '2024-03-20 09:15' },
      { id: 3, title: '产品经理', company: '字节跳动', salary: '18-30K', location: '北京', education: '本科', status: 'approved', time: '2024-03-19 16:20' },
      { id: 4, title: 'UI设计师', company: '美团', salary: '15-25K', location: '北京', education: '本科', status: 'pending', time: '2024-03-20 11:45' },
      { id: 5, title: '数据分析师', company: '京东', salary: '18-28K', location: '北京', education: '硕士', status: 'rejected', time: '2024-03-19 14:30' },
    ];

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>岗位审核 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('job-audit')}
    <div class="main-wrapper">
      ${this.getTopbar('岗位审核')}
      <div class="content">
        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">状态：</span>
            <select class="form-select" style="width: 120px;">
              <option value="">全部</option>
              <option value="pending">待审核</option>
              <option value="approved">已通过</option>
              <option value="rejected">已驳回</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">学历要求：</span>
            <select class="form-select" style="width: 100px;">
              <option value="">全部</option>
              <option value="大专">大专</option>
              <option value="本科">本科</option>
              <option value="硕士">硕士</option>
            </select>
          </div>
          <div class="filter-item" style="margin-left: auto;">
            <input type="text" class="form-input" placeholder="搜索岗位名称、企业名称..." style="width: 280px;">
          </div>
          <button class="btn btn-primary btn-sm">搜索</button>
        </div>

        <!-- 统计卡片 -->
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr); margin-bottom: 20px;">
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">待审核</div>
            <div class="stat-value" style="font-size: 24px; color: var(--warning);">12</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">今日已审</div>
            <div class="stat-value" style="font-size: 24px; color: var(--success);">28</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">本周已审</div>
            <div class="stat-value" style="font-size: 24px; color: var(--accent);">156</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">累计岗位</div>
            <div class="stat-value" style="font-size: 24px;">892</div>
          </div>
        </div>

        <!-- 岗位列表 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">待审核岗位</span>
            <div>
              <button class="btn btn-success btn-sm">批量通过</button>
              <button class="btn btn-outline btn-sm" style="margin-left: 8px;">批量驳回</button>
            </div>
          </div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th><input type="checkbox"></th>
                  <th>岗位名称</th>
                  <th>企业名称</th>
                  <th>薪资范围</th>
                  <th>工作地点</th>
                  <th>学历要求</th>
                  <th>提交时间</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${jobs.map(job => `
                  <tr>
                    <td><input type="checkbox"></td>
                    <td><a href="/api/admin-html/job/${job.id}" style="color: var(--accent); font-weight: 500;">${job.title}</a></td>
                    <td>${job.company}</td>
                    <td style="color: var(--success); font-weight: 500;">${job.salary}</td>
                    <td>${job.location}</td>
                    <td>${job.education}</td>
                    <td style="color: var(--text-muted);">${job.time}</td>
                    <td>
                      <span class="badge ${job.status === 'pending' ? 'badge-warning' : job.status === 'approved' ? 'badge-success' : 'badge-danger'}">
                        ${job.status === 'pending' ? '待审核' : job.status === 'approved' ? '已通过' : '已驳回'}
                      </span>
                    </td>
                    <td>
                      <div class="action-btns">
                        ${job.status === 'pending' ? `
                          <button class="btn btn-success btn-sm" onclick="approve(${job.id})">通过</button>
                          <button class="btn btn-outline btn-sm" onclick="reject(${job.id})">驳回</button>
                        ` : `
                          <button class="btn btn-outline btn-sm">查看</button>
                        `}
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination" style="margin-top: 20px;">
          <div class="pagination-item">‹</div>
          <div class="pagination-item active">1</div>
          <div class="pagination-item">2</div>
          <div class="pagination-item">3</div>
          <div class="pagination-item">›</div>
        </div>
      </div>
    </div>
  </div>
  <script>
    function approve(id) {
      if (confirm('确认通过该岗位？')) {
        alert('审核通过');
        location.reload();
      }
    }
    function reject(id) {
      const reason = prompt('请输入驳回原因：');
      if (reason) {
        alert('已驳回');
        location.reload();
      }
    }
  </script>
</body>
</html>`;
  }

  // 展位分配页面
  private generateBoothAssignPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>展位分配 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
  <style>
    .booth-grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: 8px; padding: 20px; }
    .booth { aspect-ratio: 1; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; }
    .booth.empty { background: var(--bg-secondary); border: 2px dashed var(--border); color: var(--text-muted); }
    .booth.occupied { background: linear-gradient(135deg, var(--accent), var(--accent-light)); color: white; }
    .booth.selected { border: 3px solid var(--warning); transform: scale(1.05); }
    .booth:hover { transform: scale(1.05); box-shadow: var(--shadow-md); }
    .legend { display: flex; gap: 20px; margin-bottom: 16px; }
    .legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; }
    .legend-color { width: 16px; height: 16px; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('booth-assign')}
    <div class="main-wrapper">
      ${this.getTopbar('展位分配')}
      <div class="content">
        <!-- 招聘会选择 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">招聘会：</span>
            <select class="form-select" style="width: 200px;">
              <option>2024春季校园招聘会</option>
              <option>金融行业专场招聘会</option>
              <option>互联网专场招聘会</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">展位区域：</span>
            <select class="form-select" style="width: 100px;">
              <option>全部</option>
              <option>A区</option>
              <option>B区</option>
              <option>C区</option>
            </select>
          </div>
          <div style="margin-left: auto; display: flex; gap: 8px;">
            <button class="btn btn-primary btn-sm">自动分配</button>
            <button class="btn btn-outline btn-sm">导出展位图</button>
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr); margin-bottom: 20px;">
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">总展位数</div>
            <div class="stat-value" style="font-size: 24px;">100</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">已分配</div>
            <div class="stat-value" style="font-size: 24px; color: var(--accent);">85</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">空闲展位</div>
            <div class="stat-value" style="font-size: 24px; color: var(--success);">15</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">待确认</div>
            <div class="stat-value" style="font-size: 24px; color: var(--warning);">8</div>
          </div>
        </div>

        <!-- 图例 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="padding: 16px;">
            <div class="legend">
              <div class="legend-item">
                <div class="legend-color" style="background: var(--bg-secondary); border: 2px dashed var(--border);"></div>
                <span>空闲展位</span>
              </div>
              <div class="legend-item">
                <div class="legend-color" style="background: linear-gradient(135deg, var(--accent), var(--accent-light));"></div>
                <span>已分配</span>
              </div>
              <div class="legend-item">
                <div class="legend-color" style="background: var(--warning);"></div>
                <span>待确认</span>
              </div>
              <div class="legend-item">
                <div class="legend-color" style="background: var(--danger);"></div>
                <span>异常展位</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 展位图 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">A区展位图</span>
            <div>
              <button class="btn btn-outline btn-sm">上一个区域</button>
              <button class="btn btn-outline btn-sm" style="margin-left: 8px;">下一个区域</button>
            </div>
          </div>
          <div class="card-body">
            <div class="booth-grid">
              ${Array.from({ length: 30 }, (_, i) => {
                const isOccupied = i < 25;
                const company = isOccupied ? ['阿里巴巴', '腾讯', '字节跳动', '美团', '京东', '华为', '小米', '百度', '网易', '滴滴'][i % 10] : '';
                return `<div class="booth ${isOccupied ? 'occupied' : 'empty'}" title="${isOccupied ? company : '空闲'}">
                  ${isOccupied ? company.slice(0, 2) : `A${i + 1}`}
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- 待分配企业 -->
        <div class="card" style="margin-top: 20px;">
          <div class="card-header">
            <span class="card-title">待分配企业（8家）</span>
            <button class="btn btn-primary btn-sm">一键分配</button>
          </div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>企业名称</th>
                  <th>行业</th>
                  <th>岗位数</th>
                  <th>需求展位</th>
                  <th>报名时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>新浪微博</td>
                  <td>互联网</td>
                  <td>5</td>
                  <td>1</td>
                  <td>2024-03-18</td>
                  <td><button class="btn btn-sm btn-primary">分配</button></td>
                </tr>
                <tr>
                  <td>携程旅行</td>
                  <td>互联网</td>
                  <td>8</td>
                  <td>2</td>
                  <td>2024-03-17</td>
                  <td><button class="btn btn-sm btn-primary">分配</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 学院督导页面
  private generateCollegesPage(): string {
    const colleges = [
      { name: '计算机学院', students: 580, employed: 534, rate: '92.1%', trend: 'up' },
      { name: '软件学院', students: 420, employed: 378, rate: '90.0%', trend: 'up' },
      { name: '经济管理学院', students: 650, employed: 546, rate: '84.0%', trend: 'stable' },
      { name: '机械工程学院', students: 480, employed: 390, rate: '81.3%', trend: 'down' },
      { name: '外国语学院', students: 320, employed: 258, rate: '80.6%', trend: 'up' },
      { name: '电子信息学院', students: 550, employed: 451, rate: '82.0%', trend: 'up' },
    ];

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>学院督导 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('colleges')}
    <div class="main-wrapper">
      ${this.getTopbar('学院督导')}
      <div class="content">
        <!-- 统计概览 -->
        <div class="stats-grid" style="margin-bottom: 20px;">
          <div class="stat-card">
            <div class="stat-title">学院总数</div>
            <div class="stat-value">15</div>
            <div class="stat-change up">全部参与就业工作</div>
          </div>
          <div class="stat-card">
            <div class="stat-title">平均就业率</div>
            <div class="stat-value">82.5%</div>
            <div class="stat-change up">↑ 2.3% 同比提升</div>
          </div>
          <div class="stat-card">
            <div class="stat-title">优秀学院</div>
            <div class="stat-value" style="color: var(--success);">6</div>
            <div class="stat-change">就业率 > 80%</div>
          </div>
          <div class="stat-card">
            <div class="stat-title">需重点关注</div>
            <div class="stat-value" style="color: var(--warning);">2</div>
            <div class="stat-change down">就业率 < 75%</div>
          </div>
        </div>

        <!-- 学院排名 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">学院就业率排名</span>
            <select class="form-select" style="width: 120px;">
              <option>2024届</option>
              <option>2023届</option>
            </select>
          </div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>学院名称</th>
                  <th>毕业生人数</th>
                  <th>已就业人数</th>
                  <th>就业率</th>
                  <th>趋势</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${colleges.map((c, i) => `
                  <tr>
                    <td>
                      <span style="display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; 
                        ${i < 3 ? 'background: linear-gradient(135deg, #FBBF24, #F59E0B); color: white;' : 'background: var(--bg-secondary); color: var(--text-secondary);'}">
                        ${i + 1}
                      </span>
                    </td>
                    <td style="font-weight: 500;">${c.name}</td>
                    <td>${c.students}</td>
                    <td>${c.employed}</td>
                    <td>
                      <span style="color: ${parseFloat(c.rate) >= 85 ? 'var(--success)' : parseFloat(c.rate) >= 75 ? 'var(--accent)' : 'var(--warning)'}; font-weight: 600;">
                        ${c.rate}
                      </span>
                    </td>
                    <td>
                      <span style="color: ${c.trend === 'up' ? 'var(--success)' : c.trend === 'down' ? 'var(--danger)' : 'var(--text-secondary)'};">
                        ${c.trend === 'up' ? '↑ 上升' : c.trend === 'down' ? '↓ 下降' : '→ 持平'}
                      </span>
                    </td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-outline btn-sm">详情</button>
                        <button class="btn btn-primary btn-sm">督导</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- 最近督导记录 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">最近督导记录</span>
            <a href="#" class="btn btn-outline btn-sm">查看全部</a>
          </div>
          <div class="card-body">
            <div class="list-item">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); display: flex; align-items: center; justify-content: center;">${this.getIcons()['mail']}</div>
                <div>
                  <div style="font-weight: 500;">机械工程学院就业推进会</div>
                  <div style="font-size: 12px; color: var(--text-muted);">2024-03-20 · 参会人员：学院领导、辅导员</div>
                </div>
              </div>
              <span class="badge badge-success">已完成</span>
            </div>
            <div class="list-item">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); display: flex; align-items: center; justify-content: center;">${this.getIcons()['phone']}</div>
                <div>
                  <div style="font-weight: 500;">艺术设计学院就业数据核实</div>
                  <div style="font-size: 12px; color: var(--text-muted);">2024-03-19 · 电话沟通</div>
                </div>
              </div>
              <span class="badge badge-info">进行中</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 消息通知页面
  private generateMessagesPage(): string {
    const messages = [
      { id: 1, title: '企业注册申请', content: '阿里巴巴申请入驻平台，待审核资质', type: 'enterprise', time: '今天 11:20', read: false },
      { id: 2, title: '招聘会审批通过', content: '计算机学院春季招聘会申请已批准', type: 'jobfair', time: '昨天 15:00', read: false },
      { id: 3, title: '系统升级通知', content: '系统将于今晚22:00进行升级维护', type: 'system', time: '昨天 10:00', read: true },
      { id: 4, title: '就业数据周报', content: '本周新增就业签约127人，就业率提升1.2%', type: 'report', time: '3天前', read: true },
    ];

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>消息通知 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('messages')}
    <div class="main-wrapper">
      ${this.getTopbar('消息通知')}
      <div class="content">
        <!-- 消息分类 -->
        <div class="tabs" style="margin-bottom: 20px;">
          <div class="tab-item active">全部消息</div>
          <div class="tab-item">企业相关</div>
          <div class="tab-item">招聘会</div>
          <div class="tab-item">系统通知</div>
        </div>

        <!-- 消息操作 -->
        <div class="filter-bar">
          <div style="display: flex; gap: 12px;">
            <button class="btn btn-primary btn-sm">全部已读</button>
            <button class="btn btn-outline btn-sm">删除已读</button>
          </div>
          <div style="margin-left: auto; color: var(--text-muted); font-size: 13px;">
            共 8 条未读消息
          </div>
        </div>

        <!-- 消息列表 -->
        <div class="card">
          <div class="card-body" style="padding: 0;">
            ${messages.map(msg => `
              <div class="list-item" style="padding: 16px 20px; cursor: pointer; ${!msg.read ? 'background: rgba(59,130,246,0.05);' : ''}">
                <div style="display: flex; align-items: flex-start; gap: 12px; flex: 1;">
                  <div style="width: 40px; height: 40px; border-radius: 50%; 
                    background: ${msg.type === 'enterprise' ? 'rgba(16,185,129,0.1)' : msg.type === 'jobfair' ? 'rgba(139,92,246,0.1)' : msg.type === 'system' ? 'rgba(59,130,246,0.1)' : 'rgba(245,158,11,0.1)'};
                    display: flex; align-items: center; justify-content: center; font-size: 18px;">
                    ${msg.type === 'enterprise' ? this.getIcons()['building'] : msg.type === 'jobfair' ? this.getIcons()['calendar'] : msg.type === 'system' ? this.getIcons()['settings'] : this.getIcons()['barChart']}
                  </div>
                  <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                      <span style="font-weight: 500; ${!msg.read ? 'font-weight: 600;' : ''}">${msg.title}</span>
                      ${!msg.read ? '<span style="width: 8px; height: 8px; border-radius: 50%; background: var(--danger);"></span>' : ''}
                    </div>
                    <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">${msg.content}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">${msg.time}</div>
                  </div>
                </div>
                <div class="action-btns">
                  <button class="btn btn-outline btn-sm">查看</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination" style="margin-top: 20px;">
          <div class="pagination-item">‹</div>
          <div class="pagination-item active">1</div>
          <div class="pagination-item">2</div>
          <div class="pagination-item">›</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 系统设置页面
  private generateSettingsPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>系统设置 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('settings')}
    <div class="main-wrapper">
      ${this.getTopbar('系统设置')}
      <div class="content">
        <!-- 设置分类 -->
        <div class="tabs" style="margin-bottom: 20px;">
          <div class="tab-item active">基础设置</div>
          <div class="tab-item">权限管理</div>
          <div class="tab-item">通知配置</div>
          <div class="tab-item">数据字典</div>
        </div>

        <!-- 基础设置 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">学校信息</span>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">学校名称</label>
              <input type="text" class="form-input" value="某某大学">
            </div>
            <div class="form-group">
              <label class="form-label">学校代码</label>
              <input type="text" class="form-input" value="10001">
            </div>
            <div class="form-group">
              <label class="form-label">联系电话</label>
              <input type="text" class="form-input" value="010-12345678">
            </div>
            <div class="form-group">
              <label class="form-label">联系邮箱</label>
              <input type="text" class="form-input" value="job@university.edu.cn">
            </div>
          </div>
        </div>

        <!-- 就业年度设置 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">就业年度设置</span>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">当前就业年度</label>
              <select class="form-select">
                <option selected>2024届（2023.9 - 2024.8）</option>
                <option>2023届（2022.9 - 2023.8）</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">就业率统计截止日期</label>
              <input type="date" class="form-input" value="2024-08-31">
            </div>
          </div>
        </div>

        <!-- 审核设置 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">审核流程设置</span>
          </div>
          <div class="card-body">
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border);">
              <div>
                <div style="font-weight: 500;">企业入驻需审核</div>
                <div style="font-size: 12px; color: var(--text-muted);">开启后企业注册需管理员审核</div>
              </div>
              <label style="position: relative; display: inline-block; width: 48px; height: 28px;">
                <input type="checkbox" checked style="opacity: 0; width: 0; height: 0;">
                <span style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--accent); border-radius: 14px; transition: 0.3s;"></span>
              </label>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border);">
              <div>
                <div style="font-weight: 500;">岗位发布需审核</div>
                <div style="font-size: 12px; color: var(--text-muted);">开启后企业发布岗位需审核</div>
              </div>
              <label style="position: relative; display: inline-block; width: 48px; height: 28px;">
                <input type="checkbox" checked style="opacity: 0; width: 0; height: 0;">
                <span style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--accent); border-radius: 14px; transition: 0.3s;"></span>
              </label>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0;">
              <div>
                <div style="font-weight: 500;">招聘会报名需审核</div>
                <div style="font-size: 12px; color: var(--text-muted);">开启后企业报名招聘会需审核</div>
              </div>
              <label style="position: relative; display: inline-block; width: 48px; height: 28px;">
                <input type="checkbox" style="opacity: 0; width: 0; height: 0;">
                <span style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--border); border-radius: 14px; transition: 0.3s;"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- 保存按钮 -->
        <div style="display: flex; gap: 12px; justify-content: flex-end;">
          <button class="btn btn-outline">重置</button>
          <button class="btn btn-primary">保存设置</button>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 数据大屏
  private generateDashboardHtml(title: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - AI智就脑</title>
  <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
  <style>
    :root {
      --primary: #1E3A5F;
      --accent: #3B82F6;
      --success: #10B981;
      --warning: #F59E0B;
      --danger: #EF4444;
      --text: #FFFFFF;
      --text-muted: rgba(255,255,255,0.6);
      --bg: #0F172A;
      --card: rgba(30,58,95,0.6);
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', sans-serif;
      background: linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0F172A 100%);
      color: var(--text);
      min-height: 100vh;
    }
    .dashboard {
      padding: 20px;
      min-height: 100vh;
    }
    .header {
      text-align: center;
      padding: 20px 0;
      border-bottom: 1px solid rgba(59,130,246,0.3);
      margin-bottom: 20px;
    }
    .header h1 {
      font-size: 32px;
      background: linear-gradient(90deg, #60A5FA, #A78BFA);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 8px;
    }
    .header .subtitle {
      color: var(--text-muted);
      font-size: 14px;
    }
    .stats-row {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
      margin-bottom: 20px;
    }
    .stat-card {
      background: var(--card);
      border-radius: 12px;
      padding: 20px;
      border: 1px solid rgba(59,130,246,0.2);
    }
    .stat-card .label {
      font-size: 14px;
      color: var(--text-muted);
      margin-bottom: 8px;
    }
    .stat-card .value {
      font-size: 36px;
      font-weight: 700;
    }
    .stat-card .change {
      font-size: 12px;
      margin-top: 8px;
    }
    .stat-card .change.up { color: var(--success); }
    .stat-card .change.down { color: var(--danger); }
    .charts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      margin-bottom: 20px;
    }
    .chart-card {
      background: var(--card);
      border-radius: 12px;
      border: 1px solid rgba(59,130,246,0.2);
      padding: 16px;
    }
    .chart-card .title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 12px;
    }
    .chart-container {
      height: 250px;
    }
    .bottom-row {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 16px;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <div class="header">
      <h1>${title}</h1>
      <div class="subtitle">实时数据更新 · 2024年3月15日</div>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="label">毕业生总数</div>
        <div class="value" style="color: #60A5FA;">3,256</div>
        <div class="change up">↑ 3.5% 同比增长</div>
      </div>
      <div class="stat-card">
        <div class="label">已就业人数</div>
        <div class="value" style="color: #34D399;">2,587</div>
        <div class="change up">↑ 5.2% 同比增长</div>
      </div>
      <div class="stat-card">
        <div class="label">就业率</div>
        <div class="value" style="color: #A78BFA;">79.5%</div>
        <div class="change up">↑ 3.5个百分点</div>
      </div>
      <div class="stat-card">
        <div class="label">入驻企业</div>
        <div class="value" style="color: #FBBF24;">156</div>
        <div class="change up">↑ 12 本月新增</div>
      </div>
      <div class="stat-card">
        <div class="label">招聘岗位</div>
        <div class="value" style="color: #F472B6;">892</div>
        <div class="change up">↑ 86 本周新增</div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card">
        <div class="title">就业率趋势</div>
        <div id="trendChart" class="chart-container"></div>
      </div>
      <div class="chart-card">
        <div class="title">学院就业率对比</div>
        <div id="collegeChart" class="chart-container"></div>
      </div>
      <div class="chart-card">
        <div class="title">行业分布</div>
        <div id="industryChart" class="chart-container"></div>
      </div>
    </div>

    <div class="bottom-row">
      <div class="chart-card">
        <div class="title">薪资分布</div>
        <div id="salaryChart" style="height: 200px;"></div>
      </div>
      <div class="chart-card">
        <div class="title">实时动态</div>
        <div style="height: 200px; overflow-y: auto;">
          <div style="padding: 8px 0; border-bottom: 1px solid rgba(59,130,246,0.2); font-size: 13px;">
            <span style="color: #34D399;">✓</span> 张三 签约阿里巴巴 · 前端工程师 · 25K
          </div>
          <div style="padding: 8px 0; border-bottom: 1px solid rgba(59,130,246,0.2); font-size: 13px;">
            <span style="color: #34D399;">✓</span> 李四 签约腾讯科技 · 后端开发 · 28K
          </div>
          <div style="padding: 8px 0; border-bottom: 1px solid rgba(59,130,246,0.2); font-size: 13px;">
            <span style="color: #FBBF24;">${this.getIcons()['building']}</span> 华为技术有限公司 申请入驻
          </div>
          <div style="padding: 8px 0; border-bottom: 1px solid rgba(59,130,246,0.2); font-size: 13px;">
            <span style="color: #60A5FA;">${this.getIcons()['calendar']}</span> 金融行业专场招聘会 审批通过
          </div>
          <div style="padding: 8px 0; font-size: 13px;">
            <span style="color: #34D399;">✓</span> 王五 签约字节跳动 · 产品经理 · 22K
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    // 趋势图
    echarts.init(document.getElementById('trendChart')).setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '8%', containLabel: true },
      xAxis: { type: 'category', data: ['9月', '10月', '11月', '12月', '1月', '2月', '3月'], axisLine: { lineStyle: { color: 'rgba(255,255,255,0.3)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)' } },
      yAxis: { type: 'value', max: 100, axisLine: { show: false }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)', formatter: '{value}%' } },
      series: [{ type: 'line', smooth: true, data: [15.2, 32.5, 48.3, 58.6, 65.8, 72.1, 80.2], lineStyle: { color: '#60A5FA', width: 3 }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(96,165,250,0.3)' }, { offset: 1, color: 'rgba(96,165,250,0)' }] } }, itemStyle: { color: '#60A5FA' } }]
    });

    // 学院对比图
    echarts.init(document.getElementById('collegeChart')).setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '8%', containLabel: true },
      xAxis: { type: 'category', data: ['计算机', '软件', '经济', '机械', '外语', '电子'], axisLine: { lineStyle: { color: 'rgba(255,255,255,0.3)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)', rotate: 30 } },
      yAxis: { type: 'value', max: 100, axisLine: { show: false }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)' } },
      series: [{ type: 'bar', data: [92.1, 89.8, 84.0, 81.3, 80.8, 80.6], itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#A78BFA' }, { offset: 1, color: '#60A5FA' }] } } }]
    });

    // 行业分布图
    echarts.init(document.getElementById('industryChart')).setOption({
      tooltip: { trigger: 'item' },
      series: [{ type: 'pie', radius: ['40%', '70%'], data: [{ value: 586, name: '互联网/IT' }, { value: 412, name: '制造业' }, { value: 358, name: '金融' }, { value: 289, name: '教育' }, { value: 727, name: '其他' }], itemStyle: { color: ['#60A5FA', '#34D399', '#FBBF24', '#F472B6', '#A78BFA'] }, label: { color: 'rgba(255,255,255,0.8)' } }]
    });

    // 薪资分布图
    echarts.init(document.getElementById('salaryChart')).setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '8%', containLabel: true },
      xAxis: { type: 'category', data: ['<5K', '5-8K', '8-12K', '12-15K', '15-20K', '>20K'], axisLine: { lineStyle: { color: 'rgba(255,255,255,0.3)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)' } },
      yAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)' } },
      series: [{ type: 'bar', data: [156, 623, 845, 495, 312, 161], itemStyle: { color: '#34D399' } }]
    });

    window.addEventListener('resize', () => { echarts.instances.forEach(c => c.resize()); });
  </script>
</body>
</html>`;
  }

  // ==================== 详情页面生成方法 ====================

  // 企业详情页面
  private generateEnterpriseDetailPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>企业详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('enterprises')}
    <div class="main-wrapper">
      ${this.getTopbar('企业详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/enterprises" class="btn btn-outline btn-sm">← 返回列表</a>
        </div>

        <!-- 企业基本信息 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
              <div style="width: 80px; height: 80px; border-radius: 16px; background: linear-gradient(135deg, var(--accent), var(--purple)); display: flex; align-items: center; justify-content: center; color: white; font-size: 32px; font-weight: bold;">阿</div>
              <div style="flex: 1;">
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                  <h2 style="font-size: 24px; font-weight: 600;">阿里巴巴集团</h2>
                  <span class="badge badge-success">已认证</span>
                </div>
                <div style="color: var(--text-secondary);">互联网/电子商务 · 民营企业 · 10000人以上</div>
              </div>
              <div class="action-btns">
                <button class="btn btn-outline">编辑</button>
                <button class="btn btn-danger">停用</button>
              </div>
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
          <!-- 左侧信息 -->
          <div>
            <!-- 联系信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">联系信息</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div><div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">联系人</div><div style="font-weight: 500;">张经理</div></div>
                  <div><div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">联系电话</div><div style="font-weight: 500;">13800138000</div></div>
                  <div><div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">邮箱</div><div style="font-weight: 500;">hr@alibaba.com</div></div>
                  <div><div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">网址</div><div style="font-weight: 500; color: var(--accent);">www.alibaba.com</div></div>
                </div>
                <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border);">
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">公司地址</div>
                  <div style="font-weight: 500;">浙江省杭州市余杭区文一西路969号</div>
                </div>
              </div>
            </div>

            <!-- 资质证照 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">资质证照</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
                  <div style="aspect-ratio: 4/3; background: var(--bg-secondary); border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                    <div style="text-align: center;">
                      <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['fileText']}</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">营业执照</div>
                    </div>
                  </div>
                  <div style="aspect-ratio: 4/3; background: var(--bg-secondary); border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                    <div style="text-align: center;">
                      <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['fileText']}</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">组织机构代码证</div>
                    </div>
                  </div>
                  <div style="aspect-ratio: 4/3; background: var(--bg-secondary); border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                    <div style="text-align: center;">
                      <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['fileText']}</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">其他资质</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 招聘统计 -->
            <div class="card">
              <div class="card-header"><span class="card-title">招聘统计</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px;">
                  <div style="text-align: center; padding: 16px; background: rgba(59,130,246,0.1); border-radius: 12px;">
                    <div style="font-size: 28px; font-weight: 700; color: var(--accent);">15</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">发布岗位</div>
                  </div>
                  <div style="text-align: center; padding: 16px; background: rgba(16,185,129,0.1); border-radius: 12px;">
                    <div style="font-size: 28px; font-weight: 700; color: var(--success);">328</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">收到简历</div>
                  </div>
                  <div style="text-align: center; padding: 16px; background: rgba(245,158,11,0.1); border-radius: 12px;">
                    <div style="font-size: 28px; font-weight: 700; color: var(--warning);">86</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">面试邀请</div>
                  </div>
                  <div style="text-align: center; padding: 16px; background: rgba(139,92,246,0.1); border-radius: 12px;">
                    <div style="font-size: 28px; font-weight: 700; color: var(--purple);">24</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">已录用</div>
                  </div>
                </div>
                <div class="table-container">
                  <table class="table">
                    <thead>
                      <tr><th>岗位名称</th><th>薪资</th><th>收到简历</th><th>状态</th></tr>
                    </thead>
                    <tbody>
                      <tr><td>前端开发工程师</td><td>20-35K</td><td>68</td><td><span class="badge badge-success">招聘中</span></td></tr>
                      <tr><td>后端开发工程师</td><td>25-40K</td><td>52</td><td><span class="badge badge-success">招聘中</span></td></tr>
                      <tr><td>产品经理</td><td>18-30K</td><td>35</td><td><span class="badge badge-success">招聘中</span></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧信息 -->
          <div>
            <!-- 审核信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">审核信息</span></div>
              <div class="card-body">
                <div style="margin-bottom: 16px;">
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">审核状态</div>
                  <span class="badge badge-success">已通过</span>
                </div>
                <div style="margin-bottom: 16px;">
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">入驻时间</div>
                  <div style="font-weight: 500;">2024-01-15 10:30</div>
                </div>
                <div style="margin-bottom: 16px;">
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">审核人</div>
                  <div style="font-weight: 500;">张老师</div>
                </div>
                <div>
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">统一社会信用代码</div>
                  <div style="font-weight: 500; font-size: 12px;">91330100XXXXXXXXXX</div>
                </div>
              </div>
            </div>

            <!-- 企业简介 -->
            <div class="card">
              <div class="card-header"><span class="card-title">企业简介</span></div>
              <div class="card-body">
                <div style="font-size: 14px; line-height: 1.8; color: var(--text-secondary);">
                  阿里巴巴集团的使命是让天下没有难做的生意。我们旨在助力企业，帮助其变革营销、销售和经营的方式，提升其效率。我们为商家、品牌及其他企业提供基本的科技基础设施以及营销平台，让其可借助新技术的力量与用户和客户进行互动，以更高效的方式进行运营。
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 招聘会详情页面
  private generateJobfairDetailPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>招聘会详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('jobfairs')}
    <div class="main-wrapper">
      ${this.getTopbar('招聘会详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/jobfairs" class="btn btn-outline btn-sm">← 返回列表</a>
          <a href="/api/admin-html/jobfair-workspace" class="btn btn-primary btn-sm" style="margin-left: 8px;">进入工作台</a>
        </div>

        <!-- 招聘会基本信息 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="padding: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
              <div>
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                  <h2 style="font-size: 24px; font-weight: 600;">2024春季校园招聘会</h2>
                  <span class="badge badge-info">报名中</span>
                </div>
                <div style="color: var(--text-secondary);">综合招聘会 · 主办方：招就处</div>
              </div>
              <div class="action-btns">
                <button class="btn btn-outline">编辑</button>
                <button class="btn btn-success">发布</button>
              </div>
            </div>
            <div style="display: flex; gap: 32px; padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 20px;">${this.getIcons()['calendar']}</span>
                <div>
                  <div style="font-size: 12px; color: var(--text-muted);">举办时间</div>
                  <div style="font-weight: 500;">2024-03-20 09:00-17:00</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 20px;">${this.getIcons()['mapPin']}</span>
                <div>
                  <div style="font-size: 12px; color: var(--text-muted);">举办地点</div>
                  <div style="font-weight: 500;">体育馆主馆</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 20px;">${this.getIcons()['building']}</span>
                <div>
                  <div style="font-size: 12px; color: var(--text-muted);">展位数</div>
                  <div style="font-weight: 500;">100个</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 统计数据 -->
        <div class="stats-grid" style="margin-bottom: 20px;">
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">报名企业</div>
              <div class="stat-icon blue">${this.getIcons()['building']}</div>
            </div>
            <div class="stat-value">98</div>
            <div class="stat-change up">已审核 85 家</div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">提供岗位</div>
              <div class="stat-icon green">${this.getIcons()['briefcase']}</div>
            </div>
            <div class="stat-value">456</div>
            <div class="stat-change">平均每家企业 4.7 个</div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">意向学生</div>
              <div class="stat-icon orange">${this.getIcons()['users']}</div>
            </div>
            <div class="stat-value">2,156</div>
            <div class="stat-change up">↑ 15% 较昨日</div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">展位分配</div>
              <div class="stat-icon purple">${this.getIcons()['map']}</div>
            </div>
            <div class="stat-value">85%</div>
            <div class="stat-change">85/100 已分配</div>
          </div>
        </div>

        <!-- 参会企业列表 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">参会企业（98家）</span>
            <div>
              <button class="btn btn-outline btn-sm">导出名单</button>
              <button class="btn btn-primary btn-sm" style="margin-left: 8px;">审核报名</button>
            </div>
          </div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>企业名称</th><th>行业</th><th>岗位数</th><th>展位</th><th>状态</th><th>操作</th></tr>
              </thead>
              <tbody>
                <tr><td>阿里巴巴集团</td><td>互联网</td><td>15</td><td>A01</td><td><span class="badge badge-success">已确认</span></td><td><button class="btn btn-outline btn-sm">详情</button></td></tr>
                <tr><td>腾讯科技</td><td>互联网</td><td>12</td><td>A02</td><td><span class="badge badge-success">已确认</span></td><td><button class="btn btn-outline btn-sm">详情</button></td></tr>
                <tr><td>字节跳动</td><td>互联网</td><td>18</td><td>A03</td><td><span class="badge badge-warning">待确认</span></td><td><button class="btn btn-outline btn-sm">详情</button></td></tr>
                <tr><td>华为技术有限公司</td><td>通信</td><td>20</td><td>B01-B02</td><td><span class="badge badge-success">已确认</span></td><td><button class="btn btn-outline btn-sm">详情</button></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 招聘会创建页面
  private generateJobfairCreatePage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>创建招聘会 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('jobfairs')}
    <div class="main-wrapper">
      ${this.getTopbar('创建招聘会')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/jobfairs" class="btn btn-outline btn-sm">← 返回列表</a>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
          <!-- 左侧表单 -->
          <div>
            <!-- 基本信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">基本信息</span></div>
              <div class="card-body">
                <div class="form-group">
                  <label class="form-label">招聘会名称 *</label>
                  <input type="text" class="form-input" placeholder="如：2024春季校园招聘会">
                </div>
                <div class="form-group">
                  <label class="form-label">招聘会类型 *</label>
                  <select class="form-select">
                    <option value="comprehensive">综合招聘会</option>
                    <option value="industry">行业专场招聘会</option>
                    <option value="college">学院专场招聘会</option>
                    <option value="online">线上招聘会</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">主办方 *</label>
                  <input type="text" class="form-input" value="招就处">
                </div>
                <div class="form-group">
                  <label class="form-label">招聘会简介</label>
                  <textarea class="form-input" style="min-height: 100px;" placeholder="请输入招聘会简介..."></textarea>
                </div>
              </div>
            </div>

            <!-- 时间地点 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">时间地点</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div class="form-group">
                    <label class="form-label">开始日期 *</label>
                    <input type="date" class="form-input">
                  </div>
                  <div class="form-group">
                    <label class="form-label">结束日期 *</label>
                    <input type="date" class="form-input">
                  </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div class="form-group">
                    <label class="form-label">开始时间</label>
                    <input type="time" class="form-input" value="09:00">
                  </div>
                  <div class="form-group">
                    <label class="form-label">结束时间</label>
                    <input type="time" class="form-input" value="17:00">
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">举办地点 *</label>
                  <select class="form-select">
                    <option>学生活动中心一楼</option>
                    <option>学生活动中心二楼</option>
                    <option>体育馆</option>
                    <option>图书馆广场</option>
                    <option>线上平台</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 规模设置 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">规模设置</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;">
                  <div class="form-group">
                    <label class="form-label">最大展位数</label>
                    <input type="number" class="form-input" value="100">
                  </div>
                  <div class="form-group">
                    <label class="form-label">预计企业数</label>
                    <input type="number" class="form-input" value="80">
                  </div>
                  <div class="form-group">
                    <label class="form-label">预计学生数</label>
                    <input type="number" class="form-input" value="2000">
                  </div>
                </div>
              </div>
            </div>

            <!-- 联系人信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">联系人信息</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div class="form-group">
                    <label class="form-label">联系人姓名 *</label>
                    <input type="text" class="form-input" placeholder="请输入联系人姓名">
                  </div>
                  <div class="form-group">
                    <label class="form-label">联系电话 *</label>
                    <input type="tel" class="form-input" placeholder="请输入联系电话">
                  </div>
                </div>
              </div>
            </div>

            <!-- 提交按钮 -->
            <div style="display: flex; gap: 12px;">
              <button class="btn btn-outline" style="flex: 1;">保存草稿</button>
              <button class="btn btn-primary" style="flex: 1;">发布招聘会</button>
            </div>
          </div>

          <!-- 右侧提示 -->
          <div>
            <div class="card" style="background: linear-gradient(135deg, var(--primary), var(--accent)); color: white;">
              <div class="card-body" style="padding: 24px;">
                <div style="font-size: 48px; margin-bottom: 16px;">${this.getIcons()['list']}</div>
                <h3 style="font-size: 18px; margin-bottom: 12px;">创建招聘会流程</h3>
                <ol style="font-size: 14px; line-height: 2; padding-left: 20px;">
                  <li>填写基本信息</li>
                  <li>设置时间地点</li>
                  <li>配置规模参数</li>
                  <li>发布并开放报名</li>
                  <li>审核企业报名</li>
                  <li>分配展位</li>
                  <li>现场管理</li>
                </ol>
              </div>
            </div>

            <div class="card" style="margin-top: 20px;">
              <div class="card-header"><span class="card-title">温馨提示</span></div>
              <div class="card-body">
                <ul style="font-size: 13px; color: var(--text-secondary); line-height: 1.8; padding-left: 20px;">
                  <li>发布后企业可自主报名</li>
                  <li>可设置企业报名审核</li>
                  <li>支持展位自动分配</li>
                  <li>可随时编辑修改信息</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 学生详情页面
  private generateStudentDetailPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>学生详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('students')}
    <div class="main-wrapper">
      ${this.getTopbar('学生详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/students" class="btn btn-outline btn-sm">← 返回列表</a>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
          <!-- 左侧信息 -->
          <div>
            <!-- 基本信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-body" style="padding: 24px;">
                <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 24px;">
                  <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--purple)); display: flex; align-items: center; justify-content: center; color: white; font-size: 32px; font-weight: bold;">张</div>
                  <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                      <h2 style="font-size: 24px; font-weight: 600;">张三</h2>
                      <span style="padding: 4px 12px; background: rgba(16,185,129,0.1); color: var(--success); border-radius: 20px; font-size: 12px;">已就业</span>
                    </div>
                    <div style="color: var(--text-secondary);">2020001 · 男 · 2024届</div>
                  </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;">
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">学院</div>
                    <div style="font-weight: 500;">计算机学院</div>
                  </div>
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">专业</div>
                    <div style="font-weight: 500;">计算机科学与技术</div>
                  </div>
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">班级</div>
                    <div style="font-weight: 500;">计科2001</div>
                  </div>
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">出生日期</div>
                    <div style="font-weight: 500;">2001-05-15</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 就业信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">就业信息</span></div>
              <div class="card-body">
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
                  <div style="padding: 16px; background: rgba(16,185,129,0.1); border-radius: 12px;">
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 8px;">就业单位</div>
                    <div style="font-size: 18px; font-weight: 600; color: var(--success);">阿里巴巴集团</div>
                  </div>
                  <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 8px;">岗位</div>
                    <div style="font-size: 18px; font-weight: 600;">前端工程师</div>
                  </div>
                  <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 8px;">薪资</div>
                    <div style="font-size: 18px; font-weight: 600; color: var(--success);">25K</div>
                  </div>
                  <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 8px;">工作城市</div>
                    <div style="font-size: 18px; font-weight: 600;">杭州</div>
                  </div>
                </div>
                <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border); display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">行业</div>
                    <div style="font-weight: 500;">互联网/电子商务</div>
                  </div>
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">入职时间</div>
                    <div style="font-weight: 500;">2024-03-15</div>
                  </div>
                  <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">三方协议</div>
                    <span class="badge badge-success">已签署</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 投递记录 -->
            <div class="card">
              <div class="card-header"><span class="card-title">投递记录</span></div>
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr><th>岗位名称</th><th>企业名称</th><th>投递时间</th><th>状态</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>前端开发工程师</td><td>阿里巴巴集团</td><td>2024-02-15</td><td><span class="badge badge-success">已录用</span></td></tr>
                    <tr><td>前端开发工程师</td><td>腾讯科技</td><td>2024-02-10</td><td><span class="badge badge-info">面试中</span></td></tr>
                    <tr><td>前端开发工程师</td><td>字节跳动</td><td>2024-02-08</td><td><span class="badge badge-secondary">已拒绝</span></td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 右侧信息 -->
          <div>
            <!-- 联系方式 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">联系方式</span></div>
              <div class="card-body">
                <div style="margin-bottom: 16px;">
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">手机号</div>
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <span style="font-weight: 500;">13800138001</span>
                    <button class="btn btn-outline btn-sm">拨打</button>
                  </div>
                </div>
                <div style="margin-bottom: 16px;">
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">邮箱</div>
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <span style="font-weight: 500;">zhangsan@edu.cn</span>
                    <button class="btn btn-outline btn-sm">复制</button>
                  </div>
                </div>
                <div>
                  <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">家庭住址</div>
                  <div style="font-weight: 500;">上海市浦东新区XXX路XXX号</div>
                </div>
              </div>
            </div>

            <!-- 备注记录 -->
            <div class="card">
              <div class="card-header"><span class="card-title">备注记录</span></div>
              <div class="card-body">
                <div style="display: flex; flex-direction: column; gap: 12px;">
                  <div style="padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                    <div style="font-size: 13px; margin-bottom: 4px;">2024-03-15：完成入职手续</div>
                    <div style="font-size: 11px; color: var(--text-muted);">操作人：张老师</div>
                  </div>
                  <div style="padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                    <div style="font-size: 13px; margin-bottom: 4px;">2024-03-10：签署三方协议</div>
                    <div style="font-size: 11px; color: var(--text-muted);">操作人：李老师</div>
                  </div>
                  <div style="padding: 12px; background: var(--bg-secondary); border-radius: 8px;">
                    <div style="font-size: 13px; margin-bottom: 4px;">2024-02-20：收到offer</div>
                    <div style="font-size: 11px; color: var(--text-muted);">操作人：系统</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // 消息详情页面
  private generateMessageDetailPage(id: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>消息详情 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('messages')}
    <div class="main-wrapper">
      ${this.getTopbar('消息详情')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/messages" class="btn btn-outline btn-sm">← 返回列表</a>
        </div>

        <div class="card">
          <div class="card-body" style="padding: 32px;">
            <div style="margin-bottom: 24px;">
              <h2 style="font-size: 20px; font-weight: 600; margin-bottom: 12px;">企业注册申请</h2>
              <div style="display: flex; gap: 16px; color: var(--text-muted); font-size: 13px;">
                <span>${this.getIcons()['building']} 企业相关</span>
                <span>🕐 今天 11:20</span>
              </div>
            </div>
            <div style="padding: 24px; background: var(--bg-secondary); border-radius: 12px; font-size: 14px; line-height: 1.8; margin-bottom: 24px;">
              阿里巴巴申请入驻平台，待审核资质。<br><br>
              企业名称：阿里巴巴集团<br>
              统一社会信用代码：91330100XXXXXXXXXX<br>
              联系人：张经理<br>
              联系电话：13800138000<br>
              邮箱：hr@alibaba.com
            </div>
            <div style="display: flex; gap: 12px;">
              <button class="btn btn-outline">标记已读</button>
              <button class="btn btn-primary">前往审核</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // ==================== 报表页面生成方法 ====================

  private generateReportPage(type: string, title: string): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
  <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('reports')}
    <div class="main-wrapper">
      ${this.getTopbar(title)}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/reports" class="btn btn-outline btn-sm">← 返回报表列表</a>
        </div>

        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">统计年度：</span>
            <select class="form-select" style="width: 120px;">
              <option selected>2024届</option>
              <option>2023届</option>
              <option>2022届</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">学院：</span>
            <select class="form-select" style="width: 140px;">
              <option selected>全部学院</option>
              <option>计算机学院</option>
              <option>软件学院</option>
            </select>
          </div>
          <div style="margin-left: auto; display: flex; gap: 8px;">
            <button class="btn btn-outline btn-sm">导出Excel</button>
            <button class="btn btn-outline btn-sm">导出PDF</button>
            <button class="btn btn-primary btn-sm">生成报告</button>
          </div>
        </div>

        <!-- 核心指标 -->
        <div class="stats-grid" style="margin-bottom: 20px;">
          <div class="stat-card">
            <div class="stat-title">毕业生总数</div>
            <div class="stat-value">3,256</div>
          </div>
          <div class="stat-card">
            <div class="stat-title">已就业人数</div>
            <div class="stat-value" style="color: var(--success);">2,587</div>
          </div>
          <div class="stat-card">
            <div class="stat-title">就业率</div>
            <div class="stat-value" style="color: var(--accent);">79.5%</div>
          </div>
          <div class="stat-card">
            <div class="stat-title">平均薪资</div>
            <div class="stat-value">12.5K</div>
          </div>
        </div>

        <!-- 图表区域 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
          <div class="card">
            <div class="card-header"><span class="card-title">就业趋势</span></div>
            <div class="card-body">
              <div id="trendChart" style="height: 300px;"></div>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">去向分布</span></div>
            <div class="card-body">
              <div id="destinationChart" style="height: 300px;"></div>
            </div>
          </div>
        </div>

        <!-- 数据表格 -->
        <div class="card">
          <div class="card-header"><span class="card-title">详细数据</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>学院</th><th>毕业生数</th><th>已就业</th><th>就业率</th><th>平均薪资</th><th>同比变化</th></tr>
              </thead>
              <tbody>
                <tr><td>计算机学院</td><td>580</td><td>534</td><td style="color: var(--success); font-weight: 600;">92.1%</td><td>15.2K</td><td style="color: var(--success);">↑ 2.3%</td></tr>
                <tr><td>软件学院</td><td>420</td><td>378</td><td style="color: var(--success); font-weight: 600;">90.0%</td><td>14.8K</td><td style="color: var(--success);">↑ 1.5%</td></tr>
                <tr><td>经济管理学院</td><td>650</td><td>546</td><td style="color: var(--accent); font-weight: 600;">84.0%</td><td>11.5K</td><td style="color: var(--success);">↑ 0.8%</td></tr>
                <tr><td>机械工程学院</td><td>480</td><td>390</td><td style="color: var(--warning); font-weight: 600;">81.3%</td><td>10.2K</td><td style="color: var(--danger);">↓ 1.2%</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
  <script>
    echarts.init(document.getElementById('trendChart')).setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '8%', containLabel: true },
      xAxis: { type: 'category', data: ['9月', '10月', '11月', '12月', '1月', '2月', '3月'] },
      yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      series: [{ type: 'line', smooth: true, data: [15.2, 32.5, 48.3, 58.6, 65.8, 72.1, 79.5], lineStyle: { color: '#3B82F6', width: 3 }, areaStyle: { color: 'rgba(59,130,246,0.1)' }, itemStyle: { color: '#3B82F6' } }]
    });
    echarts.init(document.getElementById('destinationChart')).setOption({
      tooltip: { trigger: 'item' },
      series: [{ type: 'pie', radius: ['40%', '70%'], data: [{ value: 586, name: '签就业协议' }, { value: 412, name: '升学深造' }, { value: 156, name: '自主创业' }, { value: 289, name: '灵活就业' }, { value: 358, name: '待就业' }], itemStyle: { color: ['#10B981', '#3B82F6', '#F59E0B', '#06B6D4', '#EF4444'] } }]
    });
  </script>
</body>
</html>`;
  }

  // ==================== 系统管理页面生成方法 ====================

  private generateLogsPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>系统日志 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('logs')}
    <div class="main-wrapper">
      ${this.getTopbar('系统日志')}
      <div class="content">
        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">日志类型：</span>
            <select class="form-select" style="width: 120px;">
              <option selected>全部</option>
              <option>操作日志</option>
              <option>登录日志</option>
              <option>错误日志</option>
            </select>
          </div>
          <div class="filter-item">
            <span class="filter-label">时间范围：</span>
            <select class="form-select" style="width: 120px;">
              <option selected>最近7天</option>
              <option>最近30天</option>
              <option>最近90天</option>
            </select>
          </div>
          <div style="margin-left: auto;">
            <button class="btn btn-outline btn-sm">导出日志</button>
          </div>
        </div>

        <!-- 统计卡片 -->
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr); margin-bottom: 20px;">
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">全部日志</div>
            <div class="stat-value" style="font-size: 24px;">1,256</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">操作日志</div>
            <div class="stat-value" style="font-size: 24px; color: var(--accent);">892</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">登录日志</div>
            <div class="stat-value" style="font-size: 24px; color: var(--success);">312</div>
          </div>
          <div class="stat-card" style="padding: 16px;">
            <div class="stat-title">错误日志</div>
            <div class="stat-value" style="font-size: 24px; color: var(--danger);">52</div>
          </div>
        </div>

        <!-- 日志列表 -->
        <div class="card">
          <div class="card-header"><span class="card-title">日志记录</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>时间</th><th>类型</th><th>操作人</th><th>操作内容</th><th>IP地址</th><th>状态</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-20 15:30:00</td>
                  <td><span class="badge badge-primary">操作</span></td>
                  <td>管理员</td>
                  <td>审核通过企业"科技有限公司"的认证申请</td>
                  <td>192.168.1.100</td>
                  <td><span class="badge badge-success">成功</span></td>
                </tr>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-20 15:25:00</td>
                  <td><span class="badge badge-success">登录</span></td>
                  <td>张三</td>
                  <td>用户登录成功</td>
                  <td>192.168.1.101</td>
                  <td><span class="badge badge-success">成功</span></td>
                </tr>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-20 15:20:00</td>
                  <td><span class="badge badge-danger">错误</span></td>
                  <td>系统</td>
                  <td>简历导出接口超时，错误码：504</td>
                  <td>127.0.0.1</td>
                  <td><span class="badge badge-danger">失败</span></td>
                </tr>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-20 15:15:00</td>
                  <td><span class="badge badge-warning">警告</span></td>
                  <td>管理员</td>
                  <td>批量删除了5条重复学生数据</td>
                  <td>192.168.1.100</td>
                  <td><span class="badge badge-success">成功</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateBackupPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>数据备份 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('backup')}
    <div class="main-wrapper">
      ${this.getTopbar('数据备份')}
      <div class="content">
        <!-- 备份操作 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">手动备份</span></div>
          <div class="card-body" style="display: flex; align-items: center; gap: 16px;">
            <div style="flex: 1;">
              <div style="font-weight: 500; margin-bottom: 4px;">创建数据备份</div>
              <div style="font-size: 13px; color: var(--text-muted);">备份所有系统数据，包括学生信息、企业信息、招聘会数据等</div>
            </div>
            <button class="btn btn-primary">立即备份</button>
          </div>
        </div>

        <!-- 自动备份设置 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">自动备份设置</span></div>
          <div class="card-body">
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--border);">
              <div>
                <div style="font-weight: 500;">开启自动备份</div>
                <div style="font-size: 12px; color: var(--text-muted);">每天凌晨2点自动备份数据</div>
              </div>
              <div style="width: 48px; height: 28px; background: var(--accent); border-radius: 14px; position: relative; cursor: pointer;">
                <div style="width: 24px; height: 24px; background: white; border-radius: 50%; position: absolute; right: 2px; top: 2px;"></div>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 0;">
              <div>
                <div style="font-weight: 500;">保留备份数量</div>
                <div style="font-size: 12px; color: var(--text-muted);">超过数量自动删除最旧的备份</div>
              </div>
              <select class="form-select" style="width: 100px;">
                <option>7个</option>
                <option selected>14个</option>
                <option>30个</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 备份记录 -->
        <div class="card">
          <div class="card-header"><span class="card-title">备份记录</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>备份时间</th><th>备份大小</th><th>备份类型</th><th>状态</th><th>操作</th></tr>
              </thead>
              <tbody>
                <tr><td>2024-03-20 02:00:00</td><td>256 MB</td><td>自动备份</td><td><span class="badge badge-success">成功</span></td><td><button class="btn btn-outline btn-sm">恢复</button> <button class="btn btn-outline btn-sm">下载</button></td></tr>
                <tr><td>2024-03-19 02:00:00</td><td>254 MB</td><td>自动备份</td><td><span class="badge badge-success">成功</span></td><td><button class="btn btn-outline btn-sm">恢复</button> <button class="btn btn-outline btn-sm">下载</button></td></tr>
                <tr><td>2024-03-18 15:30:00</td><td>258 MB</td><td>手动备份</td><td><span class="badge badge-success">成功</span></td><td><button class="btn btn-outline btn-sm">恢复</button> <button class="btn btn-outline btn-sm">下载</button></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateProfilePage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>个人中心 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('profile')}
    <div class="main-wrapper">
      ${this.getTopbar('个人中心')}
      <div class="content">
        <div style="display: grid; grid-template-columns: 300px 1fr; gap: 20px;">
          <!-- 个人信息卡片 -->
          <div class="card">
            <div class="card-body" style="text-align: center; padding: 32px;">
              <div style="width: 100px; height: 100px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--purple)); display: flex; align-items: center; justify-content: center; color: white; font-size: 40px; font-weight: bold; margin: 0 auto 16px;">A</div>
              <h2 style="font-size: 20px; margin-bottom: 8px;">Admin</h2>
              <div style="color: var(--text-muted); margin-bottom: 16px;">招就处管理员</div>
              <span class="badge badge-success">在线</span>
              <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border); text-align: left;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                  <span style="color: var(--text-muted);">登录账号</span>
                  <span style="font-weight: 500;">admin</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                  <span style="color: var(--text-muted);">所属部门</span>
                  <span style="font-weight: 500;">招生就业处</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-muted);">上次登录</span>
                  <span style="font-weight: 500;">今天 09:30</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧设置 -->
          <div>
            <!-- 基本信息 -->
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header"><span class="card-title">基本信息</span></div>
              <div class="card-body">
                <div class="form-group">
                  <label class="form-label">姓名</label>
                  <input type="text" class="form-input" value="Admin">
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div class="form-group">
                    <label class="form-label">手机号</label>
                    <input type="text" class="form-input" value="13800138000">
                  </div>
                  <div class="form-group">
                    <label class="form-label">邮箱</label>
                    <input type="text" class="form-input" value="admin@edu.cn">
                  </div>
                </div>
                <button class="btn btn-primary">保存修改</button>
              </div>
            </div>

            <!-- 安全设置 -->
            <div class="card">
              <div class="card-header"><span class="card-title">安全设置</span></div>
              <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--border);">
                  <div>
                    <div style="font-weight: 500;">登录密码</div>
                    <div style="font-size: 12px; color: var(--text-muted);">定期更换密码可以提高账号安全性</div>
                  </div>
                  <button class="btn btn-outline btn-sm">修改密码</button>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 0;">
                  <div>
                    <div style="font-weight: 500;">消息通知</div>
                    <div style="font-size: 12px; color: var(--text-muted);">接收系统消息和重要通知</div>
                  </div>
                  <div style="width: 48px; height: 28px; background: var(--accent); border-radius: 14px; position: relative; cursor: pointer;">
                    <div style="width: 24px; height: 24px; background: white; border-radius: 50%; position: absolute; right: 2px; top: 2px;"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateOptionConfigPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>选项配置 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('settings')}
    <div class="main-wrapper">
      ${this.getTopbar('选项配置')}
      <div class="content">
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">岗位类型</span><button class="btn btn-primary btn-sm">添加选项</button></div>
          <div class="card-body">
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">全职</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">兼职</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">实习</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">校招</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">社招</span>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">学历要求</span><button class="btn btn-primary btn-sm">添加选项</button></div>
          <div class="card-body">
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">大专</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">本科</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">硕士</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">博士</span>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">企业规模</span><button class="btn btn-primary btn-sm">添加选项</button></div>
          <div class="card-body">
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">0-50人</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">50-150人</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">150-500人</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">500-1000人</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">1000人以上</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">行业类型</span><button class="btn btn-primary btn-sm">添加选项</button></div>
          <div class="card-body">
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">互联网/IT</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">金融</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">教育</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">制造业</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">医疗健康</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">房地产</span>
              <span class="badge" style="padding: 8px 16px; font-size: 13px; background: var(--bg-secondary); color: var(--text-primary);">电子商务</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateDataImportPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>数据导入 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('data-import')}
    <div class="main-wrapper">
      ${this.getTopbar('数据导入')}
      <div class="content">
        <!-- 导入说明 -->
        <div class="card" style="margin-bottom: 20px; background: rgba(59,130,246,0.05); border: 1px solid rgba(59,130,246,0.2);">
          <div class="card-body" style="display: flex; align-items: center; gap: 16px;">
            <div style="font-size: 32px;">${this.getIcons()['list']}</div>
            <div>
              <div style="font-weight: 500; color: var(--accent);">导入说明</div>
              <div style="font-size: 13px; color: var(--text-secondary);">1. 下载对应类型的导入模板 → 2. 按模板格式填写数据 → 3. 选择填写好的文件进行导入 → 4. 单次导入上限5000条</div>
            </div>
          </div>
        </div>

        <!-- 导入模板 -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 20px;">
          <div class="card" style="text-align: center;">
            <div class="card-body" style="padding: 24px;">
              <div style="font-size: 48px; margin-bottom: 12px;">${this.getIcons()['users']}</div>
              <h3 style="margin-bottom: 8px;">学生信息导入</h3>
              <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">姓名、学号、性别、手机号、邮箱等</p>
              <div style="display: flex; gap: 8px; justify-content: center;">
                <button class="btn btn-outline btn-sm">下载模板</button>
                <button class="btn btn-primary btn-sm">选择文件</button>
              </div>
            </div>
          </div>
          <div class="card" style="text-align: center;">
            <div class="card-body" style="padding: 24px;">
              <div style="font-size: 48px; margin-bottom: 12px;">${this.getIcons()['building']}</div>
              <h3 style="margin-bottom: 8px;">企业信息导入</h3>
              <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">企业名称、信用代码、联系人、电话等</p>
              <div style="display: flex; gap: 8px; justify-content: center;">
                <button class="btn btn-outline btn-sm">下载模板</button>
                <button class="btn btn-primary btn-sm">选择文件</button>
              </div>
            </div>
          </div>
          <div class="card" style="text-align: center;">
            <div class="card-body" style="padding: 24px;">
              <div style="font-size: 48px; margin-bottom: 12px;">${this.getIcons()['briefcase']}</div>
              <h3 style="margin-bottom: 8px;">岗位信息导入</h3>
              <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">岗位名称、企业、薪资、要求等</p>
              <div style="display: flex; gap: 8px; justify-content: center;">
                <button class="btn btn-outline btn-sm">下载模板</button>
                <button class="btn btn-primary btn-sm">选择文件</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 导入历史 -->
        <div class="card">
          <div class="card-header"><span class="card-title">导入历史</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>导入时间</th><th>导入类型</th><th>文件名</th><th>总数</th><th>成功</th><th>失败</th><th>状态</th></tr>
              </thead>
              <tbody>
                <tr><td>2024-03-15 14:30</td><td>学生信息</td><td>学生名单_2024.xlsx</td><td>500</td><td>498</td><td>2</td><td><span class="badge badge-success">完成</span></td></tr>
                <tr><td>2024-03-14 10:00</td><td>企业信息</td><td>入驻企业.xlsx</td><td>50</td><td>50</td><td>0</td><td><span class="badge badge-success">完成</span></td></tr>
                <tr><td>2024-03-13 16:20</td><td>岗位信息</td><td>岗位列表.xlsx</td><td>200</td><td>195</td><td>5</td><td><span class="badge badge-success">完成</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generatePermissionPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>权限管理 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('permission')}
    <div class="main-wrapper">
      ${this.getTopbar('权限管理')}
      <div class="content">
        <!-- 标签页 -->
        <div class="tabs" style="margin-bottom: 20px;">
          <div class="tab-item active">角色管理</div>
          <div class="tab-item">用户权限</div>
          <div class="tab-item">权限列表</div>
        </div>

        <!-- 角色列表 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <span class="card-title">角色列表</span>
            <button class="btn btn-primary btn-sm">+ 创建角色</button>
          </div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>角色名称</th><th>角色标识</th><th>描述</th><th>用户数</th><th>操作</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td style="font-weight: 500;">超级管理员</td>
                  <td><code style="padding: 2px 8px; background: var(--bg-secondary); border-radius: 4px;">super_admin</code></td>
                  <td>拥有系统所有权限</td>
                  <td>2</td>
                  <td><button class="btn btn-outline btn-sm">编辑</button></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">招就处管理员</td>
                  <td><code style="padding: 2px 8px; background: var(--bg-secondary); border-radius: 4px;">admin</code></td>
                  <td>管理就业相关业务</td>
                  <td>5</td>
                  <td><button class="btn btn-outline btn-sm">编辑</button></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">学院管理员</td>
                  <td><code style="padding: 2px 8px; background: var(--bg-secondary); border-radius: 4px;">college</code></td>
                  <td>管理学院学生和就业工作</td>
                  <td>12</td>
                  <td><button class="btn btn-outline btn-sm">编辑</button></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">企业用户</td>
                  <td><code style="padding: 2px 8px; background: var(--bg-secondary); border-radius: 4px;">enterprise</code></td>
                  <td>发布岗位、查看简历</td>
                  <td>156</td>
                  <td><button class="btn btn-outline btn-sm">编辑</button></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">学生用户</td>
                  <td><code style="padding: 2px 8px; background: var(--bg-secondary); border-radius: 4px;">student</code></td>
                  <td>查看岗位、投递简历</td>
                  <td>5000</td>
                  <td><button class="btn btn-outline btn-sm">编辑</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateRoleEditPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>角色编辑 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('permission')}
    <div class="main-wrapper">
      ${this.getTopbar('角色编辑')}
      <div class="content">
        <div style="margin-bottom: 20px;">
          <a href="/api/admin-html/permission" class="btn btn-outline btn-sm">← 返回列表</a>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 300px; gap: 20px;">
          <!-- 基本信息 -->
          <div class="card" style="margin-bottom: 20px;">
            <div class="card-header"><span class="card-title">基本信息</span></div>
            <div class="card-body">
              <div class="form-group">
                <label class="form-label">角色名称 *</label>
                <input type="text" class="form-input" value="招就处管理员">
              </div>
              <div class="form-group">
                <label class="form-label">角色标识 *</label>
                <input type="text" class="form-input" value="admin">
              </div>
              <div class="form-group">
                <label class="form-label">描述</label>
                <textarea class="form-input" style="min-height: 80px;">管理就业相关业务</textarea>
              </div>
            </div>
          </div>

          <!-- 权限分配 -->
          <div class="card">
            <div class="card-header"><span class="card-title">权限分配</span></div>
            <div class="card-body">
              <div style="margin-bottom: 16px;">
                <div style="font-weight: 500; margin-bottom: 8px;">系统管理</div>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 用户管理
                </label>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 角色管理
                </label>
                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                  <input type="checkbox"> 系统设置
                </label>
              </div>
              <div style="margin-bottom: 16px;">
                <div style="font-weight: 500; margin-bottom: 8px;">业务管理</div>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 学生管理
                </label>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 企业管理
                </label>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 招聘会管理
                </label>
                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 审核管理
                </label>
              </div>
              <div>
                <div style="font-weight: 500; margin-bottom: 8px;">数据统计</div>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 查看统计报表
                </label>
                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                  <input type="checkbox" checked> 导出数据
                </label>
              </div>
            </div>
          </div>
        </div>

        <div style="display: flex; gap: 12px;">
          <button class="btn btn-outline">取消</button>
          <button class="btn btn-primary">保存</button>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // ==================== 高级功能页面生成方法 ====================

  private generateDataQualityPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>数据质量 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('data-quality')}
    <div class="main-wrapper">
      ${this.getTopbar('数据质量')}
      <div class="content">
        <!-- 数据质量评分 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-body" style="text-align: center; padding: 40px;">
            <div style="font-size: 64px; font-weight: 700; color: var(--success);">92</div>
            <div style="font-size: 24px; margin-bottom: 8px;">数据质量评分</div>
            <div style="color: var(--text-muted);">优秀</div>
          </div>
        </div>

        <!-- 质量指标 -->
        <div class="stats-grid" style="margin-bottom: 20px;">
          <div class="stat-card">
            <div class="stat-title">完整性</div>
            <div class="stat-value" style="color: var(--success);">98.5%</div>
            <div class="progress" style="margin-top: 8px;"><div class="progress-bar success" style="width: 98.5%"></div></div>
          </div>
          <div class="stat-card">
            <div class="stat-title">准确性</div>
            <div class="stat-value" style="color: var(--success);">95.2%</div>
            <div class="progress" style="margin-top: 8px;"><div class="progress-bar success" style="width: 95.2%"></div></div>
          </div>
          <div class="stat-card">
            <div class="stat-title">一致性</div>
            <div class="stat-value" style="color: var(--success);">93.8%</div>
            <div class="progress" style="margin-top: 8px;"><div class="progress-bar success" style="width: 93.8%"></div></div>
          </div>
          <div class="stat-card">
            <div class="stat-title">时效性</div>
            <div class="stat-value" style="color: var(--warning);">88.6%</div>
            <div class="progress" style="margin-top: 8px;"><div class="progress-bar warning" style="width: 88.6%"></div></div>
          </div>
        </div>

        <!-- 问题列表 -->
        <div class="card">
          <div class="card-header"><span class="card-title">待处理问题</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>问题类型</th><th>数据范围</th><th>问题描述</th><th>影响记录数</th><th>操作</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><span class="badge badge-warning">数据缺失</span></td>
                  <td>学生信息</td>
                  <td>手机号字段为空</td>
                  <td>56</td>
                  <td><button class="btn btn-outline btn-sm">处理</button></td>
                </tr>
                <tr>
                  <td><span class="badge badge-danger">数据异常</span></td>
                  <td>企业信息</td>
                  <td>统一社会信用代码格式错误</td>
                  <td>12</td>
                  <td><button class="btn btn-outline btn-sm">处理</button></td>
                </tr>
                <tr>
                  <td><span class="badge badge-info">数据重复</span></td>
                  <td>学生信息</td>
                  <td>学号重复</td>
                  <td>5</td>
                  <td><button class="btn btn-outline btn-sm">处理</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateBlacklistPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>黑名单管理 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('blacklist')}
    <div class="main-wrapper">
      ${this.getTopbar('黑名单管理')}
      <div class="content">
        <!-- 说明卡片 -->
        <div class="card" style="margin-bottom: 20px; background: rgba(239,68,68,0.05); border: 1px solid rgba(239,68,68,0.2);">
          <div class="card-body" style="display: flex; align-items: center; gap: 16px;">
            <div style="font-size: 32px;">${this.getIcons()['alertTriangle']}</div>
            <div>
              <div style="font-weight: 500; color: var(--danger);">黑名单说明</div>
              <div style="font-size: 13px; color: var(--text-secondary);">被列入黑名单的企业将无法注册、发布岗位或参加招聘会。系统会自动拦截相同统一社会信用代码的企业注册申请。</div>
            </div>
          </div>
        </div>

        <!-- 操作栏 -->
        <div class="filter-bar">
          <input type="text" class="form-input" placeholder="搜索企业名称或信用代码..." style="width: 300px;">
          <button class="btn btn-outline btn-sm">搜索</button>
          <div style="margin-left: auto;">
            <button class="btn btn-danger btn-sm">+ 添加黑名单</button>
          </div>
        </div>

        <!-- 黑名单列表 -->
        <div class="card">
          <div class="card-header"><span class="card-title">黑名单企业（3家）</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>企业名称</th><th>统一社会信用代码</th><th>拉黑原因</th><th>违规类型</th><th>拉黑时间</th><th>操作</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td style="font-weight: 500;">某某金融公司</td>
                  <td style="font-size: 12px; color: var(--text-muted);">91110000XXXXXXXXXX</td>
                  <td>涉嫌虚假招聘，多次收到学生投诉</td>
                  <td><span class="badge badge-danger">虚假招聘</span></td>
                  <td>2024-03-15</td>
                  <td><button class="btn btn-outline btn-sm">移出</button></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">某某教育机构</td>
                  <td style="font-size: 12px; color: var(--text-muted);">91110000YYYYYYYYYY</td>
                  <td>招聘内容存在性别歧视</td>
                  <td><span class="badge badge-warning">歧视性要求</span></td>
                  <td>2024-03-10</td>
                  <td><button class="btn btn-outline btn-sm">移出</button></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">某某科技公司</td>
                  <td style="font-size: 12px; color: var(--text-muted);">91110000ZZZZZZZZZZ</td>
                  <td>拖欠员工工资，存在劳动纠纷</td>
                  <td><span class="badge badge-secondary">其他违规</span></td>
                  <td>2024-02-28</td>
                  <td><button class="btn btn-outline btn-sm">移出</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateNoticePublishPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>通知发布 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('notice-publish')}
    <div class="main-wrapper">
      ${this.getTopbar('通知发布')}
      <div class="content">
        <!-- 状态筛选 -->
        <div class="tabs" style="margin-bottom: 20px;">
          <div class="tab-item active">全部(8)</div>
          <div class="tab-item">已发送(5)</div>
          <div class="tab-item">已定时(2)</div>
          <div class="tab-item">草稿(1)</div>
        </div>

        <!-- 发布新通知 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">发布新通知</span></div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">通知类型</label>
              <div style="display: flex; gap: 8px;">
                <span class="badge badge-primary" style="padding: 8px 16px; cursor: pointer;">招聘会通知</span>
                <span class="badge" style="padding: 8px 16px; background: var(--bg-secondary); cursor: pointer;">截止提醒</span>
                <span class="badge" style="padding: 8px 16px; background: var(--bg-secondary); cursor: pointer;">更新公告</span>
                <span class="badge" style="padding: 8px 16px; background: var(--bg-secondary); cursor: pointer;">重要提醒</span>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">通知标题</label>
              <input type="text" class="form-input" placeholder="请输入通知标题">
            </div>
            <div class="form-group">
              <label class="form-label">通知内容</label>
              <textarea class="form-input" style="min-height: 120px;" placeholder="请输入通知内容..."></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">发送对象</label>
              <div style="display: flex; gap: 8px;">
                <span class="badge" style="padding: 8px 16px; background: var(--bg-secondary); cursor: pointer;">全体学生</span>
                <span class="badge" style="padding: 8px 16px; background: var(--bg-secondary); cursor: pointer;">全部企业</span>
                <span class="badge" style="padding: 8px 16px; background: var(--bg-secondary); cursor: pointer;">各学院</span>
              </div>
            </div>
            <div style="display: flex; gap: 12px;">
              <button class="btn btn-outline">保存草稿</button>
              <button class="btn btn-primary">立即发送</button>
            </div>
          </div>
        </div>

        <!-- 通知记录 -->
        <div class="card">
          <div class="card-header"><span class="card-title">通知记录</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>通知标题</th><th>类型</th><th>发送对象</th><th>发送时间</th><th>阅读率</th><th>状态</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td style="font-weight: 500;">2024春季校园招聘会即将开始</td>
                  <td><span class="badge badge-primary">招聘会</span></td>
                  <td>全体学生</td>
                  <td>03-15 10:00</td>
                  <td>70.8%</td>
                  <td><span class="badge badge-success">已发送</span></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">企业报名截止提醒</td>
                  <td><span class="badge badge-danger">截止</span></td>
                  <td>已报名企业</td>
                  <td>03-14 15:00</td>
                  <td>96.7%</td>
                  <td><span class="badge badge-success">已发送</span></td>
                </tr>
                <tr>
                  <td style="font-weight: 500;">简历投递系统更新公告</td>
                  <td><span class="badge badge-success">更新</span></td>
                  <td>全体用户</td>
                  <td>03-20 09:00</td>
                  <td>-</td>
                  <td><span class="badge badge-info">已定时</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateOnsiteDashboardPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>现场管理 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
  <style>
    .live-badge { animation: pulse 2s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  </style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('onsite-dashboard')}
    <div class="main-wrapper">
      <div class="topbar" style="background: linear-gradient(135deg, var(--primary), var(--accent));">
        <div class="topbar-left">
          <h1 class="page-title" style="color: white;">现场管理看板</h1>
          <span style="font-size: 13px; color: rgba(255,255,255,0.7);">2024春季校园招聘会</span>
        </div>
        <div class="topbar-right">
          <span class="live-badge" style="padding: 4px 12px; background: rgba(16,185,129,0.2); border-radius: 20px; color: #10B981; font-size: 12px;">● 实时</span>
          <button class="btn btn-sm" style="background: rgba(255,255,255,0.2); color: white;">刷新</button>
        </div>
      </div>
      <div class="content" style="background: var(--bg-primary);">
        <!-- 核心数据 -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 20px;">
          <div class="stat-card" style="background: linear-gradient(135deg, #3B82F6, #60A5FA); color: white;">
            <div class="stat-title" style="color: rgba(255,255,255,0.8);">学生签到</div>
            <div class="stat-value" style="font-size: 36px; color: white;">2,156</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.7);">/ 3,500 · 61.6%</div>
          </div>
          <div class="stat-card" style="background: linear-gradient(135deg, #10B981, #34D399); color: white;">
            <div class="stat-title" style="color: rgba(255,255,255,0.8);">企业签到</div>
            <div class="stat-value" style="font-size: 36px; color: white;">98</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.7);">/ 120 · 81.7%</div>
          </div>
          <div class="stat-card" style="background: linear-gradient(135deg, #F59E0B, #FBBF24); color: white;">
            <div class="stat-title" style="color: rgba(255,255,255,0.8);">当前在场</div>
            <div class="stat-value" style="font-size: 36px; color: white;">1,250</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.7);">高峰时间 10:30</div>
          </div>
          <div class="stat-card" style="background: linear-gradient(135deg, #3B82F6, #1D4ED8); color: white;">
            <div class="stat-title" style="color: rgba(255,255,255,0.8);">待处理问题</div>
            <div class="stat-value" style="font-size: 36px; color: white;">3</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.7);">请及时处理</div>
          </div>
        </div>

        <!-- 展位状态 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">展位状态</span></div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;">
              <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-weight: 600;">A区</span>
                  <span style="font-size: 13px; color: var(--text-muted);">28/30</span>
                </div>
                <div class="progress"><div class="progress-bar success" style="width: 93%"></div></div>
              </div>
              <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-weight: 600;">B区</span>
                  <span style="font-size: 13px; color: var(--text-muted);">23/25</span>
                </div>
                <div class="progress"><div class="progress-bar success" style="width: 92%"></div></div>
              </div>
              <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-weight: 600;">C区</span>
                  <span style="font-size: 13px; color: var(--text-muted);">18/20</span>
                </div>
                <div class="progress"><div class="progress-bar warning" style="width: 90%"></div></div>
              </div>
              <div style="padding: 16px; background: var(--bg-secondary); border-radius: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-weight: 600;">D区</span>
                  <span style="font-size: 13px; color: var(--text-muted);">12/15</span>
                </div>
                <div class="progress"><div class="progress-bar success" style="width: 80%"></div></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 快捷操作和现场问题 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div class="card">
            <div class="card-header"><span class="card-title">快捷操作</span></div>
            <div class="card-body">
              <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                <button class="btn btn-outline" style="padding: 16px;">${this.getIcons()['megaphone']} 现场广播</button>
                <button class="btn btn-outline" style="padding: 16px;">${this.getIcons()['phone']} 紧急联系</button>
                <button class="btn btn-outline" style="padding: 16px;">${this.getIcons()['map']} 展位管理</button>
                <button class="btn btn-outline" style="padding: 16px;">${this.getIcons()['messageCircle']} 消息通知</button>
              </div>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">现场问题</span></div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="padding: 12px; background: rgba(239,68,68,0.1); border-radius: 8px; border-left: 3px solid var(--danger);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <span style="font-weight: 500;">A区15号展位电源故障</span>
                    <span class="badge badge-danger">待处理</span>
                  </div>
                  <div style="font-size: 12px; color: var(--text-muted);">09:30 · A区15号展位</div>
                </div>
                <div style="padding: 12px; background: rgba(245,158,11,0.1); border-radius: 8px; border-left: 3px solid var(--warning);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <span style="font-weight: 500;">B区入口人流拥堵</span>
                    <span class="badge badge-warning">处理中</span>
                  </div>
                  <div style="font-size: 12px; color: var(--text-muted);">10:15 · B区入口 · 安保组张三</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateJobfairWorkspacePage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>招聘会工作台 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('jobfair-workspace')}
    <div class="main-wrapper">
      ${this.getTopbar('招聘会工作台')}
      <div class="content">
        <!-- 招聘会选择 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">当前招聘会：</span>
            <select class="form-select" style="width: 250px;">
              <option selected>2024春季校园招聘会</option>
              <option>金融行业专场招聘会</option>
              <option>互联网专场招聘会</option>
            </select>
          </div>
          <div style="margin-left: auto; display: flex; gap: 8px;">
            <button class="btn btn-outline btn-sm">编辑招聘会</button>
            <a href="/api/admin-html/onsite-dashboard" class="btn btn-primary btn-sm">现场管理</a>
          </div>
        </div>

        <!-- 流程进度 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">流程进度</span></div>
          <div class="card-body">
            <div style="display: flex; justify-content: space-between;">
              <div style="flex: 1; text-align: center; position: relative;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--success); color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;">✓</div>
                <div style="font-size: 13px; font-weight: 500;">基础信息</div>
                <div style="font-size: 11px; color: var(--text-muted);">已完成</div>
                <div style="position: absolute; top: 20px; right: 0; width: 50%; height: 2px; background: var(--success);"></div>
              </div>
              <div style="flex: 1; text-align: center; position: relative;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--accent); color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;">2</div>
                <div style="font-size: 13px; font-weight: 500;">报名招募</div>
                <div style="font-size: 11px; color: var(--accent);">进行中</div>
                <div style="position: absolute; top: 20px; right: 0; width: 50%; height: 2px; background: var(--border);"></div>
                <div style="position: absolute; top: 20px; left: 0; width: 50%; height: 2px; background: var(--success);"></div>
              </div>
              <div style="flex: 1; text-align: center; position: relative;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;">3</div>
                <div style="font-size: 13px; font-weight: 500;">审核分配</div>
                <div style="font-size: 11px; color: var(--text-muted);">待开始</div>
                <div style="position: absolute; top: 20px; right: 0; width: 50%; height: 2px; background: var(--border);"></div>
                <div style="position: absolute; top: 20px; left: 0; width: 50%; height: 2px; background: var(--border);"></div>
              </div>
              <div style="flex: 1; text-align: center; position: relative;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;">4</div>
                <div style="font-size: 13px; font-weight: 500;">现场管理</div>
                <div style="font-size: 11px; color: var(--text-muted);">待开始</div>
                <div style="position: absolute; top: 20px; right: 0; width: 50%; height: 2px; background: var(--border);"></div>
                <div style="position: absolute; top: 20px; left: 0; width: 50%; height: 2px; background: var(--border);"></div>
              </div>
              <div style="flex: 1; text-align: center;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;">5</div>
                <div style="font-size: 13px; font-weight: 500;">数据总结</div>
                <div style="font-size: 11px; color: var(--text-muted);">待开始</div>
                <div style="position: absolute; top: 20px; left: 0; width: 25%; height: 2px; background: var(--border);"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 核心数据 -->
        <div class="stats-grid" style="margin-bottom: 20px;">
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">报名企业</div>
              <div class="stat-icon blue">${this.getIcons()['building']}</div>
            </div>
            <div class="stat-value">98</div>
            <div class="stat-change">待审核 13 家</div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">提供岗位</div>
              <div class="stat-icon green">${this.getIcons()['briefcase']}</div>
            </div>
            <div class="stat-value">456</div>
            <div class="stat-change">来自 85 家企业</div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">意向学生</div>
              <div class="stat-icon orange">${this.getIcons()['users']}</div>
            </div>
            <div class="stat-value">2,156</div>
            <div class="stat-change up">↑ 15% 较昨日</div>
          </div>
          <div class="stat-card">
            <div class="stat-header">
              <div class="stat-title">展位分配</div>
              <div class="stat-icon purple">${this.getIcons()['map']}</div>
            </div>
            <div class="stat-value">85%</div>
            <div class="stat-change">85/100 已分配</div>
          </div>
        </div>

        <!-- 快捷入口 -->
        <div class="card">
          <div class="card-header"><span class="card-title">快捷操作</span></div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;">
              <a href="/api/admin-html/audit" class="quick-item" style="text-decoration: none;">
                <div class="quick-icon">${this.getIcons()['building']}</div>
                <div class="quick-label">企业报名审核</div>
                <div class="quick-desc" style="color: var(--danger);">13 待审</div>
              </a>
              <a href="/api/admin-html/booth-assign" class="quick-item" style="text-decoration: none;">
                <div class="quick-icon">${this.getIcons()['map']}</div>
                <div class="quick-label">展位分配</div>
                <div class="quick-desc">15 空闲展位</div>
              </a>
              <a href="/api/admin-html/job-audit" class="quick-item" style="text-decoration: none;">
                <div class="quick-icon">${this.getIcons()['briefcase']}</div>
                <div class="quick-label">岗位审核</div>
                <div class="quick-desc">12 待审</div>
              </a>
              <a href="/api/admin-html/notice-publish" class="quick-item" style="text-decoration: none;">
                <div class="quick-icon">${this.getIcons()['megaphone']}</div>
                <div class="quick-label">通知发布</div>
                <div class="quick-desc">精准推送</div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  private generateExportCenterPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>导出中心 - 招就处管理后台</title>
  <style>${this.getCommonCSS()}</style>
</head>
<body>
  <div class="app-container">
    ${this.getSidebar('export-center')}
    <div class="main-wrapper">
      ${this.getTopbar('导出中心')}
      <div class="content">
        <!-- 导出类型选择 -->
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header"><span class="card-title">选择导出类型</span></div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px;">
              <div style="text-align: center; padding: 24px; background: var(--bg-secondary); border-radius: 12px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='rgba(59,130,246,0.1)'" onmouseout="this.style.background='var(--bg-secondary)'">
                <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['users']}</div>
                <div style="font-weight: 500;">学生数据</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">基本信息、就业状态</div>
              </div>
              <div style="text-align: center; padding: 24px; background: var(--bg-secondary); border-radius: 12px; cursor: pointer;">
                <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['building']}</div>
                <div style="font-weight: 500;">企业数据</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">认证状态、招聘数据</div>
              </div>
              <div style="text-align: center; padding: 24px; background: var(--bg-secondary); border-radius: 12px; cursor: pointer;">
                <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['briefcase']}</div>
                <div style="font-weight: 500;">岗位数据</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">薪资、要求、投递</div>
              </div>
              <div style="text-align: center; padding: 24px; background: var(--bg-secondary); border-radius: 12px; cursor: pointer;">
                <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['calendar']}</div>
                <div style="font-weight: 500;">招聘会数据</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">报名、签到数据</div>
              </div>
              <div style="text-align: center; padding: 24px; background: var(--bg-secondary); border-radius: 12px; cursor: pointer;">
                <div class="export-icon" style="margin: 0 auto 8px;">${this.getIcons()['barChart']}</div>
                <div style="font-weight: 500;">统计报表</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">就业率、行业分布</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 导出历史 -->
        <div class="card">
          <div class="card-header"><span class="card-title">导出历史</span></div>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr><th>导出时间</th><th>导出类型</th><th>导出范围</th><th>文件大小</th><th>状态</th><th>操作</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-15 14:30</td>
                  <td>学生数据</td>
                  <td>2024届 · 全部学院</td>
                  <td>2.3 MB</td>
                  <td><span class="badge badge-success">已完成</span></td>
                  <td><button class="btn btn-primary btn-sm">下载</button></td>
                </tr>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-14 10:00</td>
                  <td>企业数据</td>
                  <td>已认证企业</td>
                  <td>856 KB</td>
                  <td><span class="badge badge-success">已完成</span></td>
                  <td><button class="btn btn-primary btn-sm">下载</button></td>
                </tr>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-15 15:00</td>
                  <td>统计报表</td>
                  <td>2024年3月月报</td>
                  <td>-</td>
                  <td><span class="badge badge-info">处理中</span></td>
                  <td><span style="color: var(--text-muted);">请稍候...</span></td>
                </tr>
                <tr>
                  <td style="color: var(--text-muted);">2024-03-12 09:00</td>
                  <td>岗位数据</td>
                  <td>互联网行业</td>
                  <td>-</td>
                  <td><span class="badge badge-danger">失败</span></td>
                  <td><button class="btn btn-outline btn-sm">重试</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // ==================== 现场入场管理页面（暂时注释） ====================
  // private generateOnsiteEntryPage(): string {
  //   // 入场管理功能暂时注释
  //   return `<!DOCTYPE html>...`;
  // }

  // ==================== 现场投屏展示页面（大屏模式） ====================
  private generateOnsiteScreenPage(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>现场数据大屏 - 招聘会实时看板</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif; 
      background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
      min-height: 100vh;
      color: white;
    }
    .screen-container { padding: 24px; }
    
    /* 顶部标题栏 */
    .screen-header {
      background: linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2));
      border: 1px solid rgba(59,130,246,0.3);
      border-radius: 16px;
      padding: 24px 32px;
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .header-left { display: flex; align-items: center; gap: 24px; }
    .header-icon {
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, #3B82F6, #2563EB);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
    }
    .header-title { font-size: 36px; font-weight: 700; }
    .header-subtitle { font-size: 18px; color: #94A3B8; margin-top: 4px; }
    .header-right { text-align: right; }
    .header-time { font-size: 48px; font-weight: 700; font-family: monospace; }
    .header-date { font-size: 16px; color: #94A3B8; margin-top: 4px; }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(16,185,129,0.2);
      border: 1px solid rgba(16,185,129,0.4);
      padding: 8px 16px;
      border-radius: 20px;
      margin-top: 8px;
    }
    .status-dot {
      width: 8px;
      height: 8px;
      background: #10B981;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    
    /* 公告滚动栏 */
    .announcement-bar {
      background: linear-gradient(135deg, #3B82F6, #2563EB);
      border-radius: 12px;
      padding: 16px 24px;
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .announcement-icon { font-size: 24px; }
    .announcement-text { font-size: 18px; flex: 1; }
    
    /* 统计卡片 */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      margin-bottom: 24px;
    }
    .stat-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05));
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 16px;
      padding: 24px;
      text-align: center;
    }
    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
    }
    .stat-icon svg {
      width: 28px;
      height: 28px;
      stroke-width: 2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .stat-card:nth-child(1) .stat-icon { background: rgba(59,130,246,0.2); }
    .stat-card:nth-child(1) .stat-icon svg { stroke: #60A5FA; }
    .stat-card:nth-child(2) .stat-icon { background: rgba(139,92,246,0.2); }
    .stat-card:nth-child(2) .stat-icon svg { stroke: #A78BFA; }
    .stat-card:nth-child(3) .stat-icon { background: rgba(16,185,129,0.2); }
    .stat-card:nth-child(3) .stat-icon svg { stroke: #34D399; }
    .stat-card:nth-child(4) .stat-icon { background: rgba(245,158,11,0.2); }
    .stat-card:nth-child(4) .stat-icon svg { stroke: #FBBF24; }
    .stat-value { font-size: 48px; font-weight: 700; }
    .stat-card:nth-child(1) .stat-value { color: #60A5FA; }
    .stat-card:nth-child(2) .stat-value { color: #A78BFA; }
    .stat-card:nth-child(3) .stat-value { color: #34D399; }
    .stat-card:nth-child(4) .stat-value { color: #FBBF24; }
    .stat-label { font-size: 16px; color: #94A3B8; margin-top: 8px; }
    .stat-progress {
      background: rgba(255,255,255,0.1);
      height: 6px;
      border-radius: 3px;
      margin-top: 16px;
      overflow: hidden;
    }
    .stat-progress-bar {
      height: 100%;
      border-radius: 3px;
      transition: width 1s ease;
    }
    .stat-card:nth-child(1) .stat-progress-bar { background: #3B82F6; width: 62%; }
    .stat-card:nth-child(2) .stat-progress-bar { background: #3B82F6; width: 82%; }
    
    /* 中间区域 */
    .middle-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }
    .panel {
      background: linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 16px;
      padding: 24px;
    }
    .panel-title {
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .panel-title svg {
      width: 20px;
      height: 20px;
      stroke: #FFFFFF;
      stroke-width: 2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    
    /* 展位热力图 */
    .booth-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .booth-area {
      background: rgba(255,255,255,0.05);
      border-radius: 12px;
      padding: 16px;
    }
    .area-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .area-name {
      width: 40px;
      height: 40px;
      background: #3B82F6;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: 700;
    }
    .area-issue {
      background: rgba(239,68,68,0.2);
      color: #F87171;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }
    .area-bar {
      height: 12px;
      background: rgba(255,255,255,0.1);
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 12px;
    }
    .area-bar-inner {
      height: 100%;
      border-radius: 6px;
      transition: width 1s ease;
    }
    .area-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      text-align: center;
      font-size: 14px;
    }
    .area-stat-value { font-weight: 600; }
    .area-stat-label { color: #64748B; font-size: 12px; }
    
    /* 底部区域 */
    .bottom-section {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 24px;
    }
    
    /* 问题列表 */
    .issue-list { display: flex; flex-direction: column; gap: 12px; }
    .issue-item {
      background: rgba(255,255,255,0.05);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }
    .issue-item.pending { border-left: 4px solid #EF4444; }
    .issue-item.processing { border-left: 4px solid #F59E0B; }
    .issue-item.resolved { border-left: 4px solid #10B981; }
    .issue-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .issue-icon svg {
      width: 20px;
      height: 20px;
      stroke-width: 2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .issue-item.pending .issue-icon { background: rgba(239,68,68,0.2); }
    .issue-item.pending .issue-icon svg { stroke: #F87171; }
    .issue-item.processing .issue-icon { background: rgba(245,158,11,0.2); }
    .issue-item.processing .issue-icon svg { stroke: #FBBF24; }
    .issue-item.resolved .issue-icon { background: rgba(16,185,129,0.2); }
    .issue-item.resolved .issue-icon svg { stroke: #34D399; }
    .issue-content { flex: 1; }
    .issue-title { font-size: 16px; font-weight: 500; margin-bottom: 4px; }
    .issue-meta { font-size: 14px; color: #94A3B8; }
    .issue-status {
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }
    .issue-item.pending .issue-status { background: rgba(239,68,68,0.2); color: #F87171; }
    .issue-item.processing .issue-status { background: rgba(245,158,11,0.2); color: #FBBF24; }
    .issue-item.resolved .issue-status { background: rgba(16,185,129,0.2); color: #34D399; }
    
    /* 快捷操作 */
    .quick-actions { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .quick-action {
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
    }
    .quick-action:hover {
      background: rgba(255,255,255,0.1);
      transform: translateY(-2px);
    }
    .quick-action-icon { margin-bottom: 8px; }
    .quick-action-icon svg {
      width: 32px;
      height: 32px;
      stroke: #FFFFFF;
      stroke-width: 2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .quick-action-label { font-size: 14px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
</head>
<body>
  <div class="screen-container">
    <!-- 顶部标题栏 -->
    <div class="screen-header">
      <div class="header-left">
        <div class="header-icon">${this.getIcons()['calendar']}</div>
        <div>
          <div class="header-title">2024春季校园招聘会</div>
          <div class="header-subtitle">现场管理实时看板</div>
        </div>
      </div>
      <div class="header-right">
        <div class="header-time" id="current-time">14:32:45</div>
        <div class="header-date" id="current-date">2024年3月20日 星期三</div>
        <div class="status-badge">
          <div class="status-dot"></div>
          <span>实时在线</span>
        </div>
      </div>
    </div>

    <!-- 公告滚动栏 -->
    <div class="announcement-bar">
      <span class="announcement-icon">${this.getIcons()['megaphone']}</span>
      <span class="announcement-text">温馨提示：请各位同学带好简历，有序排队等候面试 | A区15号展位已修复，请相关企业前往确认</span>
    </div>

    <!-- 核心数据卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">${this.getIcons()['users']}</div>
        <div class="stat-value">2,156</div>
        <div class="stat-label">学生签到 / 3,500</div>
        <div class="stat-progress">
          <div class="stat-progress-bar"></div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">${this.getIcons()['building']}</div>
        <div class="stat-value">98</div>
        <div class="stat-label">企业签到 / 120</div>
        <div class="stat-progress">
          <div class="stat-progress-bar"></div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">${this.getIcons()['barChart']}</div>
        <div class="stat-value">1,250</div>
        <div class="stat-label">当前在场人数</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">${this.getIcons()['alertTriangle']}</div>
        <div class="stat-value">3</div>
        <div class="stat-label">待处理问题</div>
      </div>
    </div>

    <!-- 中间区域：展位状态 + 趋势图 -->
    <div class="middle-section">
      <div class="panel">
        <div class="panel-title">
          <span>${this.getIcons()['map']}</span>
          <span>展位状态分布</span>
        </div>
        <div class="booth-grid">
          <div class="booth-area">
            <div class="area-header">
              <div class="area-name">A</div>
              <div class="area-issue">1 问题</div>
            </div>
            <div class="area-bar">
              <div class="area-bar-inner" style="width: 93%; background: linear-gradient(90deg, #10B981, #34D399);"></div>
            </div>
            <div class="area-stats">
              <div><div class="area-stat-value">28</div><div class="area-stat-label">已占用</div></div>
              <div><div class="area-stat-value">2</div><div class="area-stat-label">空闲</div></div>
              <div><div class="area-stat-value" style="color: #F87171;">1</div><div class="area-stat-label">异常</div></div>
            </div>
          </div>
          <div class="booth-area">
            <div class="area-header">
              <div class="area-name">B</div>
            </div>
            <div class="area-bar">
              <div class="area-bar-inner" style="width: 92%; background: linear-gradient(90deg, #10B981, #34D399);"></div>
            </div>
            <div class="area-stats">
              <div><div class="area-stat-value">23</div><div class="area-stat-label">已占用</div></div>
              <div><div class="area-stat-value">2</div><div class="area-stat-label">空闲</div></div>
              <div><div class="area-stat-value" style="color: #F87171;">0</div><div class="area-stat-label">异常</div></div>
            </div>
          </div>
          <div class="booth-area">
            <div class="area-header">
              <div class="area-name">C</div>
              <div class="area-issue">2 问题</div>
            </div>
            <div class="area-bar">
              <div class="area-bar-inner" style="width: 90%; background: linear-gradient(90deg, #10B981, #34D399);"></div>
            </div>
            <div class="area-stats">
              <div><div class="area-stat-value">18</div><div class="area-stat-label">已占用</div></div>
              <div><div class="area-stat-value">2</div><div class="area-stat-label">空闲</div></div>
              <div><div class="area-stat-value" style="color: #F87171;">2</div><div class="area-stat-label">异常</div></div>
            </div>
          </div>
          <div class="booth-area">
            <div class="area-header">
              <div class="area-name">D</div>
            </div>
            <div class="area-bar">
              <div class="area-bar-inner" style="width: 80%; background: linear-gradient(90deg, #10B981, #34D399);"></div>
            </div>
            <div class="area-stats">
              <div><div class="area-stat-value">12</div><div class="area-stat-label">已占用</div></div>
              <div><div class="area-stat-value">3</div><div class="area-stat-label">空闲</div></div>
              <div><div class="area-stat-value" style="color: #F87171;">0</div><div class="area-stat-label">异常</div></div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <span>${this.getIcons()['trendingUp']}</span>
          <span>签到趋势</span>
        </div>
        <div id="checkinTrendChart" style="height: 220px;"></div>
      </div>
    </div>

    <!-- 底部区域：问题列表 + 快捷操作 -->
    <div class="bottom-section">
      <div class="panel">
        <div class="panel-title">
          <span>${this.getIcons()['alertTriangle']}</span>
          <span>现场问题</span>
          <span style="margin-left: auto; background: rgba(239,68,68,0.2); color: #F87171; padding: 4px 12px; border-radius: 4px; font-size: 14px;">3 待处理</span>
        </div>
        <div class="issue-list">
          <div class="issue-item pending">
            <div class="issue-icon">${this.getIcons()['plug']}</div>
            <div class="issue-content">
              <div class="issue-title">A区15号展位电源故障</div>
              <div class="issue-meta">${this.getIcons()['mapPin']} A区15号展位 · ${this.getIcons()['clock']} 09:30</div>
            </div>
            <div class="issue-status">待处理</div>
          </div>
          <div class="issue-item processing">
            <div class="issue-icon">${this.getIcons()['usersRound']}</div>
            <div class="issue-content">
              <div class="issue-title">B区入口人流拥堵</div>
              <div class="issue-meta">${this.getIcons()['mapPin']} B区入口 · ${this.getIcons()['clock']} 10:15 · 安保组张三处理中</div>
            </div>
            <div class="issue-status">处理中</div>
          </div>
          <div class="issue-item pending">
            <div class="issue-icon">${this.getIcons()['bath']}</div>
            <div class="issue-content">
              <div class="issue-title">C区洗手间排队过长</div>
              <div class="issue-meta">${this.getIcons()['mapPin']} C区洗手间 · ${this.getIcons()['clock']} 10:45</div>
            </div>
            <div class="issue-status">待处理</div>
          </div>
          <div class="issue-item resolved">
            <div class="issue-icon">${this.getIcons()['map']}</div>
            <div class="issue-content">
              <div class="issue-title">有学生反映找不到企业展位</div>
              <div class="issue-meta">${this.getIcons()['mapPin']} 服务台 · ${this.getIcons()['clock']} 09:50 · 志愿者李四已解决</div>
            </div>
            <div class="issue-status">已解决</div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <span>${this.getIcons()['zap']}</span>
          <span>快捷操作</span>
        </div>
        <div class="quick-actions">
          <div class="quick-action" onclick="alert('广播功能')">
            <div class="quick-action-icon">${this.getIcons()['megaphone']}</div>
            <div class="quick-action-label">发送广播</div>
          </div>
          <div class="quick-action" onclick="alert('紧急联系')">
            <div class="quick-action-icon">${this.getIcons()['phone']}</div>
            <div class="quick-action-label">紧急联系</div>
          </div>
          <div class="quick-action" onclick="window.location.href='/api/admin-html/booth-assign'">
            <div class="quick-action-icon">${this.getIcons()['map']}</div>
            <div class="quick-action-label">展位管理</div>
          </div>
          <div class="quick-action" onclick="window.location.href='/api/admin-html/export-center'">
            <div class="quick-action-icon">${this.getIcons()['barChart']}</div>
            <div class="quick-action-label">数据导出</div>
          </div>
        </div>
        
        <div style="margin-top: 24px; padding: 16px; background: rgba(59,130,246,0.2); border-radius: 12px; text-align: center;">
          <div style="font-size: 14px; color: #94A3B8; margin-bottom: 8px;">峰值时段</div>
          <div style="font-size: 28px; font-weight: 700; color: #60A5FA;">10:30</div>
          <div style="font-size: 14px; color: #94A3B8; margin-top: 4px;">峰值人数: 1,580人</div>
        </div>
      </div>
    </div>
  </div>

  <script>
    // 更新时间
    function updateTime() {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
      document.getElementById('current-time').textContent = timeStr;
      document.getElementById('current-date').textContent = dateStr;
    }
    updateTime();
    setInterval(updateTime, 1000);

    // 初始化签到趋势图表
    function initCheckinTrendChart() {
      const chartDom = document.getElementById('checkinTrendChart');
      const myChart = echarts.init(chartDom, 'dark');
      
      const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];
      const studentData = [120, 380, 680, 920, 750, 820, 680];
      const enterpriseData = [15, 35, 58, 75, 62, 70, 55];
      
      const option = {
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          textStyle: { color: '#fff' },
          axisPointer: {
            type: 'cross',
            crossStyle: { color: '#94A3B8' }
          }
        },
        legend: {
          data: ['学生签到', '企业签到'],
          textStyle: { color: '#94A3B8' },
          top: 0,
          right: 0
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: hours,
          axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.3)' } },
          axisLabel: { color: '#94A3B8', fontSize: 12 },
          axisTick: { show: false }
        },
        yAxis: [
          {
            type: 'value',
            name: '学生人数',
            nameTextStyle: { color: '#94A3B8', fontSize: 11 },
            axisLine: { show: false },
            axisLabel: { color: '#94A3B8', fontSize: 11 },
            splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
          },
          {
            type: 'value',
            name: '企业数',
            nameTextStyle: { color: '#94A3B8', fontSize: 11 },
            axisLine: { show: false },
            axisLabel: { color: '#94A3B8', fontSize: 11 },
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: '学生签到',
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
              width: 3,
              color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: '#3B82F6' },
                { offset: 1, color: '#60A5FA' }
              ])
            },
            itemStyle: {
              color: '#3B82F6',
              borderColor: '#fff',
              borderWidth: 2
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(59, 130, 246, 0.4)' },
                { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
              ])
            },
            data: studentData
          },
          {
            name: '企业签到',
            type: 'line',
            yAxisIndex: 1,
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
              width: 3,
              color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: '#10B981' },
                { offset: 1, color: '#34D399' }
              ])
            },
            itemStyle: {
              color: '#10B981',
              borderColor: '#fff',
              borderWidth: 2
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
              ])
            },
            data: enterpriseData
          }
        ]
      };
      
      myChart.setOption(option);
      
      // 响应式调整
      window.addEventListener('resize', function() {
        myChart.resize();
      });
    }
    
    // 页面加载完成后初始化图表
    document.addEventListener('DOMContentLoaded', function() {
      initCheckinTrendChart();
    });
  </script>
</body>
</html>`;
  }
  async logout(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>退出登录 - AI智就脑</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif; background: linear-gradient(135deg, #1E3A5F 0%, #2C5282 100%); min-height: 100vh; display: flex; align-items: center; justify-content: center; margin: 0; }
    .card { background: white; border-radius: 16px; padding: 48px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.3); max-width: 400px; }
    .icon { font-size: 64px; margin-bottom: 24px; }
    h1 { color: #1293B; font-size: 24px; margin-bottom: 16px; }
    p { color: #64748B; margin-bottom: 32px; line-height: 1.6; }
    .btn { display: inline-block; padding: 12px 32px; background: #3B82F6; color: white; border-radius: 8px; text-decoration: none; font-size: 16px; transition: all 0.3s; }
    .btn:hover { background: #2563EB; transform: translateY(-2px); }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">👋</div>
    <h1>已退出登录</h1>
    <p>感谢您使用AI智就脑管理后台<br>期待您的再次使用</p>
    <a href="/api/admin-html" class="btn">重新登录</a>
  </div>
</body>
</html>`);
  }
}
