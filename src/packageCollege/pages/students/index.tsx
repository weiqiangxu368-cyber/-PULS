import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useReachBottom, usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Search,
  ListFilter,
  User,
  GraduationCap,
  Phone,
  Mail,
  ChevronRight,
  RefreshCw,
  Briefcase,
  Upload
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';
import { Network } from '@/network';

/**
 * 学院端学生列表页面
 * 功能：搜索、筛选、分页加载、查看详情
 * 考虑后期数据交互：预留接口调用位置
 */

// 就业状态
type EmploymentStatus = 'employed' | 'seeking' | 'internship' | 'unemployed' | 'further_study';

// 学生信息
interface Student {
  id: number;
  studentId: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  grade: string;
  major: string;
  class: string;
  phone: string;
  email: string;
  status: EmploymentStatus;
  company?: string;
  position?: string;
  updatedTime: string;
}

// 筛选条件
interface FilterParams {
  keyword: string;
  grade: string;
  major: string;
  status: string;
}

// 状态显示配置
const statusConfig: Record<EmploymentStatus, { label: string; className: string }> = {
  employed: { label: '已就业', className: 'bg-green-50 text-green-600' },
  seeking: { label: '求职中', className: 'bg-yellow-50 text-yellow-600' },
  internship: { label: '实习中', className: 'bg-blue-50 text-blue-600' },
  unemployed: { label: '未就业', className: 'bg-gray-50 text-gray-600' },
  further_study: { label: '深造', className: 'bg-purple-50 text-purple-600' }
};

// 年级选项
const gradeOptions = ['全部年级', '2020级', '2021级', '2022级', '2023级', '2024级'];

// 专业选项
const majorOptions = ['全部专业', '计算机科学与技术', '软件工程', '网络工程', '信息安全', '数据科学'];

// 状态选项
const statusOptions = [
  { label: '全部状态', value: 'all' },
  { label: '已就业', value: 'employed' },
  { label: '求职中', value: 'seeking' },
  { label: '实习中', value: 'internship' },
  { label: '未就业', value: 'unemployed' },
  { label: '深造', value: 'further_study' }
];

// 每页数量
const PAGE_SIZE = 20;

