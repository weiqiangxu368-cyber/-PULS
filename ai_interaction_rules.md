# 高校招就处小程序 - AI模块输入输出规范

---

## 一、AI功能模块总览

| 模块名称 | 使用角色 | 功能定位 | AI能力 |
|---------|---------|---------|--------|
| AI岗位匹配 | 学生 | 根据简历和意向推荐岗位 | 智能匹配 |
| AI简历诊断 | 学生 | 简历全面检测评分 | 文本分析 |
| AI简历优化 | 学生 | 简历内容优化润色 | 文本生成 |
| AI简历制作 | 学生 | 一键生成专业简历 | 文本生成 |
| AI模拟面试 | 学生 | 模拟真实面试场景 | 对话交互 |
| AI JD助手 | 企业 | 智能生成职位描述 | 文本生成 |
| AI人岗匹配 | 企业 | 筛选匹配候选人 | 智能匹配 |
| AI面试出题 | 企业 | 生成面试题库 | 文本生成 |
| AI简历筛选 | 企业 | 智能筛选简历 | 文本分析 |

---

## 二、AI简历诊断

### 2.1 功能说明

对学生上传的简历进行全面检测，从多个维度进行评分，指出问题并给出修改建议。

### 2.2 输入规范

| 输入项 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| resume_id | LONG | 是 | 简历 id |
| resume_content | TEXT | 是 | 简历完整文本内容 |
| resume_file | FILE | 否 | 简历文件（PDF/Word/图片），可选 |
| target_position | STRING | 否 | 目标岗位（可选，用于针对性诊断） |
| diagnosis_type | ENUM | 是 | 诊断类型：full / partial |

**输入示例**：
```json
{
  "resume_id": 12345,
  "resume_content": "张三，男，2024届计算机科学与技术专业本科生...",
  "target_position": "前端开发工程师",
  "diagnosis_type": "full"
}
```

### 2.3 输出规范

| 输出项 | 类型 | 说明 |
|--------|------|------|
| overall_score | INT | 总体评分（0-100分） |
| dimension_scores | ARRAY | 各维度评分 |
| advantages | ARRAY | 优势列表 |
| problems | ARRAY | 问题列表 |
| suggestions | ARRAY | 修改建议 |
| keywords | ARRAY | 简历关键词提取 |
| summary | STRING | 总体评价 |

**输出示例**：
```json
{
  "overall_score": 72,
  "dimension_scores": [
    {
      "dimension": "基本信息",
      "score": 90,
      "comment": "信息完整，联系方式准确"
    },
    {
      "dimension": "教育背景",
      "score": 85,
      "comment": "学历背景突出，专业相关"
    },
    {
      "dimension": "技能特长",
      "score": 65,
      "comment": "技能描述过于简单，缺乏具体案例"
    },
    {
      "dimension": "项目经验",
      "score": 60,
      "comment": "项目描述不够详细，缺乏量化成果"
    },
    {
      "dimension": "实习经历",
      "score": 70,
      "comment": "有相关实习经历，但描述不够具体"
    }
  ],
  "advantages": [
    "学历背景优秀，计算机专业科班出身",
    "有前端开发相关实习经验",
    "掌握了主流前端技术栈",
    "项目经验较为丰富"
  ],
  "problems": [
    {
      "level": "high",
      "content": "技能描述过于笼统，未体现掌握程度",
      "location": "技能特长模块",
      "example": "精通HTML/CSS/JavaScript"
    },
    {
      "level": "high",
      "content": "项目经验缺乏量化成果展示",
      "location": "项目经验模块",
      "example": "未提及项目效果、性能提升等数据"
    },
    {
      "level": "medium",
      "content": "实习经历描述不够具体",
      "location": "实习经历模块",
      "example": "负责前端开发工作"
    },
    {
      "level": "low",
      "content": "缺少个人作品或GitHub链接",
      "location": "基本信息模块",
      "example": "建议添加作品集链接"
    }
  ],
  "suggestions": [
    {
      "priority": "high",
      "target": "技能描述优化",
      "content": "将技能分类展示，并标注熟练程度",
      "example": "前端：Vue.js（精通）、React（熟练）、TypeScript（熟悉）",
      "before": "精通HTML/CSS/JavaScript，熟悉Vue、React",
      "after": "前端基础：HTML5/CSS3/JavaScript（精通，3年经验）\n框架：Vue.js（精通，独立完成5个项目）、React（熟练，参与3个项目）\n工具：Webpack、Git、VS Code（熟练）"
    },
    {
      "priority": "high",
      "target": "项目成果量化",
      "content": "为项目添加量化成果，突出贡献",
      "example": "性能优化提升30%，用户满意度达95%",
      "before": "负责电商网站前端开发",
      "after": "负责电商网站前端开发，通过懒加载和代码分割优化，页面首屏加载时间从3s降至1.2s，性能提升60%"
    },
    {
      "priority": "medium",
      "target": "实习描述细化",
      "content": "详细描述实习期间的具体工作和成果",
      "example": "使用XX技术完成了XX功能，解决了XX问题",
      "before": "负责前端开发工作",
      "after": "负责公司官网和管理后台前端开发，使用Vue.js + ElementUI搭建后台管理系统，独立完成用户权限、数据报表等核心模块"
    },
    {
      "priority": "low",
      "target": "添加作品链接",
      "content": "添加GitHub或个人作品集链接",
      "example": "GitHub: github.com/zhangsan",
      "before": "无",
      "after": "GitHub: github.com/zhangsan（开源项目3个，Star 200+）\n个人博客: blog.zhangsan.com"
    }
  ],
  "keywords": [
    "前端开发",
    "Vue.js",
    "React",
    "JavaScript",
    "计算机专业",
    "实习经验"
  ],
  "summary": "您的简历整体质量良好，学历背景和技术栈清晰。主要问题在于技能描述和项目经验不够具体量化。建议重点优化项目成果展示，用数据说话，突出实际贡献。按照建议优化后，预计简历评分可提升至85分以上。"
}
```

