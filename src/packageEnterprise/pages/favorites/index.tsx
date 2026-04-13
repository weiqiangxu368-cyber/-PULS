import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Heart,
  User,
  GraduationCap,
  Briefcase,
  Search,
  ListFilter,
  Clock,
  Star,
  FileText
} from 'lucide-react-taro';
import { Network } from '@/network';
import EnterpriseTabbar from '@/components/enterprise-tabbar';

/**
 * 企业端简历管理页面
 * 整合"收到的简历"和"简历收藏"两个功能
 * 通过顶部Tab切换
 */

// ========== 收藏部分类型 ==========
interface FavoriteFolder {
  id: string;
  name: string;
  count: number;
}

interface FavoriteResume {
  id: number;
  name: string;
  avatar: string;
  school: string;
  major: string;
  degree: string;
  graduationYear: string;
  position: string;
  matchScore: number;
  skills: string[];
  favoriteTime: string;
  folderId: string;
  notes: string;
}

// ========== 投递简历类型 ==========
type ResumeStatus = 'all' | 'pending' | 'viewed' | 'interview' | 'hired' | 'rejected';

interface Application {
  id: number;
  status: string;
  coverLetter?: string;
  viewedAt?: string;
  interviewAt?: string;
  interviewLocation?: string;
  rejectReason?: string;
  hiredAt?: string;
  createdAt: string;
  updatedAt?: string;
  job: {
    id: number;
    title: string;
    workPlace: string;
    salaryMin: number;
    salaryMax: number;
    salaryType: string;
  } | null;
  student: {
    id: number;
    name: string;
    avatar?: string;
    major?: string;
    educationLevel?: string;
    graduationYear?: number;
  } | null;
  resume: {
    id: number;
    title?: string;
    summary?: string;
  } | null;
}

interface Stats {
  total: number;
  pending: number;
  viewed: number;
  interview: number;
  rejected: number;
  hired: number;
}

// ========== 状态配置 ==========
const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  pending: { label: '待查看', bg: 'bg-amber-50', text: 'text-amber-600' },
  viewed: { label: '已查看', bg: 'bg-blue-50', text: 'text-blue-600' },
  interview: { label: '面试中', bg: 'bg-purple-50', text: 'text-purple-600' },
  hired: { label: '已录用', bg: 'bg-green-50', text: 'text-green-600' },
  rejected: { label: '未通过', bg: 'bg-red-50', text: 'text-red-500' }
};

const statusTabs: { key: ResumeStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待查看' },
  { key: 'viewed', label: '已查看' },
  { key: 'interview', label: '面试中' },
  { key: 'hired', label: '已录用' },
  { key: 'rejected', label: '未通过' }
];

// ========== 模拟收藏数据 ==========
const mockFolders: FavoriteFolder[] = [
  { id: 'all', name: '全部收藏', count: 12 },
  { id: 'frontend', name: '前端开发', count: 5 },
  { id: 'backend', name: '后端开发', count: 4 },
  { id: 'pm', name: '产品经理', count: 3 }
];

const mockFavoriteResumes: FavoriteResume[] = [
  {
    id: 1,
    name: '张三',
    avatar: '',
    school: '北京大学',
    major: '计算机科学与技术',
    degree: '硕士',
    graduationYear: '2024',
    position: '前端开发工程师',
    matchScore: 95,
    skills: ['React', 'TypeScript', 'Node.js'],
    favoriteTime: '2024-01-15',
    folderId: 'frontend',
    notes: '技术扎实，沟通能力强'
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
    matchScore: 88,
    skills: ['Vue', 'JavaScript', 'CSS'],
    favoriteTime: '2024-01-14',
    folderId: 'frontend',
    notes: '有潜力，需培养'
  },
  {
    id: 3,
    name: '王五',
    avatar: '',
    school: '浙江大学',
    major: '计算机科学',
    degree: '硕士',
    graduationYear: '2024',
    position: '后端开发工程师',
    matchScore: 92,
    skills: ['Java', 'Spring', 'MySQL'],
    favoriteTime: '2024-01-13',
    folderId: 'backend',
    notes: ''
  }
];

const sortOptions = ['最近收藏', '匹配度优先', '学历优先'];

