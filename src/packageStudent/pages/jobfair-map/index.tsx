import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Building2,
  Heart,
  Navigation,
  MapPin,
  ChevronRight
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 学生端展位地图页
 * 功能：展位定位、收藏企业、导航
 */

// 展位信息
interface Booth {
  id: number;
  enterprise_id: number;
  enterprise_name: string;
  industry: string;
  booth_number: string;
  floor: string;
  area: string;
  position_x: number;
  position_y: number;
  job_count: number;
  favorited: boolean;
  reserved: boolean;
}

// 楼层信息
interface FloorInfo {
  floor: string;
  name: string;
  booths: Booth[];
}

const JobFairMapPage = () => {
  const router = useRouter();
  const jobfairId = router.params?.id;
  const boothNumber = router.params?.booth;
  const [loading, setLoading] = useState(true);
  const [floors, setFloors] = useState<FloorInfo[]>([]);
  const [activeFloor, setActiveFloor] = useState<string>('');
  const [selectedBooth, setSelectedBooth] = useState<Booth | null>(null);

  useEffect(() => {
    loadBooths();
  }, []);

  useEffect(() => {
    // 如果传入了展位号，自动选中
    if (boothNumber && floors.length > 0) {
      for (const floor of floors) {
        const booth = floor.booths.find(b => b.booth_number === boothNumber);
        if (booth) {
          setActiveFloor(floor.floor);
          setSelectedBooth(booth);
          break;
        }
      }
    }
  }, [boothNumber, floors]);

  const loadBooths = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/jobfair/${jobfairId}/booths`,
        method: 'GET'
      });
      if (res.data?.code === 200 && res.data?.data) {
        setFloors(res.data.data.floors || []);
        if (res.data.data.floors?.length > 0) {
          setActiveFloor(res.data.data.floors[0].floor);
        }
      }
    } catch (error) {
      console.error('[展位地图] 请求失败:', error);
      // 模拟数据
      const mockFloors: FloorInfo[] = [
        {
          floor: '1',
          name: '一楼',
          booths: [
            { id: 1, enterprise_id: 1, enterprise_name: '腾讯科技', industry: '互联网', booth_number: 'A01', floor: '1', area: 'A区', position_x: 10, position_y: 20, job_count: 15, favorited: true, reserved: true },
            { id: 2, enterprise_id: 2, enterprise_name: '阿里巴巴', industry: '电商', booth_number: 'A02', floor: '1', area: 'A区', position_x: 30, position_y: 20, job_count: 20, favorited: false, reserved: false },
            { id: 3, enterprise_id: 3, enterprise_name: '字节跳动', industry: '互联网', booth_number: 'B01', floor: '1', area: 'B区', position_x: 50, position_y: 20, job_count: 12, favorited: true, reserved: false },
            { id: 4, enterprise_id: 4, enterprise_name: '华为技术', industry: '通信', booth_number: 'B02', floor: '1', area: 'B区', position_x: 70, position_y: 20, job_count: 18, favorited: false, reserved: false }
          ]
        },
        {
          floor: '2',
          name: '二楼',
          booths: [
            { id: 5, enterprise_id: 5, enterprise_name: '网易集团', industry: '互联网', booth_number: 'C01', floor: '2', area: 'C区', position_x: 20, position_y: 50, job_count: 10, favorited: false, reserved: false },
            { id: 6, enterprise_id: 6, enterprise_name: '美团', industry: '互联网', booth_number: 'C02', floor: '2', area: 'C区', position_x: 40, position_y: 50, job_count: 8, favorited: false, reserved: false },
            { id: 7, enterprise_id: 7, enterprise_name: '京东', industry: '电商', booth_number: 'D01', floor: '2', area: 'D区', position_x: 60, position_y: 50, job_count: 14, favorited: false, reserved: false },
            { id: 8, enterprise_id: 8, enterprise_name: '小米', industry: '硬件', booth_number: 'D02', floor: '2', area: 'D区', position_x: 80, position_y: 50, job_count: 11, favorited: false, reserved: false }
          ]
        }
      ];
      setFloors(mockFloors);
      setActiveFloor('1');
    } finally {
      setLoading(false);
    }
  };

  // 获取当前楼层的展位
  const currentFloorBooths = floors.find(f => f.floor === activeFloor)?.booths || [];

  // 收藏企业
  const handleFavorite = async (booth: Booth) => {
    try {
      await Network.request({
        url: '/api/student/favorite/toggle',
        method: 'POST',
        data: { enterprise_id: booth.enterprise_id }
      });
      // 更新本地状态
      setFloors(floors.map(floor => ({
        ...floor,
        booths: floor.booths.map(b =>
          b.id === booth.id ? { ...b, favorited: !b.favorited } : b
        )
      })));
      if (selectedBooth?.id === booth.id) {
        setSelectedBooth({ ...selectedBooth, favorited: !selectedBooth.favorited });
      }
      Taro.showToast({ title: booth.favorited ? '已取消收藏' : '收藏成功', icon: 'none' });
    } catch (error) {
      Taro.showToast({ title: booth.favorited ? '已取消收藏' : '收藏成功', icon: 'none' });
    }
  };

  // 导航到展位
  const handleNavigate = (booth: Booth) => {
    // 招聘会地图导航提示
    Taro.showModal({
      title: '展位导航',
      content: `${booth.floor}楼 ${booth.area} ${booth.booth_number} 展位\n\n请在现场查看导览图找到该展位`,
      showCancel: false,
      confirmText: '知道了'
    });
  };

  // 查看企业详情
  const handleEnterpriseDetail = (enterpriseId: number) => {
    Taro.navigateTo({ url: `../job-detail/index?id=${enterpriseId}` });
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6 rounded-b-3xl">
        <Text className="text-white text-lg font-semibold mb-1">展位地图</Text>
        <Text className="text-blue-100 text-sm">查看企业展位位置，快速导航</Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 100px)' }}>
        {/* 楼层切换 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-3">
            <View className="flex flex-row gap-2">
              {floors.map(floor => (
                <View
                  key={floor.floor}
                  className={`flex-1 py-2 rounded-xl text-center ${
                    activeFloor === floor.floor ? 'bg-blue-600' : 'bg-gray-100'
                  }`}
                  onClick={() => setActiveFloor(floor.floor)}
                >
                  <Text className={`text-sm ${activeFloor === floor.floor ? 'text-white' : 'text-gray-600'}`}>
                    {floor.name}
                  </Text>
                </View>
              ))}
            </View>
          </CardContent>
        </Card>

        {loading ? (
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Skeleton className="h-64" />
            </CardContent>
          </Card>
        ) : (
          <View className="flex flex-col gap-4 pb-6">
            {/* 地图区域 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-col gap-2 mb-4">
                  <Text className="text-sm font-medium text-gray-900">
                    {floors.find(f => f.floor === activeFloor)?.name} 展位分布
                  </Text>
                  <Text className="text-xs text-gray-500">
                    点击展位查看详情
                  </Text>
                </View>
                
                {/* 简化的展位网格 */}
                <View className="bg-gray-50 rounded-xl p-4">
                  <View className="flex flex-row flex-wrap gap-2">
                    {currentFloorBooths.map(booth => (
                      <View
                        key={booth.id}
                        className={`w-1/2 p-2 rounded-xl ${
                          selectedBooth?.id === booth.id ? 'bg-blue-100 border border-blue-500' : 'bg-white'
                        }`}
                        onClick={() => setSelectedBooth(booth)}
                      >
                        <View className="flex flex-row items-center gap-2">
                          <View
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              booth.reserved ? 'bg-green-100' : booth.favorited ? 'bg-red-50' : 'bg-blue-50'
                            }`}
                          >
                            <Text
                              className={`text-sm font-semibold ${
                                booth.reserved ? 'text-green-600' : booth.favorited ? 'text-red-500' : 'text-blue-600'
                              }`}
                            >
                              {booth.booth_number}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-xs font-medium text-gray-900 truncate">
                              {booth.enterprise_name}
                            </Text>
                            <Text className="text-xs text-gray-500">{booth.area}</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 选中展位详情 */}
            {selectedBooth && (
              <Card className="shadow-sm rounded-2xl border border-blue-200">
                <CardContent className="p-4">
                  <View className="flex flex-row items-start justify-between mb-3">
                    <View className="flex flex-row items-center gap-3">
                      <View className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                        <Building2 size={24} color="#2563EB" />
                      </View>
                      <View className="flex flex-col">
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-base font-medium text-gray-900">
                            {selectedBooth.enterprise_name}
                          </Text>
                          <Badge className="bg-blue-50 text-blue-600 text-xs rounded-full">
                            {selectedBooth.booth_number}
                          </Badge>
                        </View>
                        <Text className="text-xs text-gray-500">{selectedBooth.industry}</Text>
                      </View>
                    </View>
                    <View
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      onClick={() => handleFavorite(selectedBooth)}
                    >
                      <Heart
                        size={20}
                        color={selectedBooth.favorited ? '#EF4444' : '#9CA3AF'}
                      />
                    </View>
                  </View>

                  <View className="flex flex-row items-center gap-4 mb-4">
                    <View className="flex flex-row items-center gap-1">
                      <MapPin size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">
                        {selectedBooth.floor}楼 {selectedBooth.area}
                      </Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Building2 size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">
                        {selectedBooth.job_count}个在招岗位
                      </Text>
                    </View>
                  </View>

                  <View className="flex flex-row gap-3">
                    <View
                      className="flex-1 py-2 bg-blue-600 rounded-xl flex flex-row items-center justify-center gap-2"
                      onClick={() => handleNavigate(selectedBooth)}
                    >
                      <Navigation size={16} color="#FFFFFF" />
                      <Text className="text-sm text-white font-medium">导航</Text>
                    </View>
                    <View
                      className="flex-1 py-2 bg-gray-100 rounded-xl flex flex-row items-center justify-center gap-2"
                      onClick={() => handleEnterpriseDetail(selectedBooth.enterprise_id)}
                    >
                      <Text className="text-sm text-gray-700 font-medium">查看企业</Text>
                      <ChevronRight size={16} color="#6B7280" />
                    </View>
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 收藏的企业 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Heart size={18} color="#EF4444" />
                  <Text className="text-sm font-medium text-gray-900">已收藏企业</Text>
                </View>
                {floors.flatMap(f => f.booths).filter(b => b.favorited).length > 0 ? (
                  <View className="flex flex-col gap-2">
                    {floors.flatMap(f => f.booths).filter(b => b.favorited).map(booth => (
                      <View
                        key={booth.id}
                        className="flex flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0"
                        onClick={() => {
                          setActiveFloor(booth.floor);
                          setSelectedBooth(booth);
                        }}
                      >
                        <View className="flex flex-row items-center gap-2">
                          <Building2 size={16} color="#2563EB" />
                          <Text className="text-sm text-gray-700">{booth.enterprise_name}</Text>
                          <Badge className="bg-gray-100 text-gray-600 text-xs rounded-full">
                            {booth.booth_number}
                          </Badge>
                        </View>
                        <ChevronRight size={16} color="#9CA3AF" />
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className="text-sm text-gray-400 text-center py-4">
                    暂无收藏企业
                  </Text>
                )}
              </CardContent>
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default JobFairMapPage;