### 2.4 展示形式

#### 页面布局

```
┌─────────────────────────────────────┐
│         AI简历诊断报告              │
├─────────────────────────────────────┤
│                                     │
│          总体评分                   │
│           [72分]                    │
│         ◐◐◐◐○○○○○○                 │
│                                     │
├─────────────────────────────────────┤
│  维度评分                           │
│  ┌─────────────────────────────┐   │
│  │ 基本信息  ████████░░  90分  │   │
│  │ 教育背景  ████████░░  85分  │   │
│  │ 技能特长  ██████░░░░  65分  │   │
│  │ 项目经验  ██████░░░░  60分  │   │
│  │ 实习经历  ███████░░░  70分  │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  ✅ 您的优势                        │
│  · 学历背景优秀，计算机专业科班出身 │
│  · 有前端开发相关实习经验           │
│  · 掌握了主流前端技术栈             │
│                                     │
├─────────────────────────────────────┤
│  ⚠️ 发现的问题                      │
│                                     │
│  【高优先级】                       │
│  🔴 技能描述过于笼统                │
│     位置：技能特长模块              │
│     问题：未体现掌握程度            │
│                                     │
│  【中优先级】                       │
│  🟡 实习经历描述不够具体            │
│     位置：实习经历模块              │
│                                     │
├─────────────────────────────────────┤
│  💡 修改建议                        │
│                                     │
│  ▼ 技能描述优化（高优先级）         │
│    建议将技能分类展示并标注熟练程度 │
│                                     │
│    原文：精通HTML/CSS/JavaScript   │
│    优化后：                         │
│    前端基础：HTML5/CSS3/JavaScript  │
│    （精通，3年经验）                │
│                                     │
│    [应用此建议]                     │
│                                     │
├─────────────────────────────────────┤
│          [重新诊断]                 │
└─────────────────────────────────────┘
```

#### 交互说明

1. **评分展示**：
   - 总分使用大字号+圆形进度条
   - 各维度使用横向进度条
   - 60分以下红色，60-80分黄色，80分以上绿色

2. **问题展示**：
   - 按优先级排序（高/中/低）
   - 不同优先级使用不同颜色标识
   - 点击展开详细说明

3. **建议应用**：
   - 每条建议提供"应用此建议"按钮
   - 点击后可一键应用到简历编辑
   - 支持逐条应用或批量应用

---

## 三、AI简历优化

### 3.1 功能说明

对简历的特定部分进行优化润色，提供原文对比和优化后的内容。

### 3.2 输入规范

| 输入项 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| resume_id | LONG | 是 | 简历 id |
| optimize_type | ENUM | 是 | 优化类型：project / internship / skill / self_intro / all |
| original_content | TEXT | 是 | 原始内容文本 |
| target_position | STRING | 否 | 目标岗位（针对性优化） |
| optimize_level | ENUM | 否 | 优化程度：conservative / moderate / aggressive |

**输入示例**：
```json
{
  "resume_id": 12345,
  "optimize_type": "project",
  "original_content": "负责电商网站前端开发，使用Vue.js开发页面",
  "target_position": "前端开发工程师",
  "optimize_level": "moderate"
}
```

### 3.3 输出规范

| 输出项 | 类型 | 说明 |
|--------|------|------|
| optimized_content | TEXT | 优化后内容 |
| changes | ARRAY | 修改点列表 |
| highlights | ARRAY | 亮点提取 |
| word_count_before | INT | 优化前字数 |
| word_count_after | INT | 优化后字数 |
| optimization_summary | STRING | 优化说明 |

