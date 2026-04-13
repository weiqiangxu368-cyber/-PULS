import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Phone,
  Users,
  TrendingUp,
  ChevronRight,
  User,
  RefreshCw,
  Calendar,
  Mail,
  Briefcase
} from 'lucide-react-taro';
import { educationApi, type University } from '@/services/education';

/**
 * 教育厅 - 高校详情页
 * 功能：高校基础信息、就业数据统计、招就处人员、招聘会列表
 */

// 模拟招就处人员数据
const mockAdminStaff = [
  { name: '张主任', role: '招就处处长', phone: '0571-88888001', email: 'zhang@university.edu.cn' },
  { name: '李老师', role: '就业指导科科长', phone: '0571-88888002', email: 'li@university.edu.cn' },
  { name: '王老师', role: '招聘会负责人', phone: '0571-88888003', email: 'wang@university.edu.cn' },
];

// 模拟招聘会数据
const mockJobfairs = [
  { id: 1, title: '2024届春季大型双选会', date: '2024-03-15', location: '体育馆', enterprises: 156, positions: 890 },
  { id: 2, title: '互联网行业专场招聘会', date: '2024-03-22', location: '学生活动中心', enterprises: 45, positions: 230 },
  { id: 3, title: '制造业专场招聘会', date: '2024-04-10', location: '图书馆一楼', enterprises: 38, positions: 185 },
];