const StudentListPage = memo(() => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  
  // 筛选条件
  const [filter, setFilter] = useState<FilterParams>({
    keyword: '',
    grade: '全部年级',
    major: '全部专业',
    status: 'all'
  });
  
  // 筛选面板显示
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // 初始化加载数据
  useEffect(() => {
    loadStudents(1, true);
  }, []);

  // 加载学生列表
  const loadStudents = useCallback(async (pageNum: number, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoadingMore(true);
    }

    try {
      // 构建查询参数
      const params: any = {
        page: pageNum,
        pageSize: PAGE_SIZE
      };
      
      if (filter.keyword) params.keyword = filter.keyword;
      if (filter.grade && filter.grade !== '全部年级') params.grade = filter.grade;
      if (filter.major && filter.major !== '全部专业') params.major = filter.major;
      if (filter.status && filter.status !== 'all') params.employmentStatus = filter.status;

      // 调用真实接口
      const response = await Network.request({
        url: '/api/college/students',
        method: 'GET',
        data: params
      });

      console.log('[College Students] API Response:', response);

      if (response.data?.code === 200) {
        const { list, total } = response.data.data;
        
        // 转换数据格式
        const formattedStudents = list.map((s: any) => ({
          id: s.id,
          studentId: s.student_no,
          name: s.name,
          avatar: s.user?.avatar || '',
          gender: s.gender,
          grade: s.grade,
          major: s.major,
          class: s.class_name || '',
          phone: s.user?.phone || '',
          email: s.email || '',
          status: s.employment_status,
          company: s.company_name,
          updatedTime: s.updated_at
        }));

        if (isRefresh) {
          setStudents(formattedStudents);
          setPage(1);
          setHasMore(formattedStudents.length < total);
          setRefreshing(false);
          Taro.stopPullDownRefresh();
        } else {
          setStudents(prev => [...prev, ...formattedStudents]);
          setHasMore(students.length + formattedStudents.length < total);
          setLoadingMore(false);
        }
      } else {
        throw new Error(response.data?.message || '加载失败');
      }
    } catch (error: any) {
      console.error('[College Students] Load error:', error);
      Taro.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      });
      setRefreshing(false);
      setLoadingMore(false);
    }
    
    setLoading(false);
  }, [filter, students.length]);

  // 下拉刷新
  usePullDownRefresh(() => {
    loadStudents(1, true);
  });

  // 上拉加载更多
  useReachBottom(() => {
    if (!loadingMore && hasMore && !refreshing) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadStudents(nextPage);
    }
  });

  // 手动刷新
  const handleRefresh = useCallback(() => {
    loadStudents(1, true);
  }, [loadStudents]);

  // 搜索
  const handleSearch = useCallback(() => {
    loadStudents(1, true);
  }, [loadStudents]);

  // 切换筛选面板
  const toggleFilterPanel = useCallback(() => {
    setShowFilterPanel(prev => !prev);
  }, []);

  // 更新筛选条件
  const updateFilter = useCallback((key: keyof FilterParams, value: string) => {
    setFilter(prev => ({ ...prev, [key]: value }));
  }, []);

  // 应用筛选
  const applyFilter = useCallback(() => {
    setShowFilterPanel(false);
    loadStudents(1, true);
  }, [loadStudents]);

  // 重置筛选
  const resetFilter = useCallback(() => {
    setFilter({
      keyword: '',
      grade: '全部年级',
      major: '全部专业',
      status: 'all'
    });
  }, []);

  // 查看学生详情
  const handleViewDetail = useCallback((studentId: number) => {
    Taro.navigateTo({ url: `/pages/college/student-detail/index?id=${studentId}` });
  }, []);

  // 拨打电话
  const handleCall = useCallback((phone: string) => {
    Taro.makePhoneCall({ phoneNumber: phone });
  }, []);

  // 发送邮件
  const handleEmail = useCallback((email: string) => {
    Taro.setClipboardData({
      data: email,
      success: () => Taro.showToast({ title: '邮箱已复制', icon: 'success' })
    });
  }, []);

  // 统计数据
  const stats = useMemo(() => ({
    total: students.length,
    employed: students.filter(s => s.status === 'employed').length,
    seeking: students.filter(s => s.status === 'seeking').length,
    internship: students.filter(s => s.status === 'internship').length
  }), [students]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 渲染学生卡片
  const renderStudentCard = useCallback((student: Student) => {
    const statusInfo = statusConfig[student.status];
    
    return (
      <Card key={student.id} className="shadow-sm rounded-2xl mb-3">
        <CardContent className="p-4">
          {/* 头部信息 */}
          <View 
            className="flex flex-row items-start gap-3"
            onClick={() => handleViewDetail(student.id)}
          >
            {/* 头像 */}
            <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User size={24} color="#2563EB" />
            </View>
            
            {/* 基本信息 */}
            <View className="flex-1 min-w-0">
              <View className="flex flex-row items-center justify-between mb-1">
                <View className="flex flex-row items-center gap-2">
                  <Text className="text-base font-semibold text-gray-900">{student.name}</Text>
                  <Text className="text-xs text-gray-400">{student.studentId}</Text>
                </View>
                <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
              </View>
              
              <View className="flex flex-row items-center gap-1 mb-1">
                <GraduationCap size={12} color="#6B7280" />
                <Text className="text-xs text-gray-500">
                  {student.grade} · {student.major} · {student.class}
                </Text>
              </View>
              
              {student.company && (
                <View className="flex flex-row items-center gap-1">
                  <Briefcase size={12} color="#22C55E" />
                  <Text className="text-xs text-gray-600">
                    {student.company} · {student.position}
                  </Text>
                </View>
              )}
            </View>
          </View>
          
          {/* 操作按钮 */}
          <View className="flex flex-row items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <View className="flex flex-row gap-2">
              <View 
                className="flex flex-row items-center gap-1 px-3 py-1 bg-gray-50 rounded-full"
                onClick={() => handleCall(student.phone)}
              >
                <Phone size={14} color="#6B7280" />
                <Text className="text-xs text-gray-600">联系</Text>
              </View>
              <View 
                className="flex flex-row items-center gap-1 px-3 py-1 bg-gray-50 rounded-full"
                onClick={() => handleEmail(student.email)}
              >
                <Mail size={14} color="#6B7280" />
                <Text className="text-xs text-gray-600">邮件</Text>
              </View>
            </View>
            <View 
              className="flex flex-row items-center gap-1"
              onClick={() => handleViewDetail(student.id)}
            >
              <Text className="text-xs text-blue-600">查看详情</Text>
              <ChevronRight size={14} color="#2563EB" />
            </View>
          </View>
        </CardContent>
      </Card>
    );
  }, [handleViewDetail, handleCall, handleEmail]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">学生列表</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View 
            className="p-2 rounded-full bg-blue-50"
            onClick={() => Taro.navigateTo({ url: '/packageCollege/pages/student-import/index' })}
          >
            <Upload size={18} color="#2563EB" />
          </View>
          <View 
            className="p-2 rounded-full bg-gray-100"
            onClick={handleRefresh}
          >
            <RefreshCw size={18} color={refreshing ? '#2563EB' : '#6B7280'} />
          </View>
        </View>
      </View>

      {/* 搜索和筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
            <Search size={16} color="#9CA3AF" />
            <View className="flex-1">
              <Input
                className="bg-transparent border-0 p-0 h-auto"
                placeholder="搜索姓名、学号..."
                value={filter.keyword}
                onInput={(e) => updateFilter('keyword', e.detail.value)}
                onConfirm={handleSearch}
              />
            </View>
          </View>
          <View 
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              showFilterPanel || filter.grade !== '全部年级' || filter.major !== '全部专业' || filter.status !== 'all'
                ? 'bg-blue-50' 
                : 'bg-gray-100'
            }`}
            onClick={toggleFilterPanel}
          >
            <ListFilter 
              size={18} 
              color={
                showFilterPanel || filter.grade !== '全部年级' || filter.major !== '全部专业' || filter.status !== 'all'
                  ? '#2563EB' 
                  : '#6B7280'
              } 
            />
          </View>
        </View>

        {/* 快速筛选标签 */}
        <View className="flex flex-row gap-2 mt-3">
          {statusOptions.slice(1, 4).map(status => (
            <Badge
              key={status.value}
              className={`rounded-full ${
                filter.status === status.value 
                  ? 'bg-blue-50 text-blue-600' 
                  : 'bg-gray-50 text-gray-600'
              }`}
              onClick={() => {
                updateFilter('status', filter.status === status.value ? 'all' : status.value);
                loadStudents(1, true);
              }}
            >
              {status.label}
            </Badge>
          ))}
        </View>
      </View>

      {/* 筛选面板 */}
      {showFilterPanel && (
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
          {/* 年级筛选 */}
          <View className="mb-3">
            <Text className="text-sm text-gray-500 mb-2">年级</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {gradeOptions.map(grade => (
                <Badge
                  key={grade}
                  className={`rounded-full ${
                    filter.grade === grade 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'bg-gray-50 text-gray-600'
                  }`}
                  onClick={() => updateFilter('grade', grade)}
                >
                  {grade}
                </Badge>
              ))}
            </View>
          </View>

          {/* 专业筛选 */}
          <View className="mb-3">
            <Text className="text-sm text-gray-500 mb-2">专业</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {majorOptions.map(major => (
                <Badge
                  key={major}
                  className={`rounded-full ${
                    filter.major === major 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'bg-gray-50 text-gray-600'
                  }`}
                  onClick={() => updateFilter('major', major)}
                >
                  {major}
                </Badge>
              ))}
            </View>
          </View>

          {/* 操作按钮 */}
          <View className="flex flex-row gap-2 mt-2">
            <Button size="sm" variant="outline" className="flex-1" onClick={resetFilter}>
              重置
            </Button>
            <Button size="sm" className="flex-1" onClick={applyFilter}>
              应用筛选
            </Button>
          </View>
        </View>
      )}

      {/* 统计卡片 */}
      <View className="px-4 py-3 flex-shrink-0">
        <View className="flex flex-row gap-2">
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-xl font-bold text-gray-900">{stats.total}</Text>
              <Text className="text-xs text-gray-500">总数</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-xl font-bold text-green-500">{stats.employed}</Text>
              <Text className="text-xs text-gray-500">已就业</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-xl font-bold text-yellow-500">{stats.seeking}</Text>
              <Text className="text-xs text-gray-500">求职中</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-xl font-bold text-blue-500">{stats.internship}</Text>
              <Text className="text-xs text-gray-500">实习中</Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* 学生列表 */}
      <ScrollView 
        scrollY 
        className="flex-1"
        style={{ height: '100vh' }}
      >
        <View className="px-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <RefreshCw size={24} color="#2563EB" className="animate-spin" />
              <Text className="text-gray-400 text-sm mt-2">加载中...</Text>
            </View>
          ) : students.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center justify-center">
                <User size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无学生数据</Text>
              </CardContent>
            </Card>
          ) : (
            <>
              {students.map(student => renderStudentCard(student))}
              
              {/* 加载更多提示 */}
              <View className="flex items-center justify-center py-4">
                {loadingMore ? (
                  <View className="flex flex-row items-center gap-2">
                    <RefreshCw size={16} color="#9CA3AF" className="animate-spin" />
                    <Text className="text-gray-400 text-sm">加载更多...</Text>
                  </View>
                ) : hasMore ? (
                  <Text className="text-gray-400 text-sm">上拉加载更多</Text>
                ) : (
                  <Text className="text-gray-400 text-sm">已加载全部</Text>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* 底部导航 */}
      <CollegeTabbar current={1} />
    </View>
  );
});

StudentListPage.displayName = 'StudentListPage';

export default StudentListPage;