**输出示例**：
```json
{
  "optimized_content": "主导电商网站前端架构设计与开发，采用Vue.js + Vuex + Vue Router技术栈，独立完成用户中心、商品详情、购物车等核心模块开发。通过组件化开发和代码复用，将开发效率提升40%；实施懒加载、图片压缩等优化策略，页面首屏加载时间从3.2s降至1.1s，性能提升65%。项目上线后月活用户达10万+，用户满意度95%。",
  "changes": [
    {
      "type": "add",
      "position": "开头",
      "content": "主导...架构设计与开发",
      "reason": "强调角色定位和技术深度"
    },
    {
      "type": "add",
      "position": "技术栈",
      "content": "Vue.js + Vuex + Vue Router技术栈",
      "reason": "展示完整技术能力"
    },
    {
      "type": "add",
      "position": "成果量化",
      "content": "开发效率提升40%、性能提升65%",
      "reason": "用数据说话，增强说服力"
    },
    {
      "type": "add",
      "position": "业务价值",
      "content": "月活用户10万+，满意度95%",
      "reason": "体现项目价值和影响力"
    }
  ],
  "highlights": [
    "主导架构设计",
    "独立完成核心模块",
    "开发效率提升40%",
    "性能优化65%",
    "月活10万+用户"
  ],
  "word_count_before": 23,
  "word_count_after": 156,
  "optimization_summary": "优化后内容增加了技术栈细节、量化成果和业务价值展示，从简单描述变为专业表达，突出了技术能力和项目贡献。字数从23字扩展到156字，信息量大幅提升。"
}
```

### 3.4 展示形式

#### 页面布局

```
┌─────────────────────────────────────┐
│         AI简历优化                  │
├─────────────────────────────────────┤
│  选择优化模块：                     │
│  [项目经验] [实习经历] [技能] [全部]│
│                                     │
├─────────────────────────────────────┤
│  对比视图                           │
│  ┌─────────────┬─────────────┐     │
│  │   原文      │   优化后    │     │
│  ├─────────────┼─────────────┤     │
│  │ 负责电商网  │ 主导电商网  │     │
│  │ 站前端开发  │ 站前端架构  │     │
│  │             │ 设计与开发  │     │
│  │             │             │     │
│  │ 使用Vue.js  │ 采用Vue.js  │     │
│  │ 开发页面    │ +Vuex+Vue   │     │
│  │             │ Router技术  │     │
│  │             │ 栈...       │     │
│  └─────────────┴─────────────┘     │
│                                     │
│  字数：23字 → 156字                │
│                                     │
├─────────────────────────────────────┤
│  📝 修改说明                        │
│                                     │
│  + 新增：主导架构设计与开发         │
│    理由：强调角色定位和技术深度     │
│                                     │
│  + 新增：技术栈详细描述             │
│    理由：展示完整技术能力           │
│                                     │
│  + 新增：量化成果（效率提升40%）    │
│    理由：用数据说话，增强说服力     │
│                                     │
├─────────────────────────────────────┤
│  ✨ 亮点提取                        │
│  · 主导架构设计                     │
│  · 独立完成核心模块                 │
│  · 开发效率提升40%                  │
│  · 性能优化65%                      │
│                                     │
├─────────────────────────────────────┤
│  [使用优化版本]  [重新优化]         │
└─────────────────────────────────────┘
```

#### 交互说明

1. **对比展示**：
   - 左右分栏对比原文和优化后内容
   - 新增内容绿色高亮
   - 删除内容红色标记
   - 修改内容黄色标记

2. **差异化高亮**：
   - 使用颜色标记不同类型的修改
   - 悬停显示修改原因

3. **一键应用**：
   - 提供"使用优化版本"按钮
   - 支持撤销操作

---

## 四、AI模拟面试

### 4.1 功能说明

模拟真实面试场景，AI扮演面试官，学生扮演求职者，进行多轮问答互动，最后给出点评。

### 4.2 输入规范

| 输入项 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| resume_id | LONG | 是 | 简历 id |
| target_position | STRING | 是 | 目标岗位 |
| interview_type | ENUM | 是 | 面试类型：technical / behavioral / mixed |
| difficulty_level | ENUM | 否 | 难度：easy / medium / hard |
| question_count | INT | 否 | 问题数量，默认10题 |
| session_id | STRING | 否 | 会话 id（后续对话必填） |
| user_answer | TEXT | 否 | 用户回答（对话阶段必填） |

**输入示例 - 开始面试**：
```json
{
  "resume_id": 12345,
  "target_position": "前端开发工程师",
  "interview_type": "technical",
  "difficulty_level": "medium",
  "question_count": 10
}
```

**输入示例 - 回答问题**：
```json
{
  "session_id": "interview_abc123",
  "user_answer": "Vue的响应式原理主要通过Object.defineProperty来实现..."
}
```

### 4.3 输出规范

