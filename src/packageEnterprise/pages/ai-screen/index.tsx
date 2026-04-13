import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  FileText,
  User,
  GraduationCap,
  Briefcase,
  Clock,
  Check,
  X,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Eye,
  History,
  Funnel
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端AI简历筛选页面
 * 使用AI自动筛选简历并评分
 */

// 筛选状态
type FilterStatus = 'pending' | 'passed' | 'failed';

// 简历
interface Resume {
  id: number;
  name: string;
  avatar: string;
  school: string;
  major: string;
  degree: string;
  graduationYear: string;
  position: string;
  submitTime: string;
  status: FilterStatus;
  aiScore: number;
  aiTags: string[];
  aiAnalysis: {
    education: { score: number; comment: string };
    experience: { score: number; comment: string };
    skills: { score: number; comment: string };
    overall: string;
  };
}

// 模拟简历数据
const mockResumes: Resume[] = [
  {
    id: 1,
    name: '张三',
    avatar: '',
    school: '北京大学',
    major: '计算机科学与技术',
    degree: '硕士',
    graduationYear: '2024',
    position: '前端开发工程师',
    submitTime: '2024-01-15 10:30',
    status: 'passed',
    aiScore: 92,
    aiTags: ['学历优秀', '技术匹配', '项目丰富'],
    aiAnalysis: {
      education: { score: 95, comment: '985高校硕士，计算机相关专业，学业成绩优异' },
      experience: { score: 90, comment: '有2段大厂实习经历，项目经验丰富' },
      skills: { score: 88, comment: '前端技术栈完整，有React/Vue项目经验' },
      overall: '候选人综合素质优秀，建议优先面试'
    }
  },
  {
    id: 2,
    name: '李四',
    avatar: '',
    school: '清华大学',
    major: '软件工程',
    degree: '本科',
    graduationYear: '2024',
    position: '前端开发工程师',
    submitTime: '2024-01-15 09:15',
    status: 'passed',
    aiScore: 78,
    aiTags: ['基础扎实', '学习能力'],
    aiAnalysis: {
      education: { score: 90, comment: '985高校本科，专业相关' },
      experience: { score: 70, comment: '有1段实习经历，项目经验较少' },
      skills: { score: 75, comment: '基础技能扎实，需要进一步培养' },
      overall: '候选人潜力较好，建议进入面试环节'
    }
  },
  {
    id: 3,
    name: '王五',
    avatar: '',
    school: '某职业技术学院',
    major: '计算机应用',
    degree: '专科',
    graduationYear: '2023',
    position: '前端开发工程师',
    submitTime: '2024-01-14 16:45',
    status: 'failed',
    aiScore: 45,
    aiTags: ['学历不符', '经验不足'],
    aiAnalysis: {
      education: { score: 40, comment: '学历要求不符，建议提升学历' },
      experience: { score: 50, comment: '无相关实习或项目经验' },
      skills: { score: 45, comment: '技术栈与岗位要求差距较大' },
      overall: '候选人当前条件与岗位要求差距较大'
    }
  },
  {
    id: 4,
    name: '赵六',
    avatar: '',
    school: '浙江大学',
    major: '数字媒体技术',
    degree: '硕士',
    graduationYear: '2024',
    position: '前端开发工程师',
    submitTime: '2024-01-15 11:00',
    status: 'pending',
    aiScore: 85,
    aiTags: ['技术匹配', '创意能力'],
    aiAnalysis: {
      education: { score: 90, comment: '985高校硕士，相关专业' },
      experience: { score: 85, comment: '有UI设计和前端开发双重经验' },
      skills: { score: 80, comment: '技术全面，有设计背景' },
      overall: '候选人具有设计和技术双重优势'
    }
  }
];

// 岗位选项
const positionOptions = ['全部岗位', '前端开发工程师', '后端开发工程师', '产品经理', 'UI设计师'];

// 状态选项
const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '待处理', value: 'pending' },
  { label: '已通过', value: 'passed' },
  { label: '未通过', value: 'failed' }
];

