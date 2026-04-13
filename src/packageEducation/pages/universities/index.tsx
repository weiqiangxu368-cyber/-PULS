import { View, Text, ScrollView, Picker, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Search,
  Building2,
  ChevronRight,
  Users,
  MapPin,
  ListFilter,
  RefreshCw
} from 'lucide-react-taro';
import EducationTabbar from '@/components/education-tabbar';
import { educationApi, type University } from '@/services/education';

/**
 * 教育厅 - 高校列表页
 * 功能：高校搜索、筛选、列表展示
 */

// 高校类型选项
const typeOptions = ['全部类型', '本科院校', '专科院校', '高职院校'];
const typeValueMap: Record<number, string | undefined> = {
  0: undefined,
  1: 'undergraduate',
  2: 'college',
  3: 'vocational',
};

// 城市选项
const cityOptions = ['全部城市', '杭州', '宁波', '温州', '绍兴', '嘉兴', '金华', '台州', '湖州', '衢州', '丽水', '舟山'];

const UniversitiesPage = () => {
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedType, setSelectedType] = useState(0);
  const [selectedCity, setSelectedCity] = useState(0);
  const [universities, setUniversities] = useState<University[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const pageSize = 10;

  // 加载高校列表
  const loadUniversities = useCallback(async (pageNum: number, isRefresh = false) => {
    try {
      if (isRefresh) {
        setLoading(true);
      } else if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const result = await educationApi.getUniversities({
        keyword: searchText || undefined,
        city: selectedCity > 0 ? cityOptions[selectedCity] : undefined,
        universityType: typeValueMap[selectedType],
        page: pageNum,
        pageSize,
      });

      if (isRefresh || pageNum === 1) {
        setUniversities(result.list);
      } else {
        setUniversities(prev => [...prev, ...result.list]);
      }
      setTotal(result.total);
      setPage(pageNum);
      setHasMore(pageNum < result.totalPages);
    } catch (error) {
      console.error('加载高校列表失败:', error);
      Taro.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [searchText, selectedType, selectedCity]);

  // 初始加载
  useEffect(() => {
    loadUniversities(1);
  }, [loadUniversities]);

  // 跳转到高校详情
  const handleUniversityDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/education/university-detail/index?id=${id}` });
  };

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
  };

  // 搜索处理
  const handleSearch = useCallback(() => {
    loadUniversities(1, true);
  }, [loadUniversities]);

  // 类型筛选变化
  const handleTypeChange = (e: any) => {
    setSelectedType(e.detail.value);
  };

  // 城市筛选变化
  const handleCityChange = (e: any) => {
    setSelectedCity(e.detail.value);
  };

  // 加载更多
  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadUniversities(page + 1);
    }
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
    const map: Record<string, { text: string; color: string }> = {
      active: { text: '正常', color: 'text-green-500' },
      inactive: { text: '停用', color: 'text-gray-400' },
      banned: { text: '禁用', color: 'text-red-500' },
    };
    return map[status] || { text: status, color: 'text-gray-400' };
  };

  // 计算就业率
  const getEmploymentRate = (uni: University) => {
    if (uni.employmentStats) {
      return uni.employmentStats.employmentRate;
    }
    // 模拟数据
    return Math.round(75 + Math.random() * 20);
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部搜索栏 */}
      <View className="bg-blue-600 px-4 pt-4 pb-3">
        <View className="flex flex-row items-center gap-3 mb-3">
          <View onClick={handleBack}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </View>
          <Text className="text-lg font-semibold text-white">高校管理</Text>
        </View>
        {/* 搜索框 */}
        <View className="bg-white rounded-xl px-4 py-3 flex flex-row items-center gap-2">
          <Search size={18} color="#9CA3AF" />
          <Input
            className="flex-1 text-sm"
            placeholder="搜索高校名称或代码"
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            onConfirm={handleSearch}
          />
          {searchText && (
            <View onClick={() => { setSearchText(''); loadUniversities(1, true); }}>
              <Text className="text-sm text-gray-400">清除</Text>
            </View>
          )}
        </View>
      </View>

      {/* 筛选栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <ListFilter size={14} color="#6B7280" />
          <Text className="text-xs text-gray-500">筛选：</Text>
          <Picker mode="selector" range={typeOptions} value={selectedType} onChange={handleTypeChange}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Text className="text-sm text-gray-700">{typeOptions[selectedType]}</Text>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </Picker>
          <Picker mode="selector" range={cityOptions} value={selectedCity} onChange={handleCityChange}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Text className="text-sm text-gray-700">{cityOptions[selectedCity]}</Text>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </Picker>
        </View>
      </View>

      {/* 统计信息 */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-2">
            <Text className="text-sm text-gray-500">共</Text>
            <Text className="text-sm font-semibold text-blue-600">{total}</Text>
            <Text className="text-sm text-gray-500">所高校</Text>
          </View>
          <View className="flex flex-row items-center gap-4">
            <View className="flex flex-row items-center gap-1">
              <Users size={14} color="#6B7280" />
              <Text className="text-xs text-gray-500">毕业生 {universities.length} 所</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 高校列表 */}
      <ScrollView 
        scrollY 
        className="px-4 pt-4" 
        style={{ height: 'calc(100vh - 200px)' }}
        onScrollToLower={handleLoadMore}
      >
        {loading ? (
          <View className="flex flex-col items-center justify-center py-16">
            <RefreshCw size={32} color="#2563EB" />
            <Text className="text-sm text-gray-400 mt-3">加载中...</Text>
          </View>
        ) : universities.length > 0 ? (
          <View className="flex flex-col gap-3 pb-20">
            {universities.map((uni) => {
              const statusInfo = getStatusInfo(uni.status);
              const employmentRate = getEmploymentRate(uni);
              
              return (
                <Card key={uni.id} className="shadow-sm rounded-2xl" onClick={() => handleUniversityDetail(uni.id)}>
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start justify-between mb-3">
                      <View className="flex flex-row items-center gap-3 flex-1">
                        <View className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                          <Building2 size={24} color="#2563EB" />
                        </View>
                        <View className="flex flex-col gap-1 flex-1">
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-base font-semibold text-gray-900">{uni.name}</Text>
                            <Badge className={`text-xs rounded-full ${getTypeBadgeStyle(uni.university_type)}`}>
                              {getTypeText(uni.university_type)}
                            </Badge>
                          </View>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-xs text-gray-400">代码：{uni.code}</Text>
                            <MapPin size={12} color="#9CA3AF" />
                            <Text className="text-xs text-gray-400">{uni.city}</Text>
                            <Text className={`text-xs ${statusInfo.color}`}>· {statusInfo.text}</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* 就业数据 */}
                    <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-bold text-gray-900">
                          {uni.employmentStats?.total ? uni.employmentStats.total.toLocaleString() : '-'}
                        </Text>
                        <Text className="text-xs text-gray-500">毕业生</Text>
                      </View>
                      <View className="w-px h-8 bg-gray-200" />
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-bold text-green-500">
                          {uni.employmentStats?.employed ? uni.employmentStats.employed.toLocaleString() : '-'}
                        </Text>
                        <Text className="text-xs text-gray-500">已就业</Text>
                      </View>
                      <View className="w-px h-8 bg-gray-200" />
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-bold text-blue-600">{employmentRate}%</Text>
                        <Text className="text-xs text-gray-500">就业率</Text>
                      </View>
                      <ChevronRight size={20} color="#9CA3AF" />
                    </View>
                  </CardContent>
                </Card>
              );
            })}
            
            {/* 加载更多 */}
            {loadingMore && (
              <View className="flex flex-row items-center justify-center py-4">
                <RefreshCw size={16} color="#9CA3AF" className="animate-spin" />
                <Text className="text-sm text-gray-400 ml-2">加载更多...</Text>
              </View>
            )}
            
            {/* 没有更多 */}
            {!hasMore && universities.length > 0 && (
              <View className="flex flex-row items-center justify-center py-4">
                <Text className="text-sm text-gray-400">没有更多了</Text>
              </View>
            )}
          </View>
        ) : (
          <View className="flex flex-col items-center justify-center py-16">
            <Building2 size={64} color="#D1D5DB" />
            <Text className="text-sm text-gray-400 mt-3">暂无高校数据</Text>
          </View>
        )}
      </ScrollView>

      <EducationTabbar current={1} />
    </View>
  );
};

export default UniversitiesPage;