| 输出项 | 类型 | 说明 |
|--------|------|------|
| session_id | STRING | 会话 id |
| stage | ENUM | 阶段：greeting / questioning / feedback / finished |
| current_question | OBJECT | 当前问题 |
| question_number | INT | 当前题号 |
| total_questions | INT | 总题数 |
| ai_response | STRING | AI 回复（问候/点评） |
| feedback | OBJECT | 回答反馈（回答后返回） |
| overall_evaluation | OBJECT | 总体评价（结束时返回） |

**输出示例 - 问候阶段**：
```json
{
  "session_id": "interview_abc123",
  "stage": "greeting",
  "ai_response": "您好，我是今天的面试官。我看过您的简历，您应聘的是前端开发工程师岗位。接下来我会问您一些技术问题，请尽量详细地回答。准备好了吗？",
  "current_question": null,
  "question_number": 0,
  "total_questions": 10
}
```

**输出示例 - 提问阶段**：
```json
{
  "session_id": "interview_abc123",
  "stage": "questioning",
  "current_question": {
    "id": 1,
    "category": "Vue框架",
    "difficulty": "medium",
    "content": "请介绍一下Vue的响应式原理，以及Vue 3相比Vue 2有哪些改进？",
    "follow_up_hints": [
      "Object.defineProperty vs Proxy",
      "依赖收集和触发",
      "性能优化"
    ]
  },
  "question_number": 1,
  "total_questions": 10,
  "ai_response": null
}
```

**输出示例 - 回答反馈**：
```json
{
  "session_id": "interview_abc123",
  "stage": "feedback",
  "current_question": {
    "id": 1,
    "category": "Vue框架"
  },
  "feedback": {
    "score": 85,
    "strengths": [
      "准确描述了Vue 2的响应式原理",
      "提到了Object.defineProperty的局限性",
      "知道Vue 3使用Proxy替代"
    ],
    "improvements": [
      "可以更详细地说明依赖收集的过程",
      "建议补充Vue 3 Proxy的具体优势",
      "可以举例说明响应式的实际应用场景"
    ],
    "reference_answer": "Vue 2使用Object.defineProperty劫持对象属性，通过getter进行依赖收集，setter触发更新...",
    "ai_comment": "回答整体不错，对Vue的响应式原理理解到位。建议在回答时多结合实际开发场景，让回答更有说服力。"
  },
  "question_number": 1,
  "total_questions": 10
}
```

**输出示例 - 总体评价**：
```json
{
  "session_id": "interview_abc123",
  "stage": "finished",
  "overall_evaluation": {
    "total_score": 82,
    "level": "良好",
    "dimension_scores": [
      {
        "dimension": "技术理解",
        "score": 85,
        "comment": "对前端核心技术有较好理解"
      },
      {
        "dimension": "表达能力",
        "score": 80,
        "comment": "表达清晰，但可以更简洁"
      },
      {
        "dimension": "问题分析",
        "score": 75,
        "comment": "分析问题思路清晰，但深度有待提升"
      },
      {
        "dimension": "实战应用",
        "score": 88,
        "comment": "能结合实际项目经验回答"
      }
    ],
    "strengths": [
      "Vue框架理解透彻，能准确阐述原理",
      "有实际项目经验，能结合场景回答",
      "学习能力强，了解新技术趋势",
      "沟通表达清晰有条理"
    ],
    "weaknesses": [
      "部分技术细节掌握不够深入",
      "回答有时过于冗长，缺乏重点",
      "算法基础需要加强",
      "系统设计能力有待提升"
    ],
    "suggestions": [
      "深入学习Vue源码，理解底层实现",
      "练习用STAR法则结构化回答问题",
      "加强算法和数据结构学习",
      "多关注大型项目的架构设计"
    ],
    "recommended_resources": [
      "Vue.js官方文档 - 深入响应式原理",
      "《JavaScript高级程序设计》",
      "LeetCode算法练习",
      "前端架构设计相关文章"
    ],
    "next_steps": [
      "继续巩固前端基础知识",
      "增加项目实战经验",
      "提升算法和系统设计能力",
      "多参加模拟面试练习"
    ]
  },
  "ai_closing": "感谢您参加本次模拟面试！您的表现总体良好，技术基础扎实。建议按照上述建议继续提升，相信您一定能找到心仪的工作。加油！"
}
```

### 4.4 展示形式

#### 页面布局

```
┌─────────────────────────────────────┐
│         AI模拟面试                  │
│         前端开发工程师              │
│         进度：3/10题                │
├─────────────────────────────────────┤
│                                     │
│  [面试官]                           │
│  ┌─────────────────────────────┐   │
│  │ 请介绍一下Vue的响应式原理   │   │
│  │ 以及Vue 3相比Vue 2有哪些    │   │
│  │ 改进？                      │   │
│  └─────────────────────────────┘   │
│                                     │
│  [您]                               │
│  ┌─────────────────────────────┐   │
│  │ Vue的响应式原理主要通过     │   │
│  │ Object.defineProperty来     │   │
│  │ 实现...                     │   │
│  └─────────────────────────────┘   │
│                                     │
│  [AI点评]                           │
│  ┌─────────────────────────────┐   │
│  │ 评分：85分                  │   │
│  │ ✅ 准确描述了响应式原理     │   │
│  │ 💡 可以补充依赖收集过程     │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  [输入您的回答...]                  │
│                                     │
│  [发送]  [跳过此题]                 │
└─────────────────────────────────────┘
```

