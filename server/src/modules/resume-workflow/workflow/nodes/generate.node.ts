/**
 * 简历生成节点
 * 新流程：解析后的数据直接用于渲染模板，无需 LLM 再次生成
 */

import { ResumeWorkflowState } from '../state';

/**
 * 简历生成节点
 * 
 * 新的流程简化：
 * 1. 解析节点已将简历转为结构化 JSON
 * 2. 模板选择节点确定模板
 * 3. 本节点仅做数据准备，不调用 LLM
 * 4. 输出节点直接渲染 HTML 并转 PDF
 */
export async function generateResumeNode(
  state: ResumeWorkflowState
): Promise<Partial<ResumeWorkflowState>> {
  console.log('[GenerateNode] 准备生成简历...');
  const startTime = Date.now();

  try {
    if (!state.parsedResume) {
      throw new Error('简历数据未解析');
    }

    if (!state.selectedTemplate) {
      throw new Error('未选择模板');
    }

    console.log('[GenerateNode] 使用模板:', state.selectedTemplate);
    console.log('[GenerateNode] 简历数据准备完成');

    const generationTime = Date.now() - startTime;
    console.log('[GenerateNode] 准备完成，耗时:', generationTime, 'ms');

    // 直接进入输出步骤
    // 新流程中，generatedContent 不再需要，使用 parsedResume 渲染
    return {
      generatedContent: JSON.stringify(state.parsedResume), // 保留字段兼容性
      generationError: null,
      currentStep: 'output',
      metadata: {
        ...state.metadata,
        generationTime
      }
    };
  } catch (error: any) {
    console.error('[GenerateNode] 准备失败:', error);
    const errorMessage = error?.message || '简历准备失败';
    
    return {
      generationError: errorMessage,
      currentStep: 'error',
      error: errorMessage,
      metadata: {
        ...state.metadata,
        generationTime: Date.now() - startTime
      }
    };
  }
}
