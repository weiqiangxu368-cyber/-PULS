import { View, Text, Textarea, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText,
  ChevronRight,
  ChevronLeft,
  Download,
  Eye,
  Check,
  User,
  GraduationCap,
  FolderDot,
  Wrench,
  Palette,
  RotateCcw,
  Sparkles,
  Maximize2,
  Pencil,
  Mail,
  Phone,
  Briefcase,
  Code,
  Award,
  Globe,
  X
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * AI简历制作页面
 * 多步骤表单：信息填写 → 模板选择 → AI生成 → 预览编辑 → 导出
 */

// 步骤
type Step = 'info' | 'template' | 'generate' | 'preview' | 'export';

// 基本信息
interface BasicInfo {
  name: string;
  gender: string;
  age: string;
  phone: string;
  email: string;
  targetPosition: string;
  expectedSalary: string;
  selfIntroduction: string;
}

// 教育背景
interface Education {
  school: string;
  degree: string;
  major: string;
  startTime: string;
  endTime: string;
  courses: string;
  gpa: string;
}

// 项目经验
interface Project {
  name: string;
  role: string;
  techStack: string;
  startTime: string;
  endTime: string;
  description: string;
  results: string;
}

// 技能特长
interface Skills {
  technical: string;
  languages: string;
  certificates: string;
  other: string;
}

// 简历模板
interface ResumeTemplate {
  id: number;
  name: string;
  category: string;
  description: string;
  previewColor: string;
}

// 生成的简历内容
interface GeneratedResume {
  resume_id: number;
  sections: {
    personal_info: any;
    education: any[];
    experience: any[];
    projects: any[];
    skills: any;
  };
  html_content: string;
  suggestions: string[];
}

const ResumeMakerPage = () => {
  // 当前步骤
  const [currentStep, setCurrentStep] = useState<Step>('info');
  const [loading, setLoading] = useState(false);

  // 基本信息
  const [basicInfo, setBasicInfo] = useState<BasicInfo>({
    name: '',
    gender: '男',
    age: '',
    phone: '',
    email: '',
    targetPosition: '前端工程师',
    expectedSalary: '',
    selfIntroduction: ''
  });

  // 教育背景
  const [educations, setEducations] = useState<Education[]>([
    {
      school: '',
      degree: '本科',
      major: '',
      startTime: '',
      endTime: '',
      courses: '',
      gpa: ''
    }
  ]);

  // 项目经验
  const [projects, setProjects] = useState<Project[]>([
    {
      name: '',
      role: '',
      techStack: '',
      startTime: '',
      endTime: '',
      description: '',
      results: ''
    }
  ]);

  // 技能特长
  const [skills, setSkills] = useState<Skills>({
    technical: '',
    languages: '',
    certificates: '',
    other: ''
  });

  // 选中的模板
  const [selectedTemplate, setSelectedTemplate] = useState<number>(1);

  // 生成的简历
  const [generatedResume, setGeneratedResume] = useState<GeneratedResume | null>(null);

  // 模板列表
  const templates: ResumeTemplate[] = [
    {
      id: 1,
      name: '简约蓝',
      category: '简约风',
      description: '适合技术岗位，简洁专业',
      previewColor: 'bg-blue-500'
    },
    {
      id: 2,
      name: '商务灰',
      category: '商务风',
      description: '适合管理岗位，稳重可靠',
      previewColor: 'bg-gray-600'
    },
    {
      id: 3,
      name: '活力橙',
      category: '创意风',
      description: '适合设计运营，活力四射',
      previewColor: 'bg-orange-500'
    },
    {
      id: 4,
      name: '科技绿',
      category: '技术风',
      description: '适合研发岗位，科技感强',
      previewColor: 'bg-green-600'
    }
  ];

  // 步骤标题
  const stepTitles = {
    info: '信息填写',
    template: '模板选择',
    generate: 'AI生成',
    preview: '预览编辑',
    export: '导出简历'
  };

  // 预览模式：preview-预览，edit-编辑
  const [previewMode, setPreviewMode] = useState<'preview' | 'edit'>('preview');
  
  // 全屏预览
  const [fullscreenPreview, setFullscreenPreview] = useState(false);

  // 获取当前模板的主题色
  const getTemplateTheme = () => {
    const themeMap: Record<number, { primary: string; secondary: string; accent: string }> = {
      1: { primary: '#2563EB', secondary: '#3B82F6', accent: '#EFF6FF' }, // 简约蓝
      2: { primary: '#4B5563', secondary: '#6B7280', accent: '#F3F4F6' }, // 商务灰
      3: { primary: '#EA580C', secondary: '#F97316', accent: '#FFF7ED' }, // 活力橙
      4: { primary: '#059669', secondary: '#10B981', accent: '#ECFDF5' }  // 科技绿
    };
    return themeMap[selectedTemplate] || themeMap[1];
  };

  // 简历分节标题组件
  const SectionTitle = ({ title, color, icon }: { title: string; color: string; icon?: React.ReactNode }) => (
    <View className="flex flex-row items-center gap-2">
      <View className="w-1 h-4 rounded-full" style={{ backgroundColor: color }} />
      {icon}
      <Text className="text-sm font-semibold text-gray-900">{title}</Text>
    </View>
  );

  // 验证手机号格式
  const validatePhone = (phone: string): boolean => {
    return /^1[3-9]\d{9}$/.test(phone);
  };

  // 验证邮箱格式
  const validateEmail = (email: string): boolean => {
    if (!email) return true; // 邮箱非必填
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
  };

  // 下一步
  const handleNext = () => {
    const steps: Step[] = ['info', 'template', 'generate', 'preview', 'export'];
    const currentIndex = steps.indexOf(currentStep);
    
    // 信息填写步骤的验证
    if (currentStep === 'info') {
      if (!basicInfo.name.trim()) {
        Taro.showToast({ title: '请填写姓名', icon: 'none' });
        return;
      }
      if (!basicInfo.phone.trim()) {
        Taro.showToast({ title: '请填写联系电话', icon: 'none' });
        return;
      }
      if (!validatePhone(basicInfo.phone)) {
        Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
        return;
      }
      if (basicInfo.email && !validateEmail(basicInfo.email)) {
        Taro.showToast({ title: '请输入正确的邮箱格式', icon: 'none' });
        return;
      }
    }
    
    if (currentIndex < steps.length - 1) {
      const nextStep = steps[currentIndex + 1];
      
      // 如果是从模板选择进入生成，先调用AI生成
      if (currentStep === 'template') {
        handleGenerateResume();
      } else {
        setCurrentStep(nextStep);
      }
    }
  };

  // 上一步
  const handlePrev = () => {
    const steps: Step[] = ['info', 'template', 'generate', 'preview', 'export'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  // AI生成简历
  const handleGenerateResume = async () => {
    setLoading(true);
    try {
      // 构建符合后端接口的数据结构
      const requestData = {
        targetPosition: basicInfo.targetPosition || '前端工程师',
        education: educations.map(edu => ({
          school: edu.school,
          degree: edu.degree,
          major: edu.major,
          time: edu.startTime && edu.endTime ? `${edu.startTime} - ${edu.endTime}` : '',
          gpa: edu.gpa,
          courses: edu.courses,
        })),
        experiences: projects.filter(p => p.name).map(proj => ({
          name: proj.name,
          role: proj.role,
          techStack: proj.techStack,
          time: proj.startTime && proj.endTime ? `${proj.startTime} - ${proj.endTime}` : '',
          description: proj.description,
          results: proj.results,
        })),
        skills: [
          ...(skills.technical ? skills.technical.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : []),
          ...(skills.languages ? skills.languages.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : []),
          ...(skills.certificates ? skills.certificates.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : []),
        ],
        template: templates.find(t => t.id === selectedTemplate)?.name || '简约蓝',
      };


      const res = await Network.request({
        url: '/api/student/ai-assist/resume-generate',
        method: 'POST',
        data: requestData,
        timeout: 120000, // AI生成需要较长时间，设置120秒超时
      });


      if (res.data.code === 200 && res.data.data) {
        // 转换后端响应为前端期望的格式
        const responseData = res.data.data;
        const generatedContent = responseData.content || {};
        
        setGeneratedResume({
          resume_id: responseData.resumeId,
          sections: {
            personal_info: {
              name: basicInfo.name,
              phone: basicInfo.phone,
              email: basicInfo.email,
              target_position: basicInfo.targetPosition,
              self_introduction: generatedContent.summary || generatedContent.personal_summary || basicInfo.selfIntroduction,
            },
            education: generatedContent.education || educations.map(edu => ({
              school: edu.school,
              degree: edu.degree,
              major: edu.major,
              time: edu.startTime && edu.endTime ? `${edu.startTime} - ${edu.endTime}` : '',
              gpa: edu.gpa,
            })),
            experience: [],
            projects: generatedContent.workExperience || generatedContent.work_experience || projects.filter(p => p.name).map(proj => ({
              name: proj.name,
              role: proj.role,
              tech_stack: proj.techStack,
              time: proj.startTime && proj.endTime ? `${proj.startTime} - ${proj.endTime}` : '',
              description: proj.description,
              results: proj.results,
            })),
            skills: {
              technical: typeof generatedContent.skills === 'string' 
                ? generatedContent.skills 
                : (generatedContent.skills?.join?.('、') || skills.technical),
              languages: skills.languages,
              certificates: skills.certificates,
            }
          },
          html_content: '',
          suggestions: []
        });
        setCurrentStep('preview');
        Taro.showToast({
          title: '简历生成成功',
          icon: 'success'
        });
      } else {
        Taro.showToast({
          title: res.data.message || '生成失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('生成简历失败:', error);
      Taro.showToast({
        title: '网络错误，请稍后重试',
        icon: 'none'
      });
    } finally {
      setLoading(false);
    }
  };

  // 导出简历
  const handleExport = async (format: 'pdf' | 'word' | 'image') => {
    if (!generatedResume) {
      Taro.showToast({
        title: '请先生成简历',
        icon: 'none'
      });
      return;
    }

    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/resume/export',
        method: 'POST',
        data: {
          resume_id: generatedResume.resume_id,
          format,
          template_id: selectedTemplate
        }
      });


      if (res.data.code === 200 && res.data.data) {
        Taro.showToast({
          title: '导出成功',
          icon: 'success'
        });
        
        // 在实际项目中，这里应该调用下载功能
        // Taro.downloadFile({ url: res.data.data.download_url })
      } else {
        Taro.showToast({
          title: res.data.msg || '导出失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('导出简历失败:', error);
      Taro.showToast({
        title: '网络错误，请稍后重试',
        icon: 'none'
      });
    } finally {
      setLoading(false);
    }
  };

  // 重新开始
  const handleReset = () => {
    setCurrentStep('info');
    setGeneratedResume(null);
  };

  // 添加教育背景
  const addEducation = () => {
    setEducations([...educations, {
      school: '',
      degree: '本科',
      major: '',
      startTime: '',
      endTime: '',
      courses: '',
      gpa: ''
    }]);
  };

  // 添加项目经验
  const addProject = () => {
    setProjects([...projects, {
      name: '',
      role: '',
      techStack: '',
      startTime: '',
      endTime: '',
      description: '',
      results: ''
    }]);
  };

  // 更新教育背景
  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const newEducations = [...educations];
    newEducations[index][field] = value;
    setEducations(newEducations);
  };

  // 更新项目经验
  const updateProject = (index: number, field: keyof Project, value: string) => {
    const newProjects = [...projects];
    newProjects[index][field] = value;
    setProjects(newProjects);
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部进度条 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6">
        <View className="flex flex-row items-center gap-2 mb-3">
          <FileText size={24} color="#FFFFFF" />
          <Text className="text-white text-lg font-semibold">AI简历制作</Text>
        </View>
        
        {/* 步骤指示器 */}
        <View className="flex flex-row items-center justify-between mt-4">
          {['info', 'template', 'generate', 'preview', 'export'].map((step, index) => {
            const isActive = step === currentStep;
            const isCompleted = ['info', 'template', 'generate', 'preview', 'export']
              .indexOf(currentStep) > index;
            
            return (
              <View key={step} className="flex flex-row items-center">
                <View
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isActive ? 'bg-white' : isCompleted ? 'bg-blue-300' : 'bg-blue-400'
                  }`}
                >
                  {isCompleted ? (
                    <Check size={16} color="#2563EB" />
                  ) : (
                    <Text
                      className={`text-sm font-medium ${isActive ? 'text-blue-600' : 'text-white'}`}
                    >
                      {index + 1}
                    </Text>
                  )}
                </View>
                {index < 4 && (
                  <View
                    className={`w-8 h-1 ${
                      isCompleted ? 'bg-blue-300' : 'bg-blue-400'
                    }`}
                  />
                )}
              </View>
            );
          })}
        </View>
        
        <Text className="text-blue-100 text-sm mt-3 text-center">
          {stepTitles[currentStep]}
        </Text>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Step 1: 信息填写 */}
        {currentStep === 'info' && (
          <View className="flex flex-col gap-4 pb-6">
            {/* 基本信息 */}
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <User size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">基本信息</Text>
                </View>
                
                <View className="flex flex-col gap-3">
                  <View className="flex flex-row gap-3">
                    <View className="flex-1">
                      <Text className="text-xs text-gray-500 mb-1">姓名 <Text className="text-red-500">*</Text></Text>
                      <View className="bg-gray-50 rounded-lg px-3 py-2">
                        <Textarea
                          className="w-full bg-transparent text-sm"
                          placeholder="请输入姓名"
                          value={basicInfo.name}
                          onInput={(e) => setBasicInfo({ ...basicInfo, name: e.detail.value })}
                          maxlength={20}
                        />
                      </View>
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs text-gray-500 mb-1">性别</Text>
                      <View className="flex flex-row gap-2">
                        {['男', '女'].map(g => (
                          <View
                            key={g}
                            className={`flex-1 py-2 rounded-lg text-center ${
                              basicInfo.gender === g ? 'bg-blue-500' : 'bg-gray-50'
                            }`}
                            onClick={() => setBasicInfo({ ...basicInfo, gender: g })}
                          >
                            <Text className={`text-sm ${basicInfo.gender === g ? 'text-white' : 'text-gray-600'}`}>
                              {g}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500 mb-1">联系电话 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="请输入11位手机号"
                        value={basicInfo.phone}
                        onInput={(e) => setBasicInfo({ ...basicInfo, phone: e.detail.value })}
                        maxlength={11}
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500 mb-1">邮箱</Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="请输入邮箱（选填）"
                        value={basicInfo.email}
                        onInput={(e) => setBasicInfo({ ...basicInfo, email: e.detail.value })}
                        maxlength={50}
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500 mb-1">目标岗位</Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="请输入目标岗位"
                        value={basicInfo.targetPosition}
                        onInput={(e) => setBasicInfo({ ...basicInfo, targetPosition: e.detail.value })}
                        maxlength={30}
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500 mb-1">自我介绍（选填）</Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="简单介绍一下自己..."
                        value={basicInfo.selfIntroduction}
                        onInput={(e) => setBasicInfo({ ...basicInfo, selfIntroduction: e.detail.value })}
                        maxlength={200}
                        style={{ minHeight: '60px' }}
                      />
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 教育背景 */}
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between mb-3">
                  <View className="flex flex-row items-center gap-2">
                    <GraduationCap size={18} color="#2563EB" />
                    <Text className="text-sm font-medium text-gray-900">教育背景</Text>
                  </View>
                  <Button size="sm" variant="outline" onClick={addEducation}>
                    + 添加
                  </Button>
                </View>

                {educations.map((edu, index) => (
                  <View key={index} className="flex flex-col gap-3 mb-4 pb-4 border-b border-gray-100 last:border-0">
                    <View className="flex flex-row gap-3">
                      <View className="flex-1">
                        <Text className="text-xs text-gray-500 mb-1">学校</Text>
                        <View className="bg-gray-50 rounded-lg px-3 py-2">
                          <Textarea
                            className="w-full bg-transparent text-sm"
                            placeholder="请输入学校名称"
                            value={edu.school}
                            onInput={(e) => updateEducation(index, 'school', e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="flex-1">
                        <Text className="text-xs text-gray-500 mb-1">学历</Text>
                        <View className="flex flex-row gap-2">
                          {['大专', '本科', '硕士', '博士'].map(d => (
                            <View
                              key={d}
                              className={`flex-1 py-2 rounded-lg text-center ${
                                edu.degree === d ? 'bg-blue-500' : 'bg-gray-50'
                              }`}
                              onClick={() => updateEducation(index, 'degree', d)}
                            >
                              <Text className={`text-xs ${edu.degree === d ? 'text-white' : 'text-gray-600'}`}>
                                {d}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </View>

                    <View>
                      <Text className="text-xs text-gray-500 mb-1">专业</Text>
                      <View className="bg-gray-50 rounded-lg px-3 py-2">
                        <Textarea
                          className="w-full bg-transparent text-sm"
                          placeholder="请输入专业"
                          value={edu.major}
                          onInput={(e) => updateEducation(index, 'major', e.detail.value)}
                        />
                      </View>
                    </View>

                    <View className="flex flex-row gap-3">
                      <View className="flex-1">
                        <Text className="text-xs text-gray-500 mb-1">入学时间</Text>
                        <View className="bg-gray-50 rounded-lg px-3 py-2">
                          <Textarea
                            className="w-full bg-transparent text-sm"
                            placeholder="如：2020.09"
                            value={edu.startTime}
                            onInput={(e) => updateEducation(index, 'startTime', e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="flex-1">
                        <Text className="text-xs text-gray-500 mb-1">毕业时间</Text>
                        <View className="bg-gray-50 rounded-lg px-3 py-2">
                          <Textarea
                            className="w-full bg-transparent text-sm"
                            placeholder="如：2024.06"
                            value={edu.endTime}
                            onInput={(e) => updateEducation(index, 'endTime', e.detail.value)}
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </CardContent>
            </Card>

            {/* 项目经验 */}
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between mb-3">
                  <View className="flex flex-row items-center gap-2">
                    <FolderDot size={18} color="#2563EB" />
                    <Text className="text-sm font-medium text-gray-900">项目经验</Text>
                  </View>
                  <Button size="sm" variant="outline" onClick={addProject}>
                    + 添加
                  </Button>
                </View>

                {projects.map((proj, index) => (
                  <View key={index} className="flex flex-col gap-3 mb-4 pb-4 border-b border-gray-100 last:border-0">
                    <View className="flex flex-row gap-3">
                      <View className="flex-1">
                        <Text className="text-xs text-gray-500 mb-1">项目名称</Text>
                        <View className="bg-gray-50 rounded-lg px-3 py-2">
                          <Textarea
                            className="w-full bg-transparent text-sm"
                            placeholder="请输入项目名称"
                            value={proj.name}
                            onInput={(e) => updateProject(index, 'name', e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="flex-1">
                        <Text className="text-xs text-gray-500 mb-1">项目角色</Text>
                        <View className="bg-gray-50 rounded-lg px-3 py-2">
                          <Textarea
                            className="w-full bg-transparent text-sm"
                            placeholder="如：前端开发"
                            value={proj.role}
                            onInput={(e) => updateProject(index, 'role', e.detail.value)}
                          />
                        </View>
                      </View>
                    </View>

                    <View>
                      <Text className="text-xs text-gray-500 mb-1">技术栈</Text>
                      <View className="bg-gray-50 rounded-lg px-3 py-2">
                        <Textarea
                          className="w-full bg-transparent text-sm"
                          placeholder="如：Vue、React、Node.js"
                          value={proj.techStack}
                          onInput={(e) => updateProject(index, 'techStack', e.detail.value)}
                        />
                      </View>
                    </View>

                    <View>
                      <Text className="text-xs text-gray-500 mb-1">项目描述</Text>
                      <View className="bg-gray-50 rounded-lg px-3 py-2">
                        <Textarea
                          className="w-full bg-transparent text-sm"
                          placeholder="描述项目背景、职责和成果..."
                          value={proj.description}
                          onInput={(e) => updateProject(index, 'description', e.detail.value)}
                          maxlength={300}
                          style={{ minHeight: '60px' }}
                        />
                      </View>
                    </View>
                  </View>
                ))}
              </CardContent>
            </Card>

            {/* 技能特长 */}
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Wrench size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">技能特长</Text>
                </View>

                <View className="flex flex-col gap-3">
                  <View>
                    <Text className="text-xs text-gray-500 mb-1">技术技能</Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="如：Vue.js、React、JavaScript、TypeScript..."
                        value={skills.technical}
                        onInput={(e) => setSkills({ ...skills, technical: e.detail.value })}
                        maxlength={200}
                        style={{ minHeight: '60px' }}
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500 mb-1">语言能力（选填）</Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="如：英语六级、雅思6.5..."
                        value={skills.languages}
                        onInput={(e) => setSkills({ ...skills, languages: e.detail.value })}
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500 mb-1">证书奖项（选填）</Text>
                    <View className="bg-gray-50 rounded-lg px-3 py-2">
                      <Textarea
                        className="w-full bg-transparent text-sm"
                        placeholder="如：计算机二级、优秀毕业生..."
                        value={skills.certificates}
                        onInput={(e) => setSkills({ ...skills, certificates: e.detail.value })}
                      />
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        )}

        {/* Step 2: 模板选择 */}
        {currentStep === 'template' && (
          <View className="flex flex-col gap-4 pb-6">
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Palette size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">选择简历模板</Text>
                </View>

                <View className="flex flex-col gap-3">
                  {templates.map(template => (
                    <View
                      key={template.id}
                      className={`p-4 rounded-lg border-2 ${
                        selectedTemplate === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <View className="flex flex-row items-start gap-3">
                        <View className={`w-16 h-20 rounded ${template.previewColor}`} />
                        <View className="flex-1">
                          <View className="flex flex-row items-center gap-2 mb-1">
                            <Text className="text-sm font-medium text-gray-900">
                              {template.name}
                            </Text>
                            <Badge variant="secondary">{template.category}</Badge>
                          </View>
                          <Text className="text-xs text-gray-500">{template.description}</Text>
                        </View>
                        {selectedTemplate === template.id && (
                          <Check size={20} color="#2563EB" />
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>
          </View>
        )}

        {/* Step 3: AI生成（中间状态，实际不会停留） */}
        {currentStep === 'generate' && (
          <View className="flex flex-col items-center justify-center py-20">
            <Sparkles size={48} color="#2563EB" />
            <Text className="text-base font-medium text-gray-900 mt-4">
              AI正在生成您的简历...
            </Text>
            <Text className="text-sm text-gray-500 mt-2">
              请稍候，预计需要10-15秒
            </Text>
          </View>
        )}

        {/* Step 4: 预览编辑 */}
        {currentStep === 'preview' && generatedResume && (
          <View className="flex flex-col gap-4 pb-6">
            {/* 预览模式切换 */}
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-row items-center gap-2">
                <Button
                  size="sm"
                  variant={previewMode === 'preview' ? 'default' : 'outline'}
                  onClick={() => setPreviewMode('preview')}
                >
                  <Eye size={14} color={previewMode === 'preview' ? '#FFFFFF' : '#2563EB'} />
                  <Text className="ml-1">预览</Text>
                </Button>
                <Button
                  size="sm"
                  variant={previewMode === 'edit' ? 'default' : 'outline'}
                  onClick={() => setPreviewMode('edit')}
                >
                  <Pencil size={14} color={previewMode === 'edit' ? '#FFFFFF' : '#2563EB'} />
                  <Text className="ml-1">编辑</Text>
                </Button>
              </View>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setFullscreenPreview(true)}
              >
                <Maximize2 size={14} color="#2563EB" />
              </Button>
            </View>

            {/* 专业简历预览卡片 */}
            <Card className="shadow-sm overflow-hidden">
              <CardContent className="p-0">
                {/* 简历头部 - 带主题色背景 */}
                <View 
                  className="p-5"
                  style={{ backgroundColor: getTemplateTheme().primary }}
                >
                  <View className="flex flex-row items-start justify-between">
                    <View className="flex-1">
                      <Text className="text-xl font-bold text-white">
                        {generatedResume.sections.personal_info.name || '姓名'}
                      </Text>
                      <Text className="text-base text-white mt-1 opacity-90">
                        {generatedResume.sections.personal_info.target_position || '目标岗位'}
                      </Text>
                    </View>
                    <View 
                      className="w-16 h-16 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                    >
                      <User size={32} color="#FFFFFF" />
                    </View>
                  </View>
                  
                  {/* 联系方式 */}
                  <View className="flex flex-row flex-wrap gap-4 mt-4">
                    {generatedResume.sections.personal_info.phone && (
                      <View className="flex flex-row items-center gap-1">
                        <Phone size={12} color="#FFFFFF" />
                        <Text className="text-xs text-white opacity-90">
                          {generatedResume.sections.personal_info.phone}
                        </Text>
                      </View>
                    )}
                    {generatedResume.sections.personal_info.email && (
                      <View className="flex flex-row items-center gap-1">
                        <Mail size={12} color="#FFFFFF" />
                        <Text className="text-xs text-white opacity-90">
                          {generatedResume.sections.personal_info.email}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* 简历主体内容 */}
                <View className="p-4">
                  {/* 自我介绍 */}
                  {generatedResume.sections.personal_info.self_introduction && (
                    <View className="mb-4">
                      <SectionTitle 
                        title="个人简介" 
                        color={getTemplateTheme().primary}
                        icon={<User size={14} color={getTemplateTheme().primary} />}
                      />
                      <Text className="text-sm text-gray-700 leading-relaxed mt-2">
                        {generatedResume.sections.personal_info.self_introduction}
                      </Text>
                    </View>
                  )}

                  {/* 教育背景 */}
                  {generatedResume.sections.education.length > 0 && (
                    <View className="mb-4">
                      <SectionTitle 
                        title="教育背景" 
                        color={getTemplateTheme().primary}
                        icon={<GraduationCap size={14} color={getTemplateTheme().primary} />}
                      />
                      {generatedResume.sections.education.map((edu: any, idx: number) => (
                        <View key={idx} className="mt-3 pl-3 border-l-2" style={{ borderColor: getTemplateTheme().secondary }}>
                          <View className="flex flex-row justify-between items-start">
                            <View className="flex-1">
                              <Text className="text-sm font-semibold text-gray-900">{edu.school}</Text>
                              <Text className="text-xs text-gray-600 mt-1">{edu.major} · {edu.degree}</Text>
                            </View>
                            <Text className="text-xs text-gray-500">{edu.time}</Text>
                          </View>
                          {edu.gpa && (
                            <View className="flex flex-row items-center gap-1 mt-1">
                              <Award size={10} color={getTemplateTheme().primary} />
                              <Text className="text-xs text-gray-500">GPA: {edu.gpa}</Text>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 项目经验 */}
                  {generatedResume.sections.projects.length > 0 && (
                    <View className="mb-4">
                      <SectionTitle 
                        title="项目经验" 
                        color={getTemplateTheme().primary}
                        icon={<FolderDot size={14} color={getTemplateTheme().primary} />}
                      />
                      {generatedResume.sections.projects.map((proj: any, idx: number) => (
                        <View key={idx} className="mt-3 pl-3 border-l-2" style={{ borderColor: getTemplateTheme().secondary }}>
                          <View className="flex flex-row justify-between items-start">
                            <Text className="text-sm font-semibold text-gray-900">{proj.name}</Text>
                            <Text className="text-xs text-gray-500">{proj.time}</Text>
                          </View>
                          <View className="flex flex-row items-center gap-2 mt-1">
                            <Briefcase size={10} color={getTemplateTheme().primary} />
                            <Text className="text-xs text-gray-600">{proj.role}</Text>
                            {proj.tech_stack && (
                              <>
                                <Text className="text-xs text-gray-400">|</Text>
                                <Code size={10} color={getTemplateTheme().primary} />
                                <Text className="text-xs text-gray-600">{proj.tech_stack}</Text>
                              </>
                            )}
                          </View>
                          {proj.description && (
                            <Text className="text-xs text-gray-700 leading-relaxed mt-2">
                              {proj.description}
                            </Text>
                          )}
                          {proj.results && (
                            <View className="mt-1 p-2 rounded" style={{ backgroundColor: getTemplateTheme().accent }}>
                              <Text className="text-xs text-gray-600">成果：{proj.results}</Text>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 技能特长 */}
                  <View className="mb-4">
                    <SectionTitle 
                      title="技能特长" 
                      color={getTemplateTheme().primary}
                      icon={<Code size={14} color={getTemplateTheme().primary} />}
                    />
                    <View className="mt-3">
                      {generatedResume.sections.skills.technical && (
                        <View className="mb-2">
                          <Text className="text-xs text-gray-500 mb-1">技术技能</Text>
                          <View className="flex flex-row flex-wrap gap-2">
                            {generatedResume.sections.skills.technical.split(/[,，、]/).map((skill: string, idx: number) => (
                              skill.trim() && (
                                <View 
                                  key={idx}
                                  className="px-2 py-1 rounded"
                                  style={{ backgroundColor: getTemplateTheme().accent }}
                                >
                                  <Text className="text-xs" style={{ color: getTemplateTheme().primary }}>
                                    {skill.trim()}
                                  </Text>
                                </View>
                              )
                            ))}
                          </View>
                        </View>
                      )}
                      {generatedResume.sections.skills.languages && (
                        <View className="mb-2">
                          <Text className="text-xs text-gray-500 mb-1">语言能力</Text>
                          <View className="flex flex-row items-center gap-1">
                            <Globe size={12} color={getTemplateTheme().primary} />
                            <Text className="text-xs text-gray-700">{generatedResume.sections.skills.languages}</Text>
                          </View>
                        </View>
                      )}
                      {generatedResume.sections.skills.certificates && (
                        <View>
                          <Text className="text-xs text-gray-500 mb-1">证书奖项</Text>
                          <View className="flex flex-row items-center gap-1">
                            <Award size={12} color={getTemplateTheme().primary} />
                            <Text className="text-xs text-gray-700">{generatedResume.sections.skills.certificates}</Text>
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* AI优化建议 */}
            {generatedResume.suggestions.length > 0 && (
              <Card className="shadow-sm">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <Sparkles size={18} color="#F59E0B" />
                    <Text className="text-sm font-medium text-gray-900">AI优化建议</Text>
                  </View>
                  <View className="flex flex-col gap-2">
                    {generatedResume.suggestions.map((suggestion, index) => (
                      <View key={index} className="flex flex-row items-start gap-2">
                        <View className="w-2 h-2 rounded-full bg-yellow-500 mt-1 flex-shrink-0" />
                        <Text className="text-sm text-gray-700">{suggestion}</Text>
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}
          </View>
        )}

        {/* 全屏预览弹窗 */}
        {fullscreenPreview && generatedResume && (
          <View 
            className="fixed inset-0 bg-black z-50 flex items-center justify-center opacity-80"
            onClick={() => setFullscreenPreview(false)}
          >
            <View 
              className="w-11/12 max-h-[90vh] bg-white rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 关闭按钮 */}
              <View 
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black flex items-center justify-center z-10 opacity-50"
                onClick={() => setFullscreenPreview(false)}
              >
                <X size={18} color="#FFFFFF" />
              </View>
              
              {/* 简历内容 */}
              <ScrollView scrollY style={{ maxHeight: '85vh' }}>
                <View 
                  className="p-6"
                  style={{ backgroundColor: getTemplateTheme().primary }}
                >
                  <Text className="text-2xl font-bold text-white text-center">
                    {generatedResume.sections.personal_info.name || '姓名'}
                  </Text>
                  <Text className="text-base text-white text-center mt-1 opacity-90">
                    {generatedResume.sections.personal_info.target_position || '目标岗位'}
                  </Text>
                  <View className="flex flex-row justify-center gap-6 mt-3">
                    {generatedResume.sections.personal_info.phone && (
                      <Text className="text-sm text-white opacity-80">
                        📱 {generatedResume.sections.personal_info.phone}
                      </Text>
                    )}
                    {generatedResume.sections.personal_info.email && (
                      <Text className="text-sm text-white opacity-80">
                        📧 {generatedResume.sections.personal_info.email}
                      </Text>
                    )}
                  </View>
                </View>
                <View className="p-4">
                  {/* 教育背景 */}
                  {generatedResume.sections.education.length > 0 && (
                    <View className="mb-4">
                      <Text className="text-base font-semibold text-gray-900 mb-2">教育背景</Text>
                      {generatedResume.sections.education.map((edu: any, idx: number) => (
                        <View key={idx} className="mb-2 pl-3 border-l-2 border-blue-400">
                          <View className="flex flex-row justify-between">
                            <Text className="text-sm font-medium text-gray-800">{edu.school}</Text>
                            <Text className="text-xs text-gray-500">{edu.time}</Text>
                          </View>
                          <Text className="text-xs text-gray-600">{edu.major} · {edu.degree}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {/* 项目经验 */}
                  {generatedResume.sections.projects.length > 0 && (
                    <View className="mb-4">
                      <Text className="text-base font-semibold text-gray-900 mb-2">项目经验</Text>
                      {generatedResume.sections.projects.map((proj: any, idx: number) => (
                        <View key={idx} className="mb-3 pl-3 border-l-2 border-blue-400">
                          <View className="flex flex-row justify-between">
                            <Text className="text-sm font-medium text-gray-800">{proj.name}</Text>
                            <Text className="text-xs text-gray-500">{proj.time}</Text>
                          </View>
                          <Text className="text-xs text-gray-600">{proj.role} · {proj.tech_stack}</Text>
                          {proj.description && (
                            <Text className="text-xs text-gray-700 mt-1">{proj.description}</Text>
                          )}
                        </View>
                      ))}
                    </View>
                  )}
                  {/* 技能特长 */}
                  <View className="mb-4">
                    <Text className="text-base font-semibold text-gray-900 mb-2">技能特长</Text>
                    <Text className="text-sm text-gray-700">{generatedResume.sections.skills.technical}</Text>
                  </View>
                </View>
              </ScrollView>
            </View>
          </View>
        )}

        {/* Step 5: 导出 */}
        {currentStep === 'export' && (
          <View className="flex flex-col gap-4 pb-6">
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Download size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">导出简历</Text>
                </View>

                <View className="flex flex-col gap-3">
                  <View
                    className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200"
                    onClick={() => handleExport('pdf')}
                  >
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
                          <Text className="text-white text-xs font-bold">PDF</Text>
                        </View>
                        <View>
                          <Text className="text-sm font-medium text-gray-900">PDF格式</Text>
                          <Text className="text-xs text-gray-500">推荐，适合投递</Text>
                        </View>
                      </View>
                      <Download size={20} color="#2563EB" />
                    </View>
                  </View>

                  <View
                    className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                    onClick={() => handleExport('word')}
                  >
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center">
                          <Text className="text-white text-xs font-bold">Word</Text>
                        </View>
                        <View>
                          <Text className="text-sm font-medium text-gray-900">Word格式</Text>
                          <Text className="text-xs text-gray-500">可继续编辑</Text>
                        </View>
                      </View>
                      <Download size={20} color="#6B7280" />
                    </View>
                  </View>

                  <View
                    className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                    onClick={() => handleExport('image')}
                  >
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
                          <Text className="text-white text-xs font-bold">IMG</Text>
                        </View>
                        <View>
                          <Text className="text-sm font-medium text-gray-900">图片格式</Text>
                          <Text className="text-xs text-gray-500">适合在线分享</Text>
                        </View>
                      </View>
                      <Download size={20} color="#6B7280" />
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex flex-row gap-3">
        {currentStep !== 'info' && currentStep !== 'generate' && (
          <Button
            variant="outline"
            className="flex-1"
            onClick={handlePrev}
          >
            <View className="flex flex-row items-center gap-2">
              <ChevronLeft size={16} color="#2563EB" />
              <Text>上一步</Text>
            </View>
          </Button>
        )}
        
        {currentStep !== 'preview' && currentStep !== 'export' && (
          <Button
            className="flex-1"
            onClick={handleNext}
            disabled={loading}
          >
            <View className="flex flex-row items-center gap-2">
              {loading ? (
                <Text>生成中...</Text>
              ) : (
                <>
                  <Text>下一步</Text>
                  <ChevronRight size={16} color="#FFFFFF" />
                </>
              )}
            </View>
          </Button>
        )}

        {currentStep === 'preview' && (
          <Button
            className="flex-1"
            onClick={() => setCurrentStep('export')}
          >
            <View className="flex flex-row items-center gap-2">
              <Text>导出简历</Text>
              <ChevronRight size={16} color="#FFFFFF" />
            </View>
          </Button>
        )}

        {currentStep === 'export' && (
          <Button
            className="flex-1"
            onClick={handleReset}
          >
            <View className="flex flex-row items-center gap-2">
              <RotateCcw size={16} color="#FFFFFF" />
              <Text>重新制作</Text>
            </View>
          </Button>
        )}
      </View>
    </View>
  );
};

export default ResumeMakerPage;