#### 交互说明

1. **对话式交互**：
   - 模拟微信聊天界面
   - AI消息左对齐，用户消息右对齐
   - 实时显示AI"正在输入"状态

2. **即时反馈**：
   - 每题回答后立即给出点评
   - 显示得分和改进建议
   - 可查看参考答案

3. **进度提示**：
   - 顶部显示面试进度条
   - 实时更新已完成题数

---

## 五、AI人岗匹配

### 5.1 功能说明

根据岗位要求和学生简历，计算匹配度，提取匹配标签，给出推荐理由。

### 5.2 输入规范

| 输入项 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| job_id | LONG | 是 | 岗位 id（企业端） |
| resume_id | LONG | 是 | 简历 id（企业端） |
| student_id | LONG | 是 | 学生 id（学生端批量匹配） |
| job_requirements | OBJECT | 是 | 岗位要求详情 |
| resume_data | OBJECT | 是 | 简历数据详情 |

**输入示例**：
```json
{
  "job_id": 67890,
  "resume_id": 12345,
  "job_requirements": {
    "position": "前端开发工程师",
    "education": "本科及以上",
    "experience": "1-3年",
    "skills": ["Vue.js", "React", "JavaScript", "TypeScript"],
    "responsibilities": "负责公司前端开发工作..."
  },
  "resume_data": {
    "education": "本科 - 计算机科学与技术",
    "experience": "实习1年",
    "skills": ["Vue.js", "JavaScript", "HTML", "CSS"],
    "projects": [
      {
        "name": "电商网站",
        "description": "使用Vue.js开发..."
      }
    ]
  }
}
```

### 5.3 输出规范

| 输出项 | 类型 | 说明 |
|--------|------|------|
| match_score | INT | 匹配度评分（0-100） |
| match_level | ENUM | 匹配等级：excellent / good / fair / poor |
| match_tags | ARRAY | 匹配标签 |
| dimension_match | ARRAY | 各维度匹配情况 |
| reasons | ARRAY | 推荐理由 |
| gaps | ARRAY | 差距分析 |
| suggestions | ARRAY | 提升建议 |

**输出示例**：
```json
{
  "match_score": 78,
  "match_level": "good",
  "match_tags": [
    {
      "tag": "专业对口",
      "match": true,
      "description": "计算机科学与技术专业"
    },
    {
      "tag": "技术匹配",
      "match": true,
      "description": "掌握Vue.js、JavaScript等核心技术"
    },
    {
      "tag": "有项目经验",
      "match": true,
      "description": "有电商网站开发经验"
    },
    {
      "tag": "学历达标",
      "match": true,
      "description": "本科学历符合要求"
    },
    {
      "tag": "经验不足",
      "match": false,
      "description": "要求1-3年经验，目前实习1年"
    },
    {
      "tag": "TypeScript",
      "match": false,
      "description": "岗位要求TypeScript，暂未掌握"
    }
  ],
  "dimension_match": [
    {
      "dimension": "学历要求",
      "required": "本科及以上",
      "actual": "本科",
      "match": true,
      "score": 100,
      "comment": "学历完全符合要求"
    },
    {
      "dimension": "工作经验",
      "required": "1-3年",
      "actual": "实习1年",
      "match": false,
      "score": 60,
      "comment": "实习经验略少于要求，但可培养"
    },
    {
      "dimension": "技术栈",
      "required": ["Vue.js", "React", "JavaScript", "TypeScript"],
      "actual": ["Vue.js", "JavaScript", "HTML", "CSS"],
      "match_rate": "50%",
      "score": 70,
      "matched": ["Vue.js", "JavaScript"],
      "unmatched": ["React", "TypeScript"],
      "comment": "掌握一半所需技术，建议学习React和TypeScript"
    },
    {
      "dimension": "项目经验",
      "required": "前端开发相关项目",
      "actual": "电商网站前端开发",
      "match": true,
      "score": 85,
      "comment": "项目经验相关，有实际开发能力"
    }
  ],
  "reasons": [
    {
      "priority": 1,
      "reason": "专业背景匹配",
      "detail": "计算机专业科班出身，基础知识扎实"
    },
    {
      "priority": 2,
      "reason": "核心技术掌握良好",
      "detail": "熟练掌握Vue.js和JavaScript，能快速上手"
    },
    {
      "priority": 3,
      "reason": "有相关项目经验",
      "detail": "电商网站开发经验与岗位要求相关"
    },
    {
      "priority": 4,
      "reason": "学习能力强",
      "detail": "从简历看学习能力不错，可培养潜力大"
    }
  ],
  "gaps": [
    {
      "gap": "工作经验不足",
      "severity": "medium",
      "description": "要求1-3年经验，目前实习1年",
      "suggestion": "可以通过更多项目经验弥补"
    },
    {
      "gap": "缺少React经验",
      "severity": "medium",
      "description": "岗位要求React，但简历未体现",
      "suggestion": "建议学习React框架，完成1-2个React项目"
    },
    {
      "gap": "TypeScript未掌握",
      "severity": "low",
      "description": "TypeScript越来越重要",
      "suggestion": "建议学习TypeScript，提升代码质量"
    }
  ],
  "suggestions": [
    "在简历中突出Vue.js项目经验和成果",
    "学习React框架，补充技术栈",
    "学习TypeScript，提升代码规范性",
    "积累更多项目经验，弥补工作经验不足"
  ]
}
```