// 格式化时间
const formatTime = (time: string) => {
  if (!time) return '';
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const FavoritesPage = memo(() => {
  // ========== 状态 ==========
  const [activeTab, setActiveTab] = useState<'received' | 'favorites'>('received');
  
  // 收藏相关状态
  const [folders, setFolders] = useState<FavoriteFolder[]>([]);
  const [favoriteResumes, setFavoriteResumes] = useState<FavoriteResume[]>([]);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [selectedSort, setSelectedSort] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [editingMode, setEditingMode] = useState(false);
  const [selectedResumes, setSelectedResumes] = useState<number[]>([]);
  
  // 投递简历状态
  const [activeStatus, setActiveStatus] = useState<ResumeStatus>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, viewed: 0, interview: 0, rejected: 0, hired: 0 });
  
  // 通用状态
  const [loading, setLoading] = useState(true);

  // ========== 数据加载 ==========
  useEffect(() => {
    const timer = setTimeout(() => {
      setFolders(mockFolders);
      setFavoriteResumes(mockFavoriteResumes);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // 加载投递数据
  useEffect(() => {
    if (activeTab === 'received') {
      fetchStats();
      fetchApplications();
    }
  }, [activeTab, activeStatus]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await Network.request({
        url: '/api/applications/stats',
        method: 'GET'
      });
      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('获取统计失败:', error);
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/applications/company',
        method: 'GET',
        data: {
          status: activeStatus === 'all' ? '' : activeStatus,
          page: 1,
          pageSize: 100
        }
      });
      if (res.data.code === 200 && res.data.data) {
        setApplications(res.data.data.list || []);
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('获取简历列表失败:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [activeStatus]);

  // ========== 收藏相关方法 ==========
  const handleSelectFolder = useCallback((id: string) => {
    setSelectedFolder(id);
  }, []);

  const handleSortChange = useCallback((e) => {
    setSelectedSort(e.detail.value);
  }, []);

  const toggleEditMode = useCallback(() => {
    setEditingMode(!editingMode);
    if (editingMode) {
      setSelectedResumes([]);
    }
  }, [editingMode]);

  const toggleSelectResume = useCallback((id: number) => {
    setSelectedResumes(prev => 
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  }, []);

  const handleRemoveFavorite = useCallback((id: number) => {
    Taro.showModal({
      title: '确认取消收藏',
      content: '取消收藏后将无法在收藏列表中找到该候选人',
      success: (res) => {
        if (res.confirm) {
          setFavoriteResumes(prev => prev.filter(r => r.id !== id));
          Taro.showToast({ title: '已取消收藏', icon: 'success' });
        }
      }
    });
  }, []);

  const handleViewResume = useCallback((id: number, fromApplication = false) => {
    if (fromApplication) {
      Taro.navigateTo({ url: `/packageEnterprise/pages/resume-detail/index?id=${id}&from=application` });
    } else {
      Taro.navigateTo({ url: `/packageEnterprise/pages/resume-detail/index?id=${id}` });
    }
  }, []);

  const handleInviteInterview = useCallback((id: number) => {
    Taro.navigateTo({ url: `/packageEnterprise/pages/interview-arrange/index?resumeId=${id}` });
  }, []);

  // 筛选后的收藏简历
  const filteredResumes = useMemo(() => {
    let result = favoriteResumes;
    if (selectedFolder !== 'all') {
      result = result.filter(r => r.folderId === selectedFolder);
    }
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(r => 
        r.name.toLowerCase().includes(keyword) ||
        r.school.toLowerCase().includes(keyword) ||
        r.major.toLowerCase().includes(keyword)
      );
    }
    if (selectedSort === 1) {
      result = [...result].sort((a, b) => b.matchScore - a.matchScore);
    } else if (selectedSort === 2) {
      const degreeOrder: Record<string, number> = { '博士': 4, '硕士': 3, '本科': 2, '专科': 1 };
      result = [...result].sort((a, b) => 
        (degreeOrder[b.degree] || 0) - (degreeOrder[a.degree] || 0)
      );
    }
    return result;
  }, [favoriteResumes, selectedFolder, searchKeyword, selectedSort]);

  const getMatchScoreColor = useCallback((score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-blue-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-gray-500';
  }, []);

  // ========== 返回 ==========
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // ========== 渲染 ==========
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
          {activeTab === 'favorites' && (
            <View 
              className="px-3 py-2 rounded-full"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={toggleEditMode}
            >
              <Text className="text-blue-600 text-sm font-medium">{editingMode ? '取消' : '管理'}</Text>
            </View>
          )}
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
            <FileText size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">简历管理</Text>
            <Text className="text-gray-600 text-xs mt-1">收到的简历 · 我的收藏 · 高效筛选</Text>
          </View>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="bg-white px-4 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row">
          <View 
            className={`flex-1 py-3 flex flex-row items-center justify-center gap-2 border-b-2 ${
              activeTab === 'received' ? 'border-blue-500' : 'border-transparent'
            }`}
            onClick={() => setActiveTab('received')}
          >
            <FileText size={18} color={activeTab === 'received' ? '#2563EB' : '#9CA3AF'} />
            <Text className={`text-base font-medium ${activeTab === 'received' ? 'text-blue-600' : 'text-gray-500'}`}>
              收到的简历
            </Text>
            {stats.pending > 0 && (
              <View className="px-2 py-1 bg-red-500 rounded-full">
                <Text className="text-white text-xs">{stats.pending}</Text>
              </View>
            )}
          </View>
          <View 
            className={`flex-1 py-3 flex flex-row items-center justify-center gap-2 border-b-2 ${
              activeTab === 'favorites' ? 'border-blue-500' : 'border-transparent'
            }`}
            onClick={() => setActiveTab('favorites')}
          >
            <Heart size={18} color={activeTab === 'favorites' ? '#2563EB' : '#9CA3AF'} />
            <Text className={`text-base font-medium ${activeTab === 'favorites' ? 'text-blue-600' : 'text-gray-500'}`}>
              我的收藏
            </Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      {activeTab === 'received' ? (
        // ========== 收到的简历 ==========
        <>
          {/* 统计概览 */}
          <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
            <View className="flex flex-row justify-between items-center">
              <View className="flex flex-col items-center flex-1">
                <Text className="block text-xl font-bold text-gray-900">{stats.total}</Text>
                <Text className="block text-xs text-gray-500 mt-1">全部</Text>
              </View>
              <View className="flex flex-col items-center flex-1">
                <Text className="block text-xl font-bold text-amber-500">{stats.pending}</Text>
                <Text className="block text-xs text-gray-500 mt-1">待查看</Text>
              </View>
              <View className="flex flex-col items-center flex-1">
                <Text className="block text-xl font-bold text-purple-500">{stats.interview}</Text>
                <Text className="block text-xs text-gray-500 mt-1">面试中</Text>
              </View>
              <View className="flex flex-col items-center flex-1">
                <Text className="block text-xl font-bold text-green-500">{stats.hired}</Text>
                <Text className="block text-xs text-gray-500 mt-1">已录用</Text>
              </View>
            </View>
          </View>

          {/* 状态筛选 + 批量下载 */}
          <View className="bg-white px-4 py-2 border-b border-gray-100 flex-shrink-0">
            <View className="flex flex-row items-center justify-between">
              <ScrollView scrollX className="flex flex-row gap-2 flex-1">
                {statusTabs.map(tab => (
                  <View
                    key={tab.key}
                    className={`px-4 py-2 rounded-full flex-shrink-0 ${
                      activeStatus === tab.key ? 'bg-blue-500' : 'bg-gray-100'
                    }`}
                    onClick={() => setActiveStatus(tab.key)}
                  >
                    <Text className={`text-sm ${activeStatus === tab.key ? 'text-white' : 'text-gray-600'}`}>
                      {tab.label}
                    </Text>
                  </View>
                ))}
              </ScrollView>
              <View 
                className="ml-2 px-3 py-2 bg-blue-50 rounded-lg flex flex-row items-center gap-1"
                onClick={() => Taro.navigateTo({ url: '/packageEnterprise/pages/resume-batch-download/index' })}
              >
                <Text className="text-blue-600 text-sm font-medium">批量下载</Text>
              </View>
            </View>
          </View>

          {/* 简历列表 */}
          <ScrollView scrollY className="flex-1">
            <View className="px-4 py-4 pb-20">
              {loading ? (
                <View className="flex items-center justify-center py-10">
                  <Text className="text-gray-400">加载中...</Text>
                </View>
              ) : applications.length === 0 ? (
                <Card className="shadow-sm rounded-2xl">
                  <CardContent className="p-8 flex flex-col items-center justify-center">
                    <FileText size={48} color="#E5E7EB" />
                    <Text className="text-gray-400 text-sm mt-2">暂无简历</Text>
                  </CardContent>
                </Card>
              ) : (
                <View className="flex flex-col gap-3">
                  {applications.map(app => {
                    const statusInfo = statusConfig[app.status] || statusConfig.pending;
                    return (
                      <Card key={app.id} className="shadow-sm rounded-2xl">
                        <CardContent className="p-4">
                          <View 
                            className="flex flex-row items-start gap-3"
                            onClick={() => handleViewResume(app.student?.id || 0, true)}
                          >
                            {/* 头像 */}
                            <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <User size={24} color="#2563EB" />
                            </View>

                            {/* 信息 */}
                            <View className="flex-1">
                              <View className="flex flex-row items-center justify-between mb-1">
                                <Text className="text-base font-semibold text-gray-900">
                                  {app.student?.name || '未知'}
                                </Text>
                                <Badge className={`${statusInfo.bg} ${statusInfo.text} rounded-full`}>
                                  {statusInfo.label}
                                </Badge>
                              </View>

                              <View className="flex flex-row items-center gap-1 mb-1">
                                <GraduationCap size={12} color="#6B7280" />
                                <Text className="text-xs text-gray-500">
                                  {app.student?.major || '未知专业'} · {app.student?.educationLevel || '未知学历'}
                                </Text>
                              </View>

                              <View className="flex flex-row items-center gap-1 mb-2">
                                <Briefcase size={12} color="#6B7280" />
                                <Text className="text-xs text-gray-500">
                                  应聘：{app.job?.title || '未知岗位'}
                                </Text>
                              </View>

                              <View className="flex flex-row items-center gap-1">
                                <Clock size={12} color="#9CA3AF" />
                                <Text className="text-xs text-gray-400">{formatTime(app.createdAt)}</Text>
                              </View>
                            </View>
                          </View>

                          {/* 操作按钮 */}
                          <View className="flex flex-row justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleViewResume(app.student?.id || 0, true)}
                            >
                              查看简历
                            </Button>
                            {app.status === 'pending' && (
                              <Button 
                                size="sm"
                                onClick={() => handleInviteInterview(app.student?.id || 0)}
                              >
                                邀请面试
                              </Button>
                            )}
                          </View>
                        </CardContent>
                      </Card>
                    );
                  })}
                </View>
              )}
            </View>
          </ScrollView>
        </>
      ) : (
        // ========== 我的收藏 ==========
        <>
          {/* 收藏夹标签 */}
          <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
            <ScrollView scrollX className="flex flex-row gap-2">
              {folders.map(folder => (
                <View
                  key={folder.id}
                  className={`flex flex-row items-center gap-1 px-4 py-2 rounded-full flex-shrink-0 ${
                    selectedFolder === folder.id 
                      ? 'bg-blue-500' 
                      : 'bg-gray-100'
                  }`}
                  onClick={() => handleSelectFolder(folder.id)}
                >
                  <Heart 
                    size={14} 
                    color={selectedFolder === folder.id ? '#FFFFFF' : '#6B7280'} 
                  />
                  <Text className={`text-sm ${
                    selectedFolder === folder.id ? 'text-white' : 'text-gray-600'
                  }`}
                  >
                    {folder.name}
                  </Text>
                  <View className={`px-2 py-1 rounded-full ${
                    selectedFolder === folder.id ? 'bg-white bg-opacity-20' : 'bg-gray-200'
                  }`}
                  >
                    <Text className={`text-xs ${
                      selectedFolder === folder.id ? 'text-white' : 'text-gray-600'
                    }`}
                    >
                      {folder.count}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* 搜索和筛选 */}
          <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
            <View className="flex flex-row items-center gap-2">
              <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
                <Search size={16} color="#9CA3AF" />
                <View className="flex-1">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder="搜索姓名、学校、专业..."
                    value={searchKeyword}
                    onInput={(e) => setSearchKeyword(e.detail.value)}
                  />
                </View>
              </View>
              <Picker
                mode="selector"
                range={sortOptions}
                value={selectedSort}
                onChange={handleSortChange}
              >
                <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-xl">
                  <ListFilter size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{sortOptions[selectedSort]}</Text>
                </View>
              </Picker>
            </View>
          </View>

          {/* 收藏简历列表 */}
          <ScrollView scrollY className="flex-1">
            <View className="px-4 py-4 pb-20">
              {filteredResumes.length === 0 ? (
                <Card className="shadow-sm rounded-2xl">
                  <CardContent className="p-8 flex flex-col items-center justify-center">
                    <Heart size={48} color="#E5E7EB" />
                    <Text className="text-gray-400 text-sm mt-2">暂无收藏简历</Text>
                  </CardContent>
                </Card>
              ) : (
                <View className="flex flex-col gap-3">
                  {filteredResumes.map(resume => (
                    <Card 
                      key={resume.id} 
                      className={`shadow-sm rounded-2xl ${
                        selectedResumes.includes(resume.id) ? 'border-2 border-blue-500' : ''
                      }`}
                    >
                      <CardContent className="p-4">
                        <View 
                          className="flex flex-row items-start gap-3"
                          onClick={() => editingMode ? toggleSelectResume(resume.id) : handleViewResume(resume.id)}
                        >
                          {/* 编辑模式选择框 */}
                          {editingMode && (
                            <View 
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-3 ${
                                selectedResumes.includes(resume.id) 
                                  ? 'bg-blue-500 border-blue-500' 
                                  : 'border-gray-300'
                              }`}
                            >
                              {selectedResumes.includes(resume.id) && (
                                <Text className="text-white text-xs">✓</Text>
                              )}
                            </View>
                          )}

                          {/* 头像 */}
                          <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <User size={24} color="#2563EB" />
                          </View>

                          {/* 信息 */}
                          <View className="flex-1">
                            <View className="flex flex-row items-center justify-between mb-1">
                              <Text className="text-base font-semibold text-gray-900">{resume.name}</Text>
                              <View className="flex flex-row items-center gap-1">
                                <Star size={12} color="#FCD34D" />
                                <Text className={`text-sm font-semibold ${getMatchScoreColor(resume.matchScore)}`}>
                                  {resume.matchScore}%
                                </Text>
                              </View>
                            </View>

                            <View className="flex flex-row items-center gap-1 mb-1">
                              <GraduationCap size={12} color="#6B7280" />
                              <Text className="text-xs text-gray-500">
                                {resume.school} · {resume.major} · {resume.degree}
                              </Text>
                            </View>

                            <View className="flex flex-row items-center gap-1 mb-2">
                              <Briefcase size={12} color="#6B7280" />
                              <Text className="text-xs text-gray-500">应聘：{resume.position}</Text>
                            </View>

                            {/* 技能标签 */}
                            <View className="flex flex-row flex-wrap gap-1 mb-2">
                              {resume.skills.slice(0, 3).map(skill => (
                                <Badge key={skill} className="bg-gray-50 text-gray-600 rounded text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </View>

                            {/* 备注和时间 */}
                            <View className="flex flex-row items-center justify-between">
                              {resume.notes && (
                                <Text className="text-xs text-gray-400">备注：{resume.notes}</Text>
                              )}
                              <View className="flex flex-row items-center gap-1">
                                <Clock size={12} color="#9CA3AF" />
                                <Text className="text-xs text-gray-400">{resume.favoriteTime}</Text>
                              </View>
                            </View>
                          </View>
                        </View>

                        {/* 操作按钮 */}
                        {!editingMode && (
                          <View className="flex flex-row justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-red-200 text-red-600"
                              onClick={() => handleRemoveFavorite(resume.id)}
                            >
                              取消收藏
                            </Button>
                            <Button 
                              size="sm"
                              onClick={() => handleInviteInterview(resume.id)}
                            >
                              邀请面试
                            </Button>
                          </View>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </>
      )}

      {/* 自定义TabBar */}
      <EnterpriseTabbar current={0} />
    </View>
  );
});

FavoritesPage.displayName = 'FavoritesPage';

export default FavoritesPage;