const UniversityDetailPage = () => {
  const [loading, setLoading] = useState(true);
  const [university, setUniversity] = useState<University | null>(null);
  const [selectedYear, setSelectedYear] = useState(0);
  const yearOptions = ['2024届', '2023届', '2022届'];

  // 加载高校详情
  const loadUniversityDetail = useCallback(async (id: number) => {
    try {
      setLoading(true);
      const result = await educationApi.getUniversityDetail(id);
      setUniversity(result);
    } catch (error) {
      console.error('加载高校详情失败:', error);
      Taro.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // 获取路由参数
  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params;
    if (params?.id) {
      const id = Number(params.id);
      loadUniversityDetail(id);
    }
  }, [loadUniversityDetail]);

  const handleBack = () => {
    Taro.navigateBack();
  };

  // 获取高校类型文本
  const getTypeText = (type: string) => {
    const map: Record<string, string> = {
      undergraduate: '本科院校',
      college: '专科院校',
      vocational: '高职院校',
    };
    return map[type] || type;
  };

  // 获取类型标签样式
  const getTypeBadgeStyle = (type: string) => {
    const map: Record<string, string> = {
      undergraduate: 'bg-blue-50 text-blue-600',
      college: 'bg-green-50 text-green-600',
      vocational: 'bg-purple-50 text-purple-600',
    };
    return map[type] || 'bg-gray-50 text-gray-600';
  };

  // 获取状态文本和颜色
  const getStatusInfo = (status: string) => {
    const map: Record<string, { text: string; style: string }> = {
      active: { text: '正常', style: 'bg-green-50 text-green-600' },
      inactive: { text: '停用', style: 'bg-gray-50 text-gray-400' },
      banned: { text: '禁用', style: 'bg-red-50 text-red-600' },
    };
    return map[status] || { text: status, style: 'bg-gray-50 text-gray-400' };
  };

  // 加载状态
  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-2">
          <RefreshCw size={32} color="#2563EB" />
          <Text className="text-sm text-gray-500">加载中...</Text>
        </View>
      </View>
    );
  }

  // 无数据状态
  if (!university) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-2">
          <Building2 size={48} color="#D1D5DB" />
          <Text className="text-sm text-gray-400">高校不存在</Text>
          <View className="mt-4" onClick={handleBack}>
            <Text className="text-sm text-blue-600">返回上一页</Text>
          </View>
        </View>
      </View>
    );
  }

  const statusInfo = getStatusInfo(university.status);

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部信息卡 */}
      <View className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 pt-4 pb-6">
        <View className="flex flex-row items-center gap-3 mb-4">
          <View onClick={handleBack}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </View>
          <Text className="text-lg font-semibold text-white">高校详情</Text>
        </View>

        {/* 高校基础信息 */}
        <View className="bg-white rounded-2xl p-4 shadow-lg">
          <View className="flex flex-row items-center gap-3 mb-3">
            <View className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center">
              <Building2 size={28} color="#2563EB" />
            </View>
            <View className="flex flex-col gap-1 flex-1">
              <View className="flex flex-row items-center gap-2">
                <Text className="text-lg font-bold text-gray-900">{university.name}</Text>
                <Badge className={`text-xs rounded-full ${getTypeBadgeStyle(university.university_type)}`}>
                  {getTypeText(university.university_type)}
                </Badge>
              </View>
              <View className="flex flex-row items-center gap-3">
                <View className="flex flex-row items-center gap-1">
                  <Text className="text-xs text-gray-400">代码：{university.code}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <MapPin size={12} color="#9CA3AF" />
                  <Text className="text-xs text-gray-400">{university.province}·{university.city}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* 联系信息 */}
          <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
            <View className="flex flex-row items-center gap-2">
              <User size={14} color="#6B7280" />
              <Text className="text-xs text-gray-500">
                联系人：{university.contact_name || '暂无'}
              </Text>
            </View>
            <View className="flex flex-row items-center gap-2">
              <Phone size={14} color="#6B7280" />
              <Text className="text-xs text-gray-500">
                {university.contact_phone || '暂无'}
              </Text>
            </View>
            <Badge className={`text-xs rounded-full ${statusInfo.style}`}>
              {statusInfo.text}
            </Badge>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="px-4 pt-4" style={{ height: 'calc(100vh - 220px)' }}>
        {/* 就业数据总览 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <TrendingUp size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">就业数据总览</Text>
              </View>
              <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={(e) => setSelectedYear(Number(e.detail.value))}>
                <View className="flex flex-row items-center gap-1 px-2 py-1 bg-gray-50 rounded-lg">
                  <Text className="text-xs text-gray-600">{yearOptions[selectedYear]}</Text>
                  <ChevronRight size={14} color="#9CA3AF" />
                </View>
              </Picker>
            </View>

            {/* 数据统计 */}
            {university.employmentStats ? (
              <>
                <View className="flex flex-row justify-between items-center mb-3">
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-gray-900">
                      {university.employmentStats.total.toLocaleString()}
                    </Text>
                    <Text className="text-xs text-gray-500">毕业生总数</Text>
                  </View>
                  <View className="w-px h-10 bg-gray-200" />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-green-500">
                      {university.employmentStats.employed.toLocaleString()}
                    </Text>
                    <Text className="text-xs text-gray-500">已就业</Text>
                  </View>
                  <View className="w-px h-10 bg-gray-200" />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-blue-600">
                      {university.employmentStats.employmentRate}%
                    </Text>
                    <Text className="text-xs text-gray-500">就业率</Text>
                  </View>
                </View>

                {/* 进度条 */}
                <View className="mb-3">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-xs text-gray-500">就业率</Text>
                    <Text className="text-xs font-medium text-green-500">
                      {university.employmentStats.employmentRate}%
                    </Text>
                  </View>
                  <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <View 
                      className="h-full bg-green-500 rounded-full" 
                      style={{ width: `${university.employmentStats.employmentRate}%` }} 
                    />
                  </View>
                </View>

                {/* 其他统计 */}
                <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                  <View className="flex flex-col items-center">
                    <Text className="text-sm font-semibold text-blue-500">
                      {university.employmentStats.postgraduate}
                    </Text>
                    <Text className="text-xs text-gray-500">升学深造</Text>
                  </View>
                  <View className="flex flex-col items-center">
                    <Text className="text-sm font-semibold text-cyan-500">
                      {university.employmentStats.abroad}
                    </Text>
                    <Text className="text-xs text-gray-500">出国留学</Text>
                  </View>
                  <View className="flex flex-col items-center">
                    <Text className="text-sm font-semibold text-amber-500">
                      {university.employmentStats.unemployed}
                    </Text>
                    <Text className="text-xs text-gray-500">待就业</Text>
                  </View>
                </View>
              </>
            ) : (
              <View className="py-8 items-center">
                <Text className="text-sm text-gray-400">暂无就业数据</Text>
              </View>
            )}
          </CardContent>
        </Card>

        {/* 学校简介 */}
        {university.description && (
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Building2 size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">学校简介</Text>
              </View>
              <Text className="text-sm text-gray-600 leading-relaxed">
                {university.description}
              </Text>
            </CardContent>
          </Card>
        )}

        {/* 招就处人员 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <Users size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">招就处人员</Text>
          </View>
        </View>

        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-col gap-3">
              {mockAdminStaff.map((staff, index) => (
                <View key={index} className="flex flex-row items-center justify-between pb-3 border-b border-gray-100 last:border-b-0 last:pb-0">
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                      <User size={18} color="#2563EB" />
                    </View>
                    <View className="flex flex-col gap-1">
                      <Text className="text-sm font-medium text-gray-900">{staff.name}</Text>
                      <Text className="text-xs text-gray-500">{staff.role}</Text>
                    </View>
                  </View>
                  <View className="flex flex-col items-end gap-1">
                    <View className="flex flex-row items-center gap-1">
                      <Phone size={12} color="#9CA3AF" />
                      <Text className="text-xs text-gray-600">{staff.phone}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Mail size={12} color="#9CA3AF" />
                      <Text className="text-xs text-gray-600">{staff.email}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </CardContent>
        </Card>

        {/* 近期招聘会 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <Calendar size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">近期招聘会</Text>
          </View>
          <Text className="text-xs text-gray-400">共{mockJobfairs.length}场</Text>
        </View>

        <View className="flex flex-col gap-3 pb-20">
          {mockJobfairs.map((jobfair) => (
            <Card key={jobfair.id} className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-col gap-2">
                  <Text className="text-sm font-medium text-gray-900">{jobfair.title}</Text>
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center gap-2">
                      <Calendar size={14} color="#9CA3AF" />
                      <Text className="text-xs text-gray-500">{jobfair.date}</Text>
                      <MapPin size={14} color="#9CA3AF" />
                      <Text className="text-xs text-gray-500">{jobfair.location}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-4 pt-2 border-t border-gray-100">
                    <View className="flex flex-row items-center gap-1">
                      <Building2 size={12} color="#2563EB" />
                      <Text className="text-xs text-gray-600">{jobfair.enterprises}家</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Briefcase size={12} color="#10B981" />
                      <Text className="text-xs text-gray-600">{jobfair.positions}个岗位</Text>
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default UniversityDetailPage;
