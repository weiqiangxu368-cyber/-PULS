/**
 * LangGraph 简历优化工作流状态图
 * 
 * 工作流程：
 * 1. 解析用户简历并转为内部 JSON
 * 2. 提供多套简历模板供选择
 * 3. 根据选择调用 LLM 生成成品简历
 * 4. 返回成品简历，不直接展示 JSON
 */

import { ResumeWorkflowState, ResumeTemplateId, createInitialState } from './state';
import { parseResumeNode } from './nodes/parse.node';
import { templateSelectionNode } from './nodes/template.node';
import { generateResumeNode } from './nodes/generate.node';
import { outputNode } from './nodes/output.node';

/**
 * 工作流执行器
 * 
 * 使用简单的状态机模式管理工作流
 * 每个节点接收当前状态，返回部分状态更新
 */
export class ResumeWorkflowExecutor {
  /**
   * 执行完整工作流（自动选择模板）
   */
  async execute(rawInput: string, inputType: 'text' | 'file' = 'text'): Promise<ResumeWorkflowState> {
    console.log('[Workflow] 开始执行完整工作流...');
    
    let state = createInitialState(rawInput, inputType);
    
    // 步骤1：解析简历
    state = await this.executeNode('parse', state, parseResumeNode);
    if (state.currentStep === 'error') {
      return state;
    }
    
    // 步骤2：模板选择（自动推荐）
    state = await this.executeNode('templateSelection', state, templateSelectionNode);
    if (state.currentStep === 'error') {
      return state;
    }
    
    // 步骤3：生成简历
    state = await this.executeNode('generate', state, generateResumeNode);
    if (state.currentStep === 'error') {
      return state;
    }
    
    // 步骤4：输出
    state = await this.executeNode('output', state, outputNode);
    
    console.log('[Workflow] 工作流执行完成，最终步骤:', state.currentStep);
    return state;
  }

  /**
   * 执行到模板选择步骤（返回模板列表）
   */
  async executeToTemplateSelection(
    rawInput: string, 
    inputType: 'text' | 'file' = 'text'
  ): Promise<ResumeWorkflowState> {
    console.log('[Workflow] 执行到模板选择步骤...');
    
    let state = createInitialState(rawInput, inputType);
    
    // 执行解析
    state = await this.executeNode('parse', state, parseResumeNode);
    
    return state;
  }

  /**
   * 从模板选择继续执行
   */
  async executeFromTemplateSelection(
    state: ResumeWorkflowState,
    selectedTemplate: ResumeTemplateId
  ): Promise<ResumeWorkflowState> {
    console.log('[Workflow] 从模板选择继续执行，模板:', selectedTemplate);
    
    // 设置选择的模板
    let currentState: ResumeWorkflowState = {
      ...state,
      selectedTemplate,
      currentStep: 'template_selection'
    };
    
    // 执行模板选择节点（验证）
    currentState = await this.executeNode('templateSelection', currentState, templateSelectionNode);
    if (currentState.currentStep === 'error') {
      return currentState;
    }
    
    // 执行生成节点
    currentState = await this.executeNode('generate', currentState, generateResumeNode);
    if (currentState.currentStep === 'error') {
      return currentState;
    }
    
    // 执行输出节点
    currentState = await this.executeNode('output', currentState, outputNode);
    
    return currentState;
  }

  /**
   * 执行单个节点
   */
  private async executeNode(
    nodeName: string,
    state: ResumeWorkflowState,
    nodeFn: (state: ResumeWorkflowState) => Promise<Partial<ResumeWorkflowState>>
  ): Promise<ResumeWorkflowState> {
    console.log(`[Workflow] 执行节点: ${nodeName}`);
    
    try {
      const update = await nodeFn(state);
      const newState = { ...state, ...update };
      console.log(`[Workflow] 节点 ${nodeName} 完成，当前步骤:`, newState.currentStep);
      return newState;
    } catch (error: any) {
      console.error(`[Workflow] 节点 ${nodeName} 执行失败:`, error);
      return {
        ...state,
        currentStep: 'error',
        error: error?.message || '节点执行失败'
      };
    }
  }
}
