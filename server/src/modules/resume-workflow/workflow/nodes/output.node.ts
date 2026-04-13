/**
 * 输出节点
 * 格式化输出简历（HTML为主，可打印为PDF）
 */

import { ResumeWorkflowState } from '../state';
import { toJsonResume } from '../templates/json-resume-adapter';
import { renderResumeHtml, HTML_TEMPLATES } from '../templates/html-templates';
import { S3Storage } from '@/common/storage/s3-storage';

// 初始化对象存储
const storage = new S3Storage({
  bucketName: process.env.COS_BUCKET_NAME,
  region: process.env.COS_REGION || 'ap-guangzhou',
});

/**
 * 输出节点
 * 
 * 新方案：生成精美 HTML，用户可在浏览器中打印成 PDF
 * 这样避免了服务器端 Puppeteer 的依赖问题
 */
export async function outputNode(
  state: ResumeWorkflowState
): Promise<Partial<ResumeWorkflowState>> {
  console.log('[OutputNode] 开始输出简历...');
  const startTime = Date.now();

  try {
    if (!state.parsedResume) {
      throw new Error('解析数据为空');
    }

    let outputUrl: string | null = null;
    const templateId = state.selectedTemplate || 'even';

    // 生成 HTML（所有格式都用 HTML，用户可打印成 PDF）
    outputUrl = await generateHTML(state, templateId);

    const totalTime = Date.now() - state.metadata.startTime;
    console.log('[OutputNode] 输出完成，总耗时:', totalTime, 'ms');

    return {
      outputUrl,
      currentStep: 'completed',
      metadata: {
        ...state.metadata,
        totalTime
      }
    };
  } catch (error: any) {
    console.error('[OutputNode] 输出失败:', error);
    const errorMessage = error?.message || '简历输出失败';
    
    return {
      currentStep: 'error',
      error: errorMessage,
      metadata: {
        ...state.metadata,
        totalTime: Date.now() - state.metadata.startTime
      }
    };
  }
}

/**
 * 生成 HTML 文档并上传到对象存储
 */
async function generateHTML(
  state: ResumeWorkflowState,
  templateId: string
): Promise<string | null> {
  console.log('[OutputNode] 生成 HTML 文档...');
  
  try {
    // 1. 转换为 JSON Resume 格式
    const jsonResume = toJsonResume(state.parsedResume!);
    console.log('[OutputNode] 转换为 JSON Resume 格式完成');

    // 2. 渲染 HTML
    const html = renderResumeHtml(jsonResume, templateId);
    console.log('[OutputNode] HTML 渲染完成，长度:', html.length);

    // 3. 上传到对象存储
    const fileName = `resumes/optimized_${Date.now()}_${templateId}.html`;
    const buffer = Buffer.from(html, 'utf-8');

    const fileKey = await storage.uploadFile({
      fileContent: buffer,
      fileName,
      contentType: 'text/html',
    });

    // 4. 生成下载 URL（有效期 1 小时）
    const downloadUrl = await storage.generatePresignedUrl({
      key: fileKey,
      expireTime: 3600,
    });

    console.log('[OutputNode] HTML 文档生成成功:', downloadUrl);

    return downloadUrl;
  } catch (error) {
    console.error('[OutputNode] HTML 生成失败:', error);
    throw error;
  }
}

/**
 * 获取所有可用模板列表
 */
export function getAvailableTemplates() {
  return HTML_TEMPLATES.map(t => ({
    id: t.id,
    name: t.name,
    description: t.description,
    style: t.style,
    color: t.color,
    preview: t.preview,
  }));
}
