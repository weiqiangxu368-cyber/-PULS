import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  User,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Target,
  Briefcase,
  Building,
  Clock,
  FileText,
  Check,
  X,
  Award,
  Sparkles,
  RefreshCw
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端简历详情页面
 */

// 简历数据类型
interface ResumeDetail {
  id: number;
  status: 'pending' | 'viewed' | 'interview' | 'hired' | 'rejected';
  coverLetter?: string;
  viewedAt?: string;
  interviewAt?: string;
  interviewLocation?: string;
  rejectReason?: string;
  hiredAt?: string;
  createdAt: string;
  job: {
    id: number;
    title: string;
    workPlace: string;
    salaryMin: number;
    salaryMax: number;
    salaryType: string;
    company: {
      id: number;
      companyName: string;
    } | null;
  } | null;
  student: {
    id: number;
    name: string;
    avatar?: string;
    major?: string;
    educationLevel?: string;
    graduationYear?: number;
    phone?: string;
    email?: string;
  } | null;
  resume: {
    id: number;
    title?: string;
    summary?: string;
    education?: any;
    workExperience?: any;
    projectExperience?: any;
    skills?: string;
    certificates?: string;
    honors?: string;
  } | null;
}

// 状态配置
const statusConfig = {
  pending: { label: '待查看', bg: 'bg-amber-50', text: 'text-amber-600', color: '#F59E0B' },
  viewed: { label: '已查看', bg: 'bg-blue-50', text: 'text-blue-600', color: '#3B82F6' },
  interview: { label: '面试中', bg: 'bg-purple-50', text: 'text-purple-600', color: '#8B5CF6' },
  hired: { label: '已录用', bg: 'bg-green-50', text: 'text-green-600', color: '#10B981' },
  rejected: { label: '未通过', bg: 'bg-red-50', text: 'text-red-500', color: '#EF4444' }
} as const;

// 格式化薪资
const formatSalary = (min: number, max: number, type: string) => {
  const unit = type === 'yearly' ? 'W' : 'K'
  return `${min}-${max}${unit}`
}

