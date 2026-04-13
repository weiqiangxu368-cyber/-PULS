# AI功能改造计划

## 已完成
1. ✅ 第18项：简历优化 - 已对接LLM Service
2. ✅ 第19项：简历诊断 - 已对接LLM Service

## 进行中
3. 🟡 第21项：AI岗位匹配 - 需要改造getMatchedJobs
4. 🟡 第23项：面试题目生成 - 需要改造getInterviewQuestions
5. 🟡 第24项：面试报告生成 - 需要改造generateInterviewReport
6. 🟡 第25项：JD智能生成 - 需要改造generateJD

## 实现方案

### 第21项：AI岗位匹配
```typescript
async getMatchedJobs(): Promise<JobMatchResponse> {
  const supabase = getSupabaseClient();
  
  // 1. 获取学生简历
  // 2. 获取所有在招岗位
  // 3. 调用LLM计算匹配度
  // 4. 返回匹配结果
}
```

### 第23项：面试题目生成
```typescript
async getInterviewQuestions(request: GetQuestionsRequest): Promise<GetQuestionsResponse> {
  // 调用LLM生成题目
  const response = await this.llmService.invoke({
    scene: AIScene.INTERVIEW_QUESTIONS,
    userMessage: `根据岗位${request.position}生成面试题`,
  });
  return response.parsedJson;
}
```

### 第24项：面试报告生成
```typescript
async generateInterviewReport(request: GenerateReportRequest): Promise<InterviewReport> {
  // 调用LLM评估回答
  const response = await this.llmService.invoke({
    scene: AIScene.INTERVIEW_REPORT,
    userMessage: `评估面试回答`,
  });
  return response.parsedJson;
}
```

### 第25项：JD智能生成
```typescript
async generateJD(data: any) {
  const response = await this.llmService.invoke({
    scene: AIScene.JD_GENERATION,
    userMessage: `生成${data.job_title}的职位描述`,
  });
  return response.parsedJson;
}
```

## 下一步
1. 验证当前编译是否通过
2. 批量改造剩余4个AI功能
3. 处理P2级功能（文件上传、消息推送等）