### 5.4 展示形式

#### 页面布局

```
┌─────────────────────────────────────┐
│         AI人岗匹配分析              │
├─────────────────────────────────────┤
│                                     │
│          匹配度：78分               │
│          【良好匹配】               │
│         ◐◐◐◐◐◐◐○○○                 │
│                                     │
├─────────────────────────────────────┤
│  匹配标签                           │
│                                     │
│  ✅ 专业对口    ✅ 技术匹配          │
│  ✅ 有项目经验  ✅ 学历达标          │
│  ⭕ 经验不足    ⭕ TypeScript        │
│                                     │
├─────────────────────────────────────┤
│  维度匹配详情                       │
│                                     │
│  学历要求  ██████████  100%  ✅    │
│  工作经验  ██████░░░░   60%  ⚠️    │
│  技术栈    ███████░░░   70%  🟡    │
│  项目经验  ████████░░   85%  ✅    │
│                                     │
├─────────────────────────────────────┤
│  💡 推荐理由                        │
│                                     │
│  1. 专业背景匹配                    │
│     计算机专业科班出身，基础扎实    │
│                                     │
│  2. 核心技术掌握良好                │
│     熟练掌握Vue.js和JavaScript      │
│                                     │
│  3. 有相关项目经验                  │
│     电商网站开发经验与岗位相关      │
│                                     │
├─────────────────────────────────────┤
│  ⚠️ 差距分析                        │
│                                     │
│  【中等】工作经验不足               │
│  要求1-3年，目前实习1年             │
│  建议：通过更多项目经验弥补         │
│                                     │
│  【中等】缺少React经验              │
│  岗位要求React，简历未体现          │
│  建议：学习React框架                │
│                                     │
├─────────────────────────────────────┤
│  [查看岗位详情]  [继续匹配其他]     │
└─────────────────────────────────────┘
```

#### 交互说明

1. **匹配度展示**：
   - 使用圆形进度条显示总分
   - 60分以下红色，60-80分黄色，80分以上绿色

2. **标签展示**：
   - 匹配标签绿色勾选
   - 不匹配标签灰色标记

3. **详情展开**：
   - 点击维度查看详细对比
   - 显示要求和实际差距

---

## 六、AI JD生成（AI JD助手）

### 6.1 功能说明

根据企业输入的岗位基本信息，智能生成完整的职位描述（JD）。

### 6.2 输入规范

| 输入项 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| position | STRING | 是 | 岗位名称 |
| department | STRING | 否 | 所属部门 |
| job_type | ENUM | 是 | 岗位类型：full_time / part_time / intern |
| salary_range | OBJECT | 否 | 薪资范围 |
| required_skills | ARRAY | 否 | 必需技能列表 |
| preferred_skills | ARRAY | 否 | 加分技能列表 |
| industry | STRING | 否 | 行业领域 |
| company_scale | ENUM | 否 | 公司规模 |
| additional_info | TEXT | 否 | 补充信息 |

**输入示例**：
```json
{
  "position": "前端开发工程师",
  "department": "技术研发部",
  "job_type": "full_time",
  "salary_range": {
    "min": 15000,
    "max": 25000,
    "type": "monthly"
  },
  "required_skills": ["Vue.js", "JavaScript", "HTML", "CSS"],
  "preferred_skills": ["React", "TypeScript", "Node.js"],
  "industry": "互联网",
  "company_scale": "150-500人",
  "additional_info": "希望候选人有电商项目经验"
}
```

### 6.3 输出规范

| 输出项 | 类型 | 说明 |
|--------|------|------|
| job_title | STRING | 岗位名称 |
| job_summary | STRING | 岗位简介 |
| responsibilities | ARRAY | 岗位职责 |
| requirements | ARRAY | 任职要求 |
| preferred_qualifications | ARRAY | 加分项 |
| benefits | ARRAY | 福利待遇建议 |
| career_path | STRING | 职业发展路径 |
| highlights | ARRAY | 岗位亮点 |
| keywords | ARRAY | 关键词标签 |

