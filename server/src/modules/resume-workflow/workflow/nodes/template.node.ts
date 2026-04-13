/**
 * 模板选择节点
 * 根据用户选择或自动推荐简历模板
 */

import { ResumeWorkflowState, ResumeTemplateId } from '../state';
import { recommendTemplate } from '../templates/resume-templates';

/**
 * 模板选择节点
 * 
 * 注意：此节点主要用于验证和处理用户选择的模板
 * 如果用户未选择，则根据简历内容自动推荐
 */
export async function templateSelectionNode(
  state: ResumeWorkflowState
): Promise<Partial<ResumeWorkflowState>> {
  console.log('[TemplateNode] 开始模板选择...');
  
  try {
    // 默认可用模板列表（新模板）
    const validTemplates = state.availableTemplates || ['even', 'macchiato', 'spacious', 'paper', 'stackoverflow', 'elegant'];
    
    // 如果用户已选择模板，验证其有效性
    if (state.selectedTemplate) {
      if (!validTemplates.includes(state.selectedTemplate)) {
        console.warn('[TemplateNode] 无效的模板选择:', state.selectedTemplate);
        // 使用默认推荐
        const recommended = recommendTemplate(
          state.parsedResume?.workExperience?.[0]?.company,
          state.parsedResume?.workExperience?.[0]?.position
        );
        console.log('[TemplateNode] 使用推荐模板:', recommended);
        
        return {
          selectedTemplate: recommended,
          currentStep: 'generating'
        };
      }
      
      console.log('[TemplateNode] 使用用户选择的模板:', state.selectedTemplate);
      return {
        currentStep: 'generating'
      };
    }
    
    // 用户未选择，自动推荐
    const recommended = recommendTemplate(
      state.parsedResume?.workExperience?.[0]?.company,
      state.parsedResume?.workExperience?.[0]?.position
    );
    
    console.log('[TemplateNode] 自动推荐模板:', recommended);
    
    return {
      selectedTemplate: recommended,
      currentStep: 'generating'
    };
  } catch (error: any) {
    console.error('[TemplateNode] 模板选择失败:', error);
    
    // 出错时使用默认模板
    return {
      selectedTemplate: 'even' as ResumeTemplateId,
      currentStep: 'generating',
      error: null // 不阻断流程
    };
  }
}