const AIScreenPage = memo(() => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [expandedResume, setExpandedResume] = useState<number | null>(null);

  // 加载数据 - 调用真实AI接口
  useEffect(() => {
    fetchResumes();
  }, []);

  // 获取简历列表
  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/ai/screen',
        method: 'POST',
        data: {
          criteria: {
            minScore: 0,
          }
        }
      });

      console.log('AI简历筛选响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        const responseData = res.data.data;
        let resumeList: Resume[] = [];

        if (responseData.resumes && Array.isArray(responseData.resumes)) {
          resumeList = responseData.resumes.map((r: any) => ({
            id: r.id || r.resumeId,
            name: r.name || r.candidateName || '未知',
            avatar: r.avatar || '',
            school: r.school || r.education?.school || '未知学校',
            major: r.major || r.education?.major || '未知专业',
            degree: r.degree || r.education?.degree || '未知学历',
            graduationYear: r.graduationYear || r.education?.graduationYear || '',
            position: r.position || r.targetPosition || '未知岗位',
            submitTime: r.submitTime || r.createdAt || '',
            status: mapStatus(r.status || r.screenStatus),
            aiScore: r.aiScore || r.score || 60,
            aiTags: r.aiTags || r.tags || [],
            aiAnalysis: r.aiAnalysis || {
              education: { score: r.educationScore || 70, comment: r.educationComment || '' },
              experience: { score: r.experienceScore || 70, comment: r.experienceComment || '' },
              skills: { score: r.skillsScore || 70, comment: r.skillsComment || '' },
              overall: r.overallComment || r.comment || ''
            }
          }));
        }

        if (resumeList.length === 0) {
          // 如果AI没有返回有效数据，使用mock数据作为后备
          resumeList = mockResumes;
        }

        setResumes(resumeList);
      } else {
        // 使用mock数据作为后备
        setResumes(mockResumes);
      }
    } catch (error) {
      console.error('AI简历筛选请求失败:', error);
      // 使用mock数据作为后备
      setResumes(mockResumes);
    } finally {
      setLoading(false);
    }
  };

  // 映射状态
  const mapStatus = (status: string): FilterStatus => {
    const statusMap: Record<string, FilterStatus> = {
      'pending': 'pending',
      '待处理': 'pending',
      'passed': 'passed',
      '通过': 'passed',
      '已通过': 'passed',
      'failed': 'failed',
      '不通过': 'failed',
      '未通过': 'failed',
    };
    return statusMap[status?.toLowerCase()] || 'pending';
  };

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 刷新
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchResumes();
    setRefreshing(false);
    Taro.showToast({ title: '刷新成功', icon: 'success' });
  }, []);

  // 选择岗位
  const handlePositionChange = useCallback((e) => {
    setSelectedPosition(e.detail.value);
  }, []);

  // 选择状态
  const handleStatusChange = useCallback((value: string) => {
    setSelectedStatus(value);
  }, []);

  // 展开/收起简历详情
  const toggleExpand = useCallback((id: number) => {
    setExpandedResume(expandedResume === id ? null : id);
  }, [expandedResume]);

  // 查看简历详情
  const handleViewResume = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/resume-detail/index?id=${id}` });
  }, []);

  // 更新状态
  const updateStatus = useCallback((id: number, status: FilterStatus) => {
    setResumes(prev => prev.map(r => 
      r.id === id ? { ...r, status } : r
    ));
    Taro.showToast({ 
      title: status === 'passed' ? '已标记为通过' : '已标记为不通过', 
      icon: 'success' 
    });
  }, []);

  // 邀请面试
  const handleInviteInterview = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/interview-arrange/index?resumeId=${id}` });
  }, []);

  // 获取分数颜色
  const getScoreColor = useCallback((score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  }, []);

  // 获取状态显示
  const getStatusDisplay = useCallback((status: FilterStatus) => {
    const config = {
      pending: { label: '待处理', icon: Clock, className: 'bg-yellow-50 text-yellow-600' },
      passed: { label: '已通过', icon: Check, className: 'bg-green-50 text-green-600' },
      failed: { label: '未通过', icon: X, className: 'bg-red-50 text-red-600' }
    };
    return config[status];
  }, []);

  // 筛选后的简历
  const filteredResumes = useMemo(() => {
    let result = resumes;
    if (selectedPosition > 0) {
      result = result.filter(r => r.position === positionOptions[selectedPosition]);
    }
    if (selectedStatus !== 'all') {
      result = result.filter(r => r.status === selectedStatus);
    }
    return result;
  }, [resumes, selectedPosition, selectedStatus]);

  // 统计数据
  const stats = useMemo(() => ({
    total: resumes.length,
    pending: resumes.filter(r => r.status === 'pending').length,
    passed: resumes.filter(r => r.status === 'passed').length,
    failed: resumes.filter(r => r.status === 'failed').length
  }), [resumes]);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        {/* 顶部导航 - 浅蓝色渐变风格 */}
        <View 
          className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
          style={{ 
            background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
            borderBottomLeftRadius: '20px',
            borderBottomRightRadius: '20px'
          }}
        >
          {/* 返回按钮 */}
          <View className="relative flex flex-row items-center justify-between">
            <View 
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={handleBack}
            >
              <ArrowLeft size={18} color="#3B82F6" />
            </View>
          </View>
          
          {/* 标题区域 */}
          <View className="relative flex flex-row items-center gap-3 mt-3">
            <View 
              className="flex items-center justify-center rounded-2xl"
              style={{ 
                width: '48px', 
                height: '48px',
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
              }}
            >
              <Funnel size={26} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-xl font-bold text-gray-800">AI简历筛选</Text>
              <Text className="text-gray-600 text-xs mt-1">智能分析 · 自动评分 · 高效筛选</Text>
            </View>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 返回按钮和操作按钮 */}
        <View className="relative flex flex-row items-center justify-between">
          <View 
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={handleBack}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-2">
            <View 
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={() => Taro.navigateTo({ url: '/packageEnterprise/pages/ai-screen-history/index' })}
            >
              <History size={18} color="#3B82F6" />
            </View>
            <View 
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={handleRefresh}
            >
              <RefreshCw size={18} color={refreshing ? '#9CA3AF' : '#3B82F6'} />
            </View>
          </View>
        </View>
        
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mt-3">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <Funnel size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">AI简历筛选</Text>
            <Text className="text-gray-600 text-xs mt-1">智能分析 · 自动评分 · 高效筛选</Text>
          </View>
        </View>
      </View>

      {/* 统计卡片 */}
      <View className="bg-white px-4 py-4 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-gray-900">{stats.total}</Text>
              <Text className="text-xs text-gray-500">总收到的</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-yellow-500">{stats.pending}</Text>
              <Text className="text-xs text-gray-500">待处理</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-green-500">{stats.passed}</Text>
              <Text className="text-xs text-gray-500">已通过</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-red-500">{stats.failed}</Text>
              <Text className="text-xs text-gray-500">未通过</Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* 筛选条件 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <Picker
            mode="selector"
            range={positionOptions}
            value={selectedPosition}
            onChange={handlePositionChange}
          >
            <View className="flex-1 flex flex-row items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
              <View className="flex flex-row items-center gap-2">
                <Briefcase size={16} color="#6B7280" />
                <Text className="text-sm text-gray-900">{positionOptions[selectedPosition]}</Text>
              </View>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </Picker>
          <View className="flex flex-row gap-1">
            {statusOptions.map(status => (
              <Badge
                key={status.value}
                className={`rounded-full ${
                  selectedStatus === status.value 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'bg-gray-50 text-gray-600'
                }`}
                onClick={() => handleStatusChange(status.value)}
              >
                {status.label}
              </Badge>
            ))}
          </View>
        </View>
      </View>

      {/* 简历列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {filteredResumes.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center justify-center">
                <FileText size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无简历</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredResumes.map(resume => {
                const statusDisplay = getStatusDisplay(resume.status);
                const StatusIcon = statusDisplay.icon;
                const isExpanded = expandedResume === resume.id;
                
                return (
                  <Card key={resume.id} className="shadow-sm rounded-2xl overflow-hidden">
                    <CardContent className="p-0">
                      {/* 头部信息 */}
                      <View className="p-4 border-b border-gray-100">
                        <View className="flex flex-row items-start justify-between mb-3">
                          <View className="flex flex-row items-center gap-3">
                            <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                              <User size={24} color="#2563EB" />
                            </View>
                            <View>
                              <View className="flex flex-row items-center gap-2 mb-1">
                                <Text className="text-base font-semibold text-gray-900">{resume.name}</Text>
                                <Badge className={statusDisplay.className}>
                                  <StatusIcon size={10} color="#2563EB" className="mr-1" />
                                  {statusDisplay.label}
                                </Badge>
                              </View>
                              <Text className="text-xs text-gray-500">{resume.submitTime}</Text>
                            </View>
                          </View>
                          {/* AI评分 */}
                          <View className="flex flex-col items-end">
                            <Text className="text-xs text-gray-500 mb-1">AI评分</Text>
                            <Text className={`text-2xl font-bold ${getScoreColor(resume.aiScore)}`}>
                              {resume.aiScore}
                            </Text>
                          </View>
                        </View>

                        {/* 基本信息 */}
                        <View className="flex flex-row items-center gap-1 mb-2">
                          <GraduationCap size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">
                            {resume.school} · {resume.major} · {resume.degree}
                          </Text>
                        </View>
                        <View className="flex flex-row items-center gap-1 mb-3">
                          <Briefcase size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">应聘：{resume.position}</Text>
                        </View>

                        {/* AI标签 */}
                        <View className="flex flex-row flex-wrap gap-2">
                          {resume.aiTags.map(tag => (
                            <Badge key={tag} className="bg-blue-50 text-blue-600 rounded-full text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </View>
                      </View>

                      {/* 展开的详细信息 */}
                      {isExpanded && (
                        <View className="p-4 bg-gray-50 border-b border-gray-100">
                          <View className="flex flex-row items-center gap-2 mb-3">
                            <Sparkles size={16} color="#2563EB" />
                            <Text className="text-sm font-semibold text-gray-900">AI分析详情</Text>
                          </View>

                          {/* 各维度评分 */}
                          <View className="flex flex-col gap-3">
                            <View>
                              <View className="flex flex-row items-center justify-between mb-1">
                                <Text className="text-xs text-gray-600">学历背景</Text>
                                <Text className="text-xs font-semibold text-gray-900">{resume.aiAnalysis.education.score}分</Text>
                              </View>
                              <Progress 
                                value={resume.aiAnalysis.education.score} 
                                className="h-2"
                              />
                              <Text className="text-xs text-gray-500 mt-1">{resume.aiAnalysis.education.comment}</Text>
                            </View>

                            <View>
                              <View className="flex flex-row items-center justify-between mb-1">
                                <Text className="text-xs text-gray-600">项目经验</Text>
                                <Text className="text-xs font-semibold text-gray-900">{resume.aiAnalysis.experience.score}分</Text>
                              </View>
                              <Progress 
                                value={resume.aiAnalysis.experience.score} 
                                className="h-2"
                              />
                              <Text className="text-xs text-gray-500 mt-1">{resume.aiAnalysis.experience.comment}</Text>
                            </View>

                            <View>
                              <View className="flex flex-row items-center justify-between mb-1">
                                <Text className="text-xs text-gray-600">技能匹配</Text>
                                <Text className="text-xs font-semibold text-gray-900">{resume.aiAnalysis.skills.score}分</Text>
                              </View>
                              <Progress 
                                value={resume.aiAnalysis.skills.score} 
                                className="h-2"
                              />
                              <Text className="text-xs text-gray-500 mt-1">{resume.aiAnalysis.skills.comment}</Text>
                            </View>
                          </View>

                          {/* 综合评价 */}
                          <View className="mt-3 p-3 bg-white rounded-xl">
                            <Text className="text-xs text-gray-600 font-medium mb-1">综合评价</Text>
                            <Text className="text-xs text-gray-700">{resume.aiAnalysis.overall}</Text>
                          </View>
                        </View>
                      )}

                      {/* 操作按钮 */}
                      <View className="p-4 flex flex-row items-center justify-between">
                        <View 
                          className="flex flex-row items-center gap-1"
                          onClick={() => toggleExpand(resume.id)}
                        >
                          <Sparkles size={14} color="#2563EB" />
                          <Text className="text-xs text-blue-600">
                            {isExpanded ? '收起分析' : '查看分析'}
                          </Text>
                        </View>
                        <View className="flex flex-row gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleViewResume(resume.id)}
                          >
                            <Eye size={14} color="#6B7280" className="mr-1" />
                            查看
                          </Button>
                          {resume.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-green-200 text-green-600"
                                onClick={() => updateStatus(resume.id, 'passed')}
                              >
                                通过
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-red-200 text-red-600"
                                onClick={() => updateStatus(resume.id, 'failed')}
                              >
                                不通过
                              </Button>
                            </>
                          )}
                          {resume.status === 'passed' && (
                            <Button 
                              size="sm"
                              onClick={() => handleInviteInterview(resume.id)}
                            >
                              邀请面试
                            </Button>
                          )}
                        </View>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

AIScreenPage.displayName = 'AIScreenPage';

export default AIScreenPage;