**输出示例**：
```json
{
  "job_title": "前端开发工程师",
  "job_summary": "我们正在寻找一位充满激情的前端开发工程师加入我们的技术研发团队。您将负责公司核心产品的前端开发工作，与产品、设计、后端团队紧密协作，打造优秀的用户体验。",
  "responsibilities": [
    {
      "order": 1,
      "content": "负责公司Web端产品的开发和维护，确保代码质量和性能",
      "details": "使用Vue.js框架开发单页面应用，编写高质量、可维护的前端代码"
    },
    {
      "order": 2,
      "content": "与产品经理、UI设计师协作，完成页面设计和交互实现",
      "details": "根据设计稿实现高保真页面，优化用户交互体验"
    },
    {
      "order": 3,
      "content": "与后端工程师对接，完成接口联调和数据交互",
      "details": "使用Axios等工具与后端API对接，处理数据展示和业务逻辑"
    },
    {
      "order": 4,
      "content": "优化前端性能，提升页面加载速度和用户体验",
      "details": "通过代码分割、懒加载等技术优化性能，提升用户满意度"
    },
    {
      "order": 5,
      "content": "参与前端技术选型和架构设计，推动技术升级",
      "details": "关注前端技术发展，提出技术改进建议"
    }
  ],
  "requirements": [
    {
      "category": "学历要求",
      "content": "本科及以上学历，计算机相关专业优先"
    },
    {
      "category": "工作经验",
      "content": "1-3年前端开发经验，有完整项目经验"
    },
    {
      "category": "技术能力",
      "content": "精通HTML5、CSS3、JavaScript，熟悉ES6+语法",
      "must_have": true
    },
    {
      "category": "框架技能",
      "content": "熟练掌握Vue.js框架，理解其核心原理和生态系统",
      "must_have": true
    },
    {
      "category": "工具使用",
      "content": "熟悉前端构建工具（Webpack/Vite）和版本管理（Git）"
    },
    {
      "category": "沟通能力",
      "content": "良好的沟通能力和团队协作精神，责任心强"
    }
  ],
  "preferred_qualifications": [
    {
      "content": "有React、Angular等其他前端框架经验",
      "priority": "high"
    },
    {
      "content": "熟悉TypeScript，有实际项目应用经验",
      "priority": "high"
    },
    {
      "content": "有Node.js后端开发经验",
      "priority": "medium"
    },
    {
      "content": "有电商、SaaS平台开发经验",
      "priority": "high"
    },
    {
      "content": "有GitHub开源项目或技术博客",
      "priority": "low"
    },
    {
      "content": "了解前端工程化、模块化、组件化",
      "priority": "medium"
    }
  ],
  "benefits": [
    "薪资：15K-25K/月，14薪",
    "五险一金，补充商业保险",
    "弹性工作时间，不打卡",
    "年度体检，健身补贴",
    "带薪年假，节日福利",
    "技术培训，职业发展支持",
    "舒适的办公环境，免费零食饮料"
  ],
  "career_path": "前端开发工程师 → 高级前端工程师 → 前端技术专家/前端架构师 → 技术总监",
  "highlights": [
    {
      "icon": "💰",
      "title": "薪资优厚",
      "description": "行业竞争力薪资，14薪+年终奖"
    },
    {
      "icon": "🚀",
      "title": "成长空间大",
      "description": "技术驱动型团队，学习氛围浓厚"
    },
    {
      "icon": "⏰",
      "title": "工作弹性",
      "description": "弹性工作制，拒绝996"
    },
    {
      "icon": "🛠️",
      "title": "技术栈先进",
      "description": "使用主流技术栈，技术氛围好"
    }
  ],
  "keywords": [
    "前端开发",
    "Vue.js",
    "JavaScript",
    "Web开发",
    "互联网",
    "电商经验"
  ]
}
```

### 6.4 展示形式

#### 页面布局

```
┌─────────────────────────────────────┐
│         AI JD助手                   │
├─────────────────────────────────────┤
│  基本信息                           │
│  岗位名称：[前端开发工程师    ]     │
│  岗位类型：[全职 ▼]                 │
│  薪资范围：[15]K - [25]K            │
│                                     │
│  技能要求（可选）                   │
│  必需技能：[Vue.js] [JavaScript]    │
│  加分技能：[React] [TypeScript]     │
│                                     │
│  补充信息（可选）                   │
│  [希望候选人有电商项目经验...   ]   │
│                                     │
│         [生成岗位描述]              │
├─────────────────────────────────────┤
│  📄 生成的岗位描述                  │
│                                     │
│  【岗位简介】                       │
│  我们正在寻找一位充满激情的前端     │
│  开发工程师加入我们的技术研发团队   │
│                                     │
│  【岗位职责】                       │
│  1. 负责公司Web端产品的开发...      │
│  2. 与产品经理、UI设计师协作...     │
│  3. 与后端工程师对接...             │
│                                     │
│  【任职要求】                       │
│  · 本科及以上学历，计算机相关...    │
│  · 1-3年前端开发经验...             │
│  · 精通HTML5、CSS3、JavaScript...   │
│                                     │
│  【加分项】                         │
│  · 有React、Angular等其他框架经验   │
│  · 熟悉TypeScript...                │
│                                     │
│  【岗位亮点】                       │
│  💰 薪资优厚  🚀 成长空间大         │
│  ⏰ 工作弹性  🛠️ 技术栈先进         │
│                                     │
├─────────────────────────────────────┤
│  [编辑修改]  [直接发布]             │
└─────────────────────────────────────┘
```