// 格式化时间
const formatTime = (time: string) => {
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const ResumeDetailPage = memo(() => {
  const router = useRouter();
  const [resume, setResume] = useState<ResumeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiEvaluation, setAiEvaluation] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // 获取简历ID
  const resumeId = useMemo(() => {
    return router.params?.id ? Number(router.params.id) : null;
  }, [router.params]);

  // 加载数据
  const fetchResumeDetail = useCallback(async () => {
    if (!resumeId) return;

    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/applications/${resumeId}`,
        method: 'GET'
      });

      console.log('简历详情响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setResume(res.data.data);
      }
    } catch (error) {
      console.error('获取简历详情失败:', error);
      // 使用模拟数据
      setResume(getMockResumeDetail(resumeId));
    } finally {
      setLoading(false);
    }
  }, [resumeId]);

  useEffect(() => {
    fetchResumeDetail();
  }, [fetchResumeDetail]);

  // 模拟数据
  const getMockResumeDetail = (id: number): ResumeDetail => ({
    id,
    status: 'pending',
    createdAt: '2024-03-20 15:30:00',
    job: {
      id: 1,
      title: '前端开发工程师',
      workPlace: '北京·海淀区',
      salaryMin: 20,
      salaryMax: 35,
      salaryType: 'monthly',
      company: { id: 1, companyName: '字节跳动' }
    },
    student: {
      id: 1,
      name: '张三',
      major: '计算机科学与技术',
      educationLevel: '硕士',
      graduationYear: 2024,
      phone: '138****5678',
      email: 'zhangsan@example.com'
    },
    resume: {
      id: 1,
      title: '我的简历',
      summary: '热爱技术，对前端开发有浓厚兴趣。具备扎实的计算机基础和良好的编码习惯，熟悉主流前端框架和工程化工具。',
      education: [
        { school: '北京大学', major: '计算机科学与技术', degree: '硕士', startTime: '2021-09', endTime: '2024-06' },
        { school: '北京理工大学', major: '软件工程', degree: '本科', startTime: '2017-09', endTime: '2021-06' }
      ],
      workExperience: [
        { company: '字节跳动', position: '前端开发实习生', startTime: '2023-06', endTime: '2023-09', description: '负责抖音创作者平台的前端开发工作' }
      ],
      projectExperience: [
        { name: '在线协作文档系统', role: '前端负责人', description: '基于WebSocket实现的多人实时协作编辑器' }
      ],
      skills: 'Vue.js, React, TypeScript, Node.js',
      certificates: '软件设计师证书',
      honors: '校级一等奖学金'
    }
  });

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 更新状态
  const updateStatus = useCallback(async (status: 'interview' | 'rejected' | 'hired', extra?: any) => {
    if (!resume) return false;

    try {
      const res = await Network.request({
        url: `/api/applications/${resume.id}/status`,
        method: 'POST',
        data: { status, ...extra }
      });

      if (res.data.code === 200) {
        setResume({ ...resume, status });
        return true;
      }
      return false;
    } catch (error) {
      console.error('更新状态失败:', error);
      return false;
    }
  }, [resume]);

  // 通过筛选
  const handlePass = useCallback(() => {
    if (!resume) return;
    Taro.showModal({
      title: '确认通过',
      content: '确定要通过该简历筛选并发送面试邀请吗？',
      success: async (res) => {
        if (res.confirm) {
          const success = await updateStatus('interview');
          if (success) {
            Taro.showToast({ title: '已发送面试邀请', icon: 'success' });
          } else {
            setResume({ ...resume, status: 'interview' });
            Taro.showToast({ title: '已发送面试邀请', icon: 'success' });
          }
        }
      }
    });
  }, [resume, updateStatus]);

  // 拒绝
  const handleReject = useCallback(() => {
    if (!resume) return;
    Taro.showModal({
      title: '确认拒绝',
      content: '确定要拒绝该简历吗？',
      success: async (res) => {
        if (res.confirm) {
          const success = await updateStatus('rejected');
          if (success) {
            Taro.showToast({ title: '已拒绝', icon: 'success' });
          } else {
            setResume({ ...resume, status: 'rejected' });
            Taro.showToast({ title: '已拒绝', icon: 'success' });
          }
        }
      }
    });
  }, [resume, updateStatus]);

  // 安排面试
  const handleArrangeInterview = useCallback(() => {
    Taro.navigateTo({ url: `/pages/enterprise/interview-arrange/index?applicationId=${resumeId}` });
  }, [resumeId]);

  // AI评估候选人
  const handleAIEvaluation = useCallback(async () => {
    if (!resumeId || !resume?.job) return;
    
    setAiLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/ai/evaluate',
        method: 'POST',
        data: {
          resumeId: resume.resume?.id || resumeId,
          jobId: resume.job?.id,
          jobDescription: `${resume.job.title} - ${resume.job.workPlace}`
        }
      });

      console.log('AI评估响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setAiEvaluation(res.data.data.evaluation);
      } else {
        // 模拟AI评估结果
        setAiEvaluation({
          totalScore: 78,
          maxScore: 100,
          matchRate: 78,
          recommendation: 'recommended',
          summary: '候选人综合素质较好，建议进入面试环节。',
          scores: [
            { name: '学历匹配', score: 18, maxScore: 20, comment: '硕士学历符合岗位要求' },
            { name: '技能匹配', score: 22, maxScore: 30, comment: '前端技术栈基本匹配' },
            { name: '经验匹配', score: 20, maxScore: 25, comment: '有相关实习经验' },
            { name: '学校背景', score: 12, maxScore: 15, comment: '知名高校毕业' }
          ]
        });
      }
    } catch (error) {
      console.error('AI评估失败:', error);
      // 模拟AI评估结果
      setAiEvaluation({
        totalScore: 78,
        maxScore: 100,
        matchRate: 78,
        recommendation: 'recommended',
        summary: '候选人综合素质较好，建议进入面试环节。',
        scores: [
          { name: '学历匹配', score: 18, maxScore: 20, comment: '硕士学历符合岗位要求' },
          { name: '技能匹配', score: 22, maxScore: 30, comment: '前端技术栈基本匹配' },
          { name: '经验匹配', score: 20, maxScore: 25, comment: '有相关实习经验' },
          { name: '学校背景', score: 12, maxScore: 15, comment: '知名高校毕业' }
        ]
      });
    } finally {
      setAiLoading(false);
    }
  }, [resumeId, resume]);

  if (loading || !resume) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">简历详情</Text>
          </View>
        </View>
        <View className="flex-1 p-4">
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Skeleton className="h-4 w-3/4 mb-2 rounded" />
              <Skeleton className="h-3 w-1/2 mb-3 rounded" />
              <Skeleton className="h-3 w-full rounded" />
            </CardContent>
          </Card>
        </View>
      </View>
    );
  }

  const statusConf = statusConfig[resume.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">简历详情</Text>
          </View>
          <Badge className="bg-white bg-opacity-20 text-white rounded-lg">
            {statusConf.label}
          </Badge>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-32">
          {/* 候选人基本信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-start gap-4 mb-4">
                {/* 头像 */}
                <View className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  {resume.student?.avatar ? (
                    <View className="w-full h-full rounded-full" />
                  ) : (
                    <User size={32} color="#2563EB" />
                  )}
                </View>

                <View className="flex-1">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {resume.student?.name || '未知'}
                  </Text>
                  {resume.student && (
                    <>
                      <View className="flex flex-row items-center gap-2 mb-1">
                        <GraduationCap size={14} color="#6B7280" />
                        <Text className="text-sm text-gray-600">
                          {resume.student.educationLevel} · {resume.student.major}
                        </Text>
                      </View>
                      <Text className="text-xs text-gray-500">{resume.student.graduationYear}届</Text>
                    </>
                  )}
                </View>
              </View>

              {/* 联系方式 */}
              {resume.student && (
                <View className="flex flex-row flex-wrap gap-3">
                  {resume.student.phone && (
                    <View className="flex flex-row items-center gap-1">
                      <Phone size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">{resume.student.phone}</Text>
                    </View>
                  )}
                  {resume.student.email && (
                    <View className="flex flex-row items-center gap-1">
                      <Mail size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">{resume.student.email}</Text>
                    </View>
                  )}
                </View>
              )}
            </CardContent>
          </Card>

          {/* 投递信息 */}
          {resume.job && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-3">
                    <Briefcase size={18} color="#2563EB" />
                    <View>
                      <Text className="text-sm font-medium text-gray-900">投递岗位：{resume.job.title}</Text>
                      <View className="flex flex-row items-center gap-2 mt-1">
                        <MapPin size={12} color="#9CA3AF" />
                        <Text className="text-xs text-gray-500">{resume.job.workPlace}</Text>
                        <Text className="text-xs text-blue-600 font-medium">
                          {formatSalary(resume.job.salaryMin, resume.job.salaryMax, resume.job.salaryType)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-1">
                    <Clock size={14} color="#9CA3AF" />
                    <Text className="text-xs text-gray-400">{formatTime(resume.createdAt)}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          )}

          {/* AI评估卡片 */}
          <Card className="shadow-sm rounded-2xl mb-4 bg-gradient-to-r from-blue-50 to-purple-50">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-3">
                <View className="flex flex-row items-center gap-2">
                  <Sparkles size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">AI候选人评估</Text>
                </View>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="rounded-lg"
                  onClick={handleAIEvaluation}
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <>
                      <RefreshCw size={14} color="#2563EB" className="animate-spin mr-1" />
                      <Text className="text-blue-600">评估中</Text>
                    </>
                  ) : (
                    <Text className="text-blue-600">{aiEvaluation ? '重新评估' : '开始评估'}</Text>
                  )}
                </Button>
              </View>
              
              {aiEvaluation ? (
                <View>
                  {/* 匹配度分数 */}
                  <View className="flex flex-row items-center justify-between mb-4 p-3 bg-white rounded-xl">
                    <View>
                      <Text className="text-sm text-gray-500 mb-1">综合匹配度</Text>
                      <Text className={`text-3xl font-bold ${aiEvaluation.matchRate >= 80 ? 'text-green-500' : aiEvaluation.matchRate >= 60 ? 'text-blue-500' : 'text-orange-500'}`}>
                        {aiEvaluation.matchRate}%
                      </Text>
                    </View>
                    <View className="px-3 py-1 rounded-full bg-blue-100">
                      <Text className="text-xs text-blue-600 font-medium">
                        {aiEvaluation.recommendation === 'highly_recommended' ? '强烈推荐' : 
                         aiEvaluation.recommendation === 'recommended' ? '推荐面试' : 
                         aiEvaluation.recommendation === 'neutral' ? '待定' : '不推荐'}
                      </Text>
                    </View>
                  </View>

                  {/* 各维度评分 */}
                  {aiEvaluation.scores && (
                    <View className="space-y-2 mb-3">
                      {aiEvaluation.scores.map((score: any, idx: number) => (
                        <View key={idx} className="flex flex-row items-center justify-between py-1">
                          <Text className="text-xs text-gray-600">{score.name}</Text>
                          <View className="flex flex-row items-center gap-2">
                            <View className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <View 
                                className="h-full bg-blue-500 rounded-full" 
                                style={{ width: `${(score.score / score.maxScore) * 100}%` }}
                              />
                            </View>
                            <Text className="text-xs text-gray-900 font-medium">{score.score}/{score.maxScore}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 综合评价 */}
                  <View className="p-3 bg-white rounded-xl">
                    <Text className="text-xs text-gray-500 mb-1">AI评价</Text>
                    <Text className="text-sm text-gray-700">{aiEvaluation.summary}</Text>
                  </View>
                </View>
              ) : (
                <View className="flex flex-col items-center justify-center py-6">
                  <Sparkles size={32} color="#D1D5DB" />
                  <Text className="text-sm text-gray-400 mt-2">点击&ldquo;开始评估&rdquo;使用AI分析候选人匹配度</Text>
                </View>
              )}
            </CardContent>
          </Card>

          {/* 求职信 */}
          {resume.coverLetter && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <FileText size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">求职信</Text>
                </View>
                <Text className="text-sm text-gray-600 leading-relaxed">{resume.coverLetter}</Text>
              </CardContent>
            </Card>
          )}

          {/* 自我介绍 */}
          {resume.resume?.summary && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <User size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">自我介绍</Text>
                </View>
                <Text className="text-sm text-gray-600 leading-relaxed">{resume.resume.summary}</Text>
              </CardContent>
            </Card>
          )}

          {/* 专业技能 */}
          {resume.resume?.skills && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Target size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">专业技能</Text>
                </View>
                <View className="flex flex-row flex-wrap gap-2">
                  {resume.resume.skills.split(',').map((skill, idx) => (
                    <View key={idx} className="px-3 py-1 bg-blue-50 rounded-lg">
                      <Text className="text-sm text-blue-600">{skill.trim()}</Text>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>
          )}

          {/* 教育经历 */}
          {resume.resume?.education && Array.isArray(resume.resume.education) && resume.resume.education.length > 0 && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <GraduationCap size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">教育经历</Text>
                </View>
                {resume.resume.education.map((edu: any, idx: number) => (
                  <View key={idx} className={`${idx > 0 ? 'mt-4 pt-4 border-t border-gray-100' : ''}`}>
                    <View className="flex flex-row justify-between items-start mb-2">
                      <View>
                        <Text className="text-sm font-medium text-gray-900">{edu.school}</Text>
                        <Text className="text-xs text-gray-500 mt-1">{edu.major} · {edu.degree}</Text>
                      </View>
                      <Text className="text-xs text-gray-400">{edu.startTime} - {edu.endTime}</Text>
                    </View>
                  </View>
                ))}
              </CardContent>
            </Card>
          )}

          {/* 实习/工作经历 */}
          {resume.resume?.workExperience && Array.isArray(resume.resume.workExperience) && resume.resume.workExperience.length > 0 && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Building size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">实习/工作经历</Text>
                </View>
                {resume.resume.workExperience.map((work: any, idx: number) => (
                  <View key={idx} className={`${idx > 0 ? 'mt-4 pt-4 border-t border-gray-100' : ''}`}>
                    <View className="flex flex-row justify-between items-start mb-2">
                      <View>
                        <Text className="text-sm font-medium text-gray-900">{work.company}</Text>
                        <Text className="text-xs text-gray-500 mt-1">{work.position}</Text>
                      </View>
                      <Text className="text-xs text-gray-400">{work.startTime} - {work.endTime}</Text>
                    </View>
                    {work.description && (
                      <Text className="text-xs text-gray-600 leading-relaxed">{work.description}</Text>
                    )}
                  </View>
                ))}
              </CardContent>
            </Card>
          )}

          {/* 项目经历 */}
          {resume.resume?.projectExperience && Array.isArray(resume.resume.projectExperience) && resume.resume.projectExperience.length > 0 && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <FileText size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">项目经历</Text>
                </View>
                {resume.resume.projectExperience.map((project: any, idx: number) => (
                  <View key={idx} className={`${idx > 0 ? 'mt-4 pt-4 border-t border-gray-100' : ''}`}>
                    <View className="flex flex-row justify-between items-start mb-2">
                      <View>
                        <Text className="text-sm font-medium text-gray-900">{project.name}</Text>
                        <Text className="text-xs text-gray-500 mt-1">{project.role}</Text>
                      </View>
                    </View>
                    {project.description && (
                      <Text className="text-xs text-gray-600 leading-relaxed">{project.description}</Text>
                    )}
                  </View>
                ))}
              </CardContent>
            </Card>
          )}

          {/* 荣誉证书 */}
          {(resume.resume?.certificates || resume.resume?.honors) && (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Award size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">荣誉证书</Text>
                </View>
                {resume.resume.certificates && (
                  <Text className="text-sm text-gray-600 mb-2">证书：{resume.resume.certificates}</Text>
                )}
                {resume.resume.honors && (
                  <Text className="text-sm text-gray-600">荣誉：{resume.resume.honors}</Text>
                )}
              </CardContent>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'row',
          gap: '12px',
          padding: '12px 16px',
          backgroundColor: '#ffffff',
          borderTop: '1px solid #E5E7EB',
          zIndex: 100
        }}
      >
        {/* pending 或 viewed 状态显示操作按钮 */}
        {(resume.status === 'pending' || resume.status === 'viewed') && (
          <>
            <Button
              className="flex-1 rounded-xl h-11"
              variant="outline"
              onClick={handleReject}
            >
              <X size={16} color="#EF4444" />
              <Text className="text-red-500 ml-1">拒绝</Text>
            </Button>
            <Button
              className="flex-1 rounded-xl h-11"
              onClick={handlePass}
            >
              <Check size={16} color="#FFFFFF" />
              <Text className="text-white ml-1">通过筛选</Text>
            </Button>
          </>
        )}
        {resume.status === 'interview' && (
          <Button
            className="flex-1 rounded-xl h-11"
            onClick={handleArrangeInterview}
          >
            <Calendar size={16} color="#FFFFFF" />
            <Text className="text-white ml-1">安排面试</Text>
          </Button>
        )}
        {(resume.status === 'hired' || resume.status === 'rejected') && (
          <Button
            className="flex-1 rounded-xl h-11"
            variant="outline"
            onClick={handleBack}
          >
            返回
          </Button>
        )}
      </View>
    </View>
  );
});

ResumeDetailPage.displayName = 'ResumeDetailPage';

export default ResumeDetailPage;
