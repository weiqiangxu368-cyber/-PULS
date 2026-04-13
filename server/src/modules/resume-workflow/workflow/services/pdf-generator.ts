/**
 * PDF 生成服务
 * 使用 Puppeteer 将 HTML 转换为 PDF
 * 
 * 注意：沙箱环境不支持 Puppeteer（无法安装 Chrome）
 * 此服务在生产环境中可用，开发环境返回 null
 */

/**
 * PDF 生成选项
 */
export interface PdfOptions {
  format?: 'A4' | 'Letter';
  margin?: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
  };
  printBackground?: boolean;
  scale?: number;
}

/**
 * 默认 PDF 选项
 */
const DEFAULT_PDF_OPTIONS: PdfOptions = {
  format: 'A4',
  margin: {
    top: '10mm',
    bottom: '10mm',
    left: '10mm',
    right: '10mm',
  },
  printBackground: true,
  scale: 1,
};

/**
 * 检查 Puppeteer 是否可用
 */
let puppeteerAvailable = false;
let puppeteerModule: any = null;

try {
  // 尝试动态导入 puppeteer
  puppeteerModule = require('puppeteer');
  puppeteerAvailable = true;
  console.log('[PdfGenerator] Puppeteer 已加载');
} catch (error) {
  console.log('[PdfGenerator] Puppeteer 不可用，PDF 生成功能将返回 null（请使用 HTML 方案）:', error instanceof Error ? error.message : String(error));
}

/**
 * PDF 生成器类
 */
export class PdfGenerator {
  private static instance: PdfGenerator;
  private browser: any = null;

  private constructor() {}

  /**
   * 获取单例实例
   */
  static getInstance(): PdfGenerator {
    if (!PdfGenerator.instance) {
      PdfGenerator.instance = new PdfGenerator();
    }
    return PdfGenerator.instance;
  }

  /**
   * 检查是否可用
   */
  isAvailable(): boolean {
    return puppeteerAvailable;
  }

  /**
   * 获取或启动浏览器
   */
  private async getBrowser(): Promise<any> {
    if (!puppeteerAvailable) {
      throw new Error('Puppeteer 不可用。请使用 HTML 方案，在浏览器中打印为 PDF。');
    }

    if (this.browser && this.browser.isConnected()) {
      return this.browser;
    }

    this.browser = await puppeteerModule.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--font-render-hinting=none',
      ],
    });

    console.log('[PdfGenerator] 浏览器启动成功');
    return this.browser;
  }

  /**
   * 将 HTML 转换为 PDF Buffer
   */
  async generatePdf(html: string, options: PdfOptions = {}): Promise<Buffer | null> {
    // 如果 Puppeteer 不可用，返回 null
    if (!puppeteerAvailable) {
      console.log('[PdfGenerator] Puppeteer 不可用，返回 null。建议使用 HTML 方案。');
      return null;
    }

    const mergedOptions = { ...DEFAULT_PDF_OPTIONS, ...options };
    let page: any = null;

    try {
      const browser = await this.getBrowser();
      page = await browser.newPage();

      await page.setContent(html, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      });

      const pdfBuffer = await page.pdf({
        format: mergedOptions.format as 'A4' | 'Letter',
        margin: mergedOptions.margin,
        printBackground: mergedOptions.printBackground,
        scale: mergedOptions.scale,
      });

      console.log('[PdfGenerator] PDF 生成成功，大小:', pdfBuffer.length, 'bytes');
      return Buffer.from(pdfBuffer);
    } catch (error) {
      console.error('[PdfGenerator] PDF 生成失败:', error);
      throw error;
    } finally {
      if (page) {
        await page.close().catch(() => {});
      }
    }
  }

  /**
   * 关闭浏览器
   */
  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      console.log('[PdfGenerator] 浏览器已关闭');
    }
  }
}

/**
 * 导出单例
 */
export const pdfGenerator = PdfGenerator.getInstance();