#### 交互说明

1. **分步输入**：
   - 基本信息、技能要求、补充信息分步骤填写
   - 必填项标记，选填项可跳过

2. **生成预览**：
   - 生成后展示完整JD预览
   - 支持逐段编辑修改

3. **一键发布**：
   - 确认无误后直接发布
   - 或保存为草稿

---

## 七、其他AI模块规范

### 7.1 AI简历制作

**功能说明**：根据学生填写的信息，一键生成专业简历模板

**输入**：
- 基本信息：姓名、性别、联系方式、教育背景
- 技能特长
- 项目经验
- 实习经历
- 奖项荣誉

**输出**：
- 格式化的简历内容
- 多套模板选择
- 导出PDF/Word

### 7.2 AI岗位匹配（学生端）

**功能说明**：根据学生简历和求职意向，推荐适合的岗位

**输入**：
- 简历信息
- 求职意向（岗位、城市、薪资期望）
- 过滤条件

**输出**：
- 推荐岗位列表
- 每个岗位的匹配度
- 推荐理由

### 7.3 AI面试出题

**功能说明**：根据岗位要求，生成面试题库

**输入**：
- 岗位信息
- 题目类型（技术/行为/案例）
- 难度等级
- 题目数量

**输出**：
- 面试题目列表
- 参考答案
- 评分标准

### 7.4 AI简历筛选

**功能说明**：企业批量筛选投递的简历

**输入**：
- 岗位要求
- 简历列表
- 筛选标准

**输出**：
- 简历排序（按匹配度）
- 筛选标签
- 批量筛选结果

---

## 八、通用交互规范

### 8.1 加载状态

```
AI分析中，请稍候...
◐◐◐○○○○○○○
```

- 显示加载动画和进度提示
- 预估时间超过5秒显示进度条
- 提供取消操作按钮

### 8.2 错误处理

| 错误类型 | 提示信息 | 处理方式 |
|---------|---------|---------|
| 内容为空 | 请输入需要分析的内容 | 阻止提交 |
| 内容过长 | 内容超过字数限制，请精简后重试 | 阻止提交 |
| 网络错误 | 网络连接失败，请检查网络后重试 | 提供重试按钮 |
| AI服务异常 | AI服务暂时不可用，请稍后重试 | 提供重试按钮 |
| 结果不满意 | 对结果不满意？点击重新生成 | 提供重新生成按钮 |

### 8.3 次数限制

| AI功能 | 每日免费次数 | 说明 |
|--------|-------------|------|
| AI简历诊断 | 3次 | 可购买额外次数 |
| AI简历优化 | 5次 | 每部分单独计算 |
| AI模拟面试 | 1次 | 完整面试流程 |
| AI人岗匹配 | 无限制 | - |
| AI JD生成 | 5次 | - |

### 8.4 结果保存

- 所有AI交互结果保存到数据库
- 学生可查看历史AI分析记录
- 企业可查看历史生成的JD

---

## 九、AI模型调用规范

### 9.1 调用参数

| 参数 | 说明 | 默认值 |
|------|------|--------|
| model | AI模型版本 | gpt-4 |
| temperature | 创造性程度（0-1） | 0.7 |
| max_tokens | 最大输出token数 | 根据功能设定 |
| top_p | 多样性控制 | 0.9 |

### 9.2 Token计算

| AI功能 | 输入Token预估 | 输出Token预估 | 总Token预估 |
|--------|--------------|--------------|------------|
| AI简历诊断 | 1500 | 2000 | 3500 |
| AI简历优化 | 1000 | 1500 | 2500 |
| AI模拟面试（单轮） | 500 | 800 | 1300 |
| AI人岗匹配 | 2000 | 1000 | 3000 |
| AI JD生成 | 500 | 1500 | 2000 |

### 9.3 响应时间要求

| AI功能 | 响应时间要求 | 超时处理 |
|--------|-------------|---------|
| AI简历诊断 | < 10秒 | 提示稍后查看结果 |
| AI简历优化 | < 8秒 | 提供重新生成 |
| AI模拟面试 | < 3秒 | 显示"正在思考" |
| AI人岗匹配 | < 5秒 | 缓存常用结果 |
| AI JD生成 | < 8秒 | 提供重新生成 |

---

**输出完成，停止等待确认。**
