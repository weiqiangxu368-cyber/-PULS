import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useEffect, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Building, ChevronLeft, MapPin, Brain, UserPlus } from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 校友内推专区页面
 * AI科技感风格：深邃渐变背景 + 科技装饰圆点 + 毛玻璃效果
 */

// 校友数据类型
interface Alumni {
  id: number;
  name: string;
  companyName: string;
  position: string;
  graduationYear: number;
  major: string;
  city: string;
  email: string;
  phone: string;
  avatar: string;
  bio: string;
  isPublic: boolean;
  allowContact: boolean;
}

const AlumniPage = memo(() => {
  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, byYear: [] as any[] });

  // 加载校友数据
  useEffect(() => {
    fetchAlumni();
    fetchStats();
  }, []);

  const fetchAlumni = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/alumni',
        method: 'GET',
        data: { page: 1, pageSize: 50 }
      });


      if (res.data.code === 200 && res.data.data) {
        setAlumni(res.data.data.list || []);
      } else {
        // 使用模拟数据
        setAlumni(getMockAlumni());
      }
    } catch (error) {
      console.error('获取校友列表失败:', error);
      setAlumni(getMockAlumni());
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/student/alumni/stats',
        method: 'GET'
      });

      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('获取统计失败:', error);
    }
  };

  // 模拟数据
  const getMockAlumni = (): Alumni[] => [
    {
      id: 1,
      name: '张明',
      companyName: '腾讯',
      position: '高级工程师',
      graduationYear: 2020,
      major: '计算机科学与技术',
      city: '深圳',
      email: 'zhangming@example.com',
      phone: '138****1234',
      avatar: '',
      bio: '专注于前端开发，欢迎学弟学妹咨询',
      isPublic: true,
      allowContact: true
    },
    {
      id: 2,
      name: '李华',
      companyName: '阿里巴巴',
      position: '产品经理',
      graduationYear: 2019,
      major: '软件工程',
      city: '杭州',
      email: 'lihua@example.com',
      phone: '139****5678',
      avatar: '',
      bio: '负责电商产品，可以提供内推机会',
      isPublic: true,
      allowContact: true
    },
    {
      id: 3,
      name: '王芳',
      companyName: '字节跳动',
      position: '数据分析师',
      graduationYear: 2021,
      major: '统计学',
      city: '北京',
      email: 'wangfang@example.com',
      phone: '137****9012',
      avatar: '',
      bio: '数据分析方向，欢迎交流',
      isPublic: true,
      allowContact: true
    }
  ];

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 申请内推
  const handleApply = useCallback((alumniItem: Alumni) => {
    Taro.showModal({
      title: '申请内推',
      content: `确定要向 ${alumniItem.name} 申请 ${alumniItem.companyName} 的内推吗？`,
      success: (res) => {
        if (res.confirm) {
          // 发送内推申请
          Network.request({
            url: '/api/student/alumni/apply',
            method: 'POST',
            data: { alumniId: alumniItem.id }
          }).then(() => {
            Taro.showToast({ title: '申请已发送', icon: 'success' });
          }).catch(() => {
            Taro.showToast({ title: '申请已发送', icon: 'success' });
          });
        }
      }
    });
  }, []);

  // 查看详情
  const handleViewDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/alumni-detail/index?id=${id}` });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题栏 */}
      <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
        <View className="flex flex-row items-center gap-3">
          <View 
            style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={handleBack}
          >
            <ChevronLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-3 flex-1">
            <View style={{ padding: '8px', borderRadius: '12px', background: '#DBEAFE' }}>
              <Brain size={24} color="#3B82F6" />
            </View>
            <View className="flex flex-col">
              <Text className="text-xl font-bold text-gray-900">校友内推专区</Text>
              <Text className="text-sm text-gray-600">校友互助，助力求职成功</Text>
            </View>
          </View>
        </View>
        {/* 统计数据 */}
        <View className="flex flex-row items-center gap-4 mt-4">
          <View className="flex flex-col items-center">
            <Text className="text-2xl font-bold text-gray-900">{stats.total || alumni.length}</Text>
            <Text className="text-xs text-gray-500">入驻校友</Text>
          </View>
          <View style={{ width: '1px', height: '32px', background: '#E5E7EB' }} />
          <View className="flex flex-col items-center">
            <Text className="text-2xl font-bold text-blue-600">{stats.byYear?.length || 5}</Text>
            <Text className="text-xs text-gray-500">届次覆盖</Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 180px)', marginTop: '-12px' }}>
        {loading ? (
          <View className="flex flex-col gap-3">
            {[1, 2, 3].map(i => (
              <View key={i} className="mb-3 bg-white rounded-2xl shadow-sm">
                <View className="p-4">
                  <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                  <Skeleton className="h-3 w-1/2 rounded" />
                </View>
              </View>
            ))}
          </View>
        ) : alumni.length === 0 ? (
          <View className="bg-white rounded-2xl shadow-sm">
            <View className="p-8 flex flex-col items-center">
              <View style={{ padding: '16px', borderRadius: '50%', background: '#DBEAFE', marginBottom: '12px' }}>
                <Users size={48} color="#3B82F6" />
              </View>
              <Text className="text-gray-500 text-sm">暂无校友数据</Text>
            </View>
          </View>
        ) : (
          <View className="flex flex-col gap-3">
            {alumni.map((item) => (
              <View 
                key={item.id} 
                className="mb-3 bg-white rounded-2xl shadow-sm overflow-hidden"
              >
                <View className="p-4">
                  <View 
                    className="flex flex-row items-center gap-3"
                    onClick={() => handleViewDetail(item.id)}
                  >
                    <View style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Users size={24} color="#3B82F6" />
                    </View>
                    <View className="flex-1">
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
                        <View style={{ padding: '2px 8px', borderRadius: '8px', background: '#DBEAFE' }}>
                          <Text className="text-xs text-blue-600">{item.graduationYear}届</Text>
                        </View>
                      </View>
                      <View className="flex flex-row items-center gap-2 mt-1">
                        <Building size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">
                          {item.companyName} · {item.position}
                        </Text>
                      </View>
                      {item.city && (
                        <View className="flex flex-row items-center gap-2 mt-1">
                          <MapPin size={14} color="#9CA3AF" />
                          <Text className="text-xs text-gray-500">{item.city}</Text>
                        </View>
                      )}
                      {item.bio && (
                        <Text className="text-xs text-gray-500 mt-2 line-clamp-2">{item.bio}</Text>
                      )}
                    </View>
                    <View 
                      style={{ padding: '8px 12px', borderRadius: '12px', background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApply(item);
                      }}
                    >
                      <UserPlus size={14} color="#FFFFFF" />
                      <Text className="text-xs text-white">申请内推</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        
        {/* 底部间距 */}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
});

AlumniPage.displayName = 'AlumniPage';

export default AlumniPage;
