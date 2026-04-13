import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Grid2x2,
  Building2,
  Check,
  Circle,
  RefreshCw,
  Shuffle,
  Download
} from 'lucide-react-taro';

/**
 * 招就处 - 展位分配工作台
 * 功能：展位图展示、手动分配、自动分配、展位状态管理
 */

// 展位状态
type BoothStatus = 'empty' | 'assigned' | 'occupied';

// 展位信息
interface Booth {
  id: string;
  boothNumber: string;
  area: string; // A区/B区/C区
  row: number;
  col: number;
  status: BoothStatus;
  enterprise?: {
    id: number;
    name: string;
    industry: string;
    contactPerson: string;
    contactPhone: string;
  };
}

// 待分配企业
interface PendingEnterprise {
  id: number;
  name: string;
  industry: string;
  contactPerson: string;
  contactPhone: string;
  registrationTime: string;
  priority: 'high' | 'normal' | 'low';
}

// 展位区域配置
const areaConfig: Record<string, { color: string; label: string }> = {
  A: { color: 'bg-blue-50 border-blue-200', label: 'A区' },
  B: { color: 'bg-green-50 border-green-200', label: 'B区' },
  C: { color: 'bg-purple-50 border-purple-200', label: 'C区' },
  D: { color: 'bg-amber-50 border-amber-200', label: 'D区' },
};

// 状态颜色配置
const statusConfig: Record<BoothStatus, { color: string; label: string }> = {
  empty: { color: 'bg-white border-gray-200', label: '空闲' },
  assigned: { color: 'bg-blue-100 border-blue-400', label: '已分配' },
  occupied: { color: 'bg-green-100 border-green-400', label: '已确认' },
};

// 模拟展位数据
const generateMockBooths = (): Booth[] => {
  const booths: Booth[] = [];
  const areas = ['A', 'B', 'C', 'D'];
  const enterprises = [
    { id: 1, name: '华为技术', industry: '通信', contactPerson: '王经理', contactPhone: '13800138001' },
    { id: 2, name: '阿里巴巴', industry: '互联网', contactPerson: '李总监', contactPhone: '13800138002' },
    { id: 3, name: '腾讯科技', industry: '互联网', contactPerson: '张主管', contactPhone: '13800138003' },
    { id: 4, name: '字节跳动', industry: '互联网', contactPerson: '赵经理', contactPhone: '13800138004' },
    { id: 5, name: '美团', industry: '互联网', contactPerson: '钱总监', contactPhone: '13800138005' },
  ];

  let enterpriseIndex = 0;
  areas.forEach((area) => {
    for (let row = 1; row <= 3; row++) {
      for (let col = 1; col <= 5; col++) {
        const boothNumber = `${area}${String(row).padStart(2, '0')}${col}`;
        const isAssigned = Math.random() > 0.6 && enterpriseIndex < enterprises.length;
        const enterprise = isAssigned ? enterprises[enterpriseIndex++] : undefined;

        booths.push({
          id: boothNumber,
          boothNumber,
          area,
          row,
          col,
          status: enterprise ? (Math.random() > 0.5 ? 'assigned' : 'occupied') : 'empty',
          enterprise: enterprise,
        });
      }
    }
  });

  return booths;
};

// 模拟待分配企业数据
const generateMockPendingEnterprises = (): PendingEnterprise[] => [
  { id: 10, name: '小米科技', industry: '智能硬件', contactPerson: '孙经理', contactPhone: '13800138010', registrationTime: '03-15 10:30', priority: 'high' },
  { id: 11, name: '京东集团', industry: '电商', contactPerson: '周总监', contactPhone: '13800138011', registrationTime: '03-15 11:20', priority: 'normal' },
  { id: 12, name: '网易集团', industry: '互联网', contactPerson: '吴经理', contactPhone: '13800138012', registrationTime: '03-15 14:00', priority: 'normal' },
  { id: 13, name: '百度', industry: '互联网', contactPerson: '郑主管', contactPhone: '13800138013', registrationTime: '03-15 15:30', priority: 'low' },
  { id: 14, name: '滴滴出行', industry: '出行服务', contactPerson: '王经理', contactPhone: '13800138014', registrationTime: '03-15 16:45', priority: 'normal' },
];

const BoothAssignPage = memo(() => {
  const router = Taro.useRouter();
  const jobfairId = router.params.id || '1';
  const jobfairName = router.params.name || '2024春季校园招聘会';

  const [booths, setBooths] = useState<Booth[]>([]);
  const [pendingEnterprises, setPendingEnterprises] = useState<PendingEnterprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [selectedBooth, setSelectedBooth] = useState<Booth | null>(null);
  const [selectedEnterprise, setSelectedEnterprise] = useState<PendingEnterprise | null>(null);

  // 加载数据
  useEffect(() => {
    loadData();
  }, [jobfairId]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: 后端API准备好后启用
      // const [boothsRes, enterprisesRes] = await Promise.all([
      //   Network.request({ url: `/api/admin/jobfairs/${jobfairId}/booths` }),
      //   Network.request({ url: `/api/admin/jobfairs/${jobfairId}/pending-enterprises` }),
      // ]);
      // setBooths(boothsRes.data.data || []);
      // setPendingEnterprises(enterprisesRes.data.data || []);

      // 模拟数据
      setBooths(generateMockBooths());
      setPendingEnterprises(generateMockPendingEnterprises());
    } catch (error) {
      console.error('加载展位数据失败:', error);
      setBooths(generateMockBooths());
      setPendingEnterprises(generateMockPendingEnterprises());
    } finally {
      setLoading(false);
    }
  }, [jobfairId]);

  // 统计数据
  const stats = useMemo(() => {
    const total = booths.length;
    const empty = booths.filter(b => b.status === 'empty').length;
    const assigned = booths.filter(b => b.status === 'assigned').length;
    const occupied = booths.filter(b => b.status === 'occupied').length;
    return { total, empty, assigned, occupied, pending: pendingEnterprises.length };
  }, [booths, pendingEnterprises]);

  // 按区域分组的展位
  const boothsByArea = useMemo(() => {
    const grouped: Record<string, Booth[]> = {};
    booths.forEach(booth => {
      if (!grouped[booth.area]) {
        grouped[booth.area] = [];
      }
      grouped[booth.area].push(booth);
    });
    return grouped;
  }, [booths]);

  // 选择展位
  const handleSelectBooth = useCallback((booth: Booth) => {
    if (booth.status === 'empty') {
      setSelectedBooth(booth);
    } else if (booth.enterprise) {
      // 已分配的展位，显示企业信息
      Taro.showModal({
        title: booth.boothNumber,
        content: `企业：${booth.enterprise.name}\n行业：${booth.enterprise.industry}\n联系人：${booth.enterprise.contactPerson}`,
        confirmText: '取消分配',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            handleCancelAssignment(booth.id);
          }
        }
      });
    }
  }, []);

  // 选择企业
  const handleSelectEnterprise = useCallback((enterprise: PendingEnterprise) => {
    setSelectedEnterprise(prev => prev?.id === enterprise.id ? null : enterprise);
  }, []);

  // 分配展位
  const handleAssignBooth = useCallback(() => {
    if (!selectedBooth || !selectedEnterprise) {
      Taro.showToast({ title: '请选择展位和企业', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认分配',
      content: `将 ${selectedEnterprise.name} 分配到 ${selectedBooth.boothNumber}？`,
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用后端API
          setBooths(prev => prev.map(b => 
            b.id === selectedBooth.id 
              ? { ...b, status: 'assigned' as BoothStatus, enterprise: { id: selectedEnterprise.id, name: selectedEnterprise.name, industry: selectedEnterprise.industry, contactPerson: selectedEnterprise.contactPerson, contactPhone: selectedEnterprise.contactPhone } }
              : b
          ));
          setPendingEnterprises(prev => prev.filter(e => e.id !== selectedEnterprise.id));
          setSelectedBooth(null);
          setSelectedEnterprise(null);
          Taro.showToast({ title: '分配成功', icon: 'success' });
        }
      }
    });
  }, [selectedBooth, selectedEnterprise]);

  // 取消分配
  const handleCancelAssignment = useCallback((boothId: string) => {
    const booth = booths.find(b => b.id === boothId);
    if (!booth?.enterprise) return;

    Taro.showModal({
      title: '确认取消分配',
      content: `取消 ${booth.enterprise.name} 的展位分配？`,
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用后端API
          const enterprise = booth.enterprise!;
          setBooths(prev => prev.map(b => 
            b.id === boothId 
              ? { ...b, status: 'empty' as BoothStatus, enterprise: undefined }
              : b
          ));
          setPendingEnterprises(prev => [...prev, {
            id: enterprise.id,
            name: enterprise.name,
            industry: enterprise.industry,
            contactPerson: enterprise.contactPerson,
            contactPhone: enterprise.contactPhone,
            registrationTime: '刚取消',
            priority: 'normal',
          }]);
          Taro.showToast({ title: '已取消分配', icon: 'success' });
        }
      }
    });
  }, [booths]);

  // 自动分配
  const handleAutoAssign = useCallback(() => {
    Taro.showModal({
      title: '自动分配',
      content: `将 ${stats.pending} 家待分配企业自动分配到空闲展位？`,
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用后端API
          let updatedBooths = [...booths];
          const remainingEnterprises: PendingEnterprise[] = [];
          let assignedCount = 0;

          pendingEnterprises.forEach(enterprise => {
            const emptyBoothIndex = updatedBooths.findIndex(b => b.status === 'empty');
            if (emptyBoothIndex !== -1) {
              updatedBooths[emptyBoothIndex] = {
                ...updatedBooths[emptyBoothIndex],
                status: 'assigned',
                enterprise: {
                  id: enterprise.id,
                  name: enterprise.name,
                  industry: enterprise.industry,
                  contactPerson: enterprise.contactPerson,
                  contactPhone: enterprise.contactPhone,
                },
              };
              assignedCount++;
            } else {
              remainingEnterprises.push(enterprise);
            }
          });

          setBooths(updatedBooths);
          setPendingEnterprises(remainingEnterprises);
          Taro.showToast({ title: `已分配 ${assignedCount} 家企业`, icon: 'success' });
        }
      }
    });
  }, [booths, pendingEnterprises, stats.pending]);

  // 导出展位手册
  const handleExport = useCallback(() => {
    Taro.showToast({ title: '正在生成...', icon: 'loading' });
    setTimeout(() => {
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1000);
  }, []);

  // 展位网格渲染
  const renderBoothGrid = () => {
    const areas = Object.keys(boothsByArea).sort();
    
    return areas.map(area => (
      <View key={area} className="mb-6">
        <View className="flex flex-row items-center gap-2 mb-3">
          <View className={`px-3 py-1 rounded-full ${areaConfig[area]?.color || 'bg-gray-50'}`}>
            <Text className="text-sm font-medium">{areaConfig[area]?.label || area}区</Text>
          </View>
          <Text className="text-xs text-gray-500">
            {boothsByArea[area].filter(b => b.status !== 'empty').length}/{boothsByArea[area].length} 已分配
          </Text>
        </View>
        
        <View className="flex flex-row flex-wrap gap-2">
          {boothsByArea[area].map(booth => {
            const statusInfo = statusConfig[booth.status];
            const isSelected = selectedBooth?.id === booth.id;

            return (
              <View
                key={booth.id}
                className={`w-14 h-14 rounded-lg border-2 flex flex-col items-center justify-center ${
                  isSelected ? 'border-blue-500 border-solid' : ''
                } ${statusInfo.color}`}
                onClick={() => handleSelectBooth(booth)}
              >
                {booth.status === 'empty' ? (
                  <Circle size={16} color="#9CA3AF" />
                ) : (
                  <Check size={16} color={booth.status === 'occupied' ? '#16A34A' : '#2563EB'} />
                )}
                <Text className="text-xs mt-1 text-gray-700">{booth.boothNumber}</Text>
              </View>
            );
          })}
        </View>
      </View>
    ));
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#374151" />
          <View>
            <Text className="text-base font-semibold text-gray-900">展位分配</Text>
            <Text className="text-xs text-gray-500">{jobfairName}</Text>
          </View>
        </View>
        <View className="flex flex-row gap-2">
          <View
            className="p-2 rounded-full bg-gray-100"
            onClick={loadData}
          >
            <RefreshCw size={16} color="#6B7280" />
          </View>
          <View
            className="p-2 rounded-full bg-blue-100"
            onClick={handleExport}
          >
            <Download size={16} color="#2563EB" />
          </View>
        </View>
      </View>

      {/* 统计卡片 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-3">
          <View className="flex-1 bg-gray-50 rounded-xl p-3">
            <Text className="text-xs text-gray-500">总展位</Text>
            <Text className="text-xl font-bold text-gray-900">{stats.total}</Text>
          </View>
          <View className="flex-1 bg-green-50 rounded-xl p-3">
            <Text className="text-xs text-gray-500">空闲</Text>
            <Text className="text-xl font-bold text-green-600">{stats.empty}</Text>
          </View>
          <View className="flex-1 bg-blue-50 rounded-xl p-3">
            <Text className="text-xs text-gray-500">已分配</Text>
            <Text className="text-xl font-bold text-blue-600">{stats.assigned + stats.occupied}</Text>
          </View>
          <View className="flex-1 bg-amber-50 rounded-xl p-3">
            <Text className="text-xs text-gray-500">待分配企业</Text>
            <Text className="text-xl font-bold text-amber-600">{stats.pending}</Text>
          </View>
        </View>
      </View>

      {/* 主内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="flex flex-col gap-4 p-4">
          {/* 展位图 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-4">
              <View className="flex flex-row items-center gap-2">
                <Grid2x2 size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">展位布局</Text>
              </View>
              <View className="flex flex-row gap-1">
                <View className="flex flex-row items-center gap-1 px-2 py-1 bg-gray-50 rounded">
                  <View className="w-3 h-3 rounded bg-white border border-gray-200" />
                  <Text className="text-xs text-gray-500">空闲</Text>
                </View>
                <View className="flex flex-row items-center gap-1 px-2 py-1 bg-gray-50 rounded">
                  <View className="w-3 h-3 rounded bg-blue-100 border border-blue-400" />
                  <Text className="text-xs text-gray-500">已分配</Text>
                </View>
                <View className="flex flex-row items-center gap-1 px-2 py-1 bg-gray-50 rounded">
                  <View className="w-3 h-3 rounded bg-green-100 border border-green-400" />
                  <Text className="text-xs text-gray-500">已确认</Text>
                </View>
              </View>
            </View>

            {/* 区域筛选 */}
            <View className="flex flex-row gap-2 mb-4">
              <Badge
                className={`rounded-full ${selectedArea === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                onClick={() => setSelectedArea('all')}
              >
                全部
              </Badge>
              {['A', 'B', 'C', 'D'].map(area => (
                <Badge
                  key={area}
                  className={`rounded-full ${selectedArea === area ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                  onClick={() => setSelectedArea(area)}
                >
                  {area}区
                </Badge>
              ))}
            </View>

            {/* 展位网格 */}
            {loading ? (
              <View className="py-10 flex items-center justify-center">
                <Text className="text-gray-400">加载中...</Text>
              </View>
            ) : (
              renderBoothGrid()
            )}
          </View>

          {/* 待分配企业 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-4">
              <View className="flex flex-row items-center gap-2">
                <Building2 size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">待分配企业</Text>
                <Badge className="bg-amber-50 text-amber-600 rounded-full">{stats.pending}家</Badge>
              </View>
              {stats.pending > 0 && stats.empty > 0 && (
                <Button size="sm" className="bg-blue-500 text-white" onClick={handleAutoAssign}>
                  <Shuffle size={14} color="#FFFFFF" />
                  <Text className="text-white text-xs ml-1">自动分配</Text>
                </Button>
              )}
            </View>

            {pendingEnterprises.length === 0 ? (
              <View className="py-8 flex flex-col items-center justify-center">
                <Check size={32} color="#10B981" />
                <Text className="text-sm text-gray-500 mt-2">所有企业已分配完成</Text>
              </View>
            ) : (
              <View className="flex flex-col gap-2">
                {pendingEnterprises.map(enterprise => {
                  const isSelected = selectedEnterprise?.id === enterprise.id;
                  return (
                    <View
                      key={enterprise.id}
                      className={`p-3 rounded-xl border-2 ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-gray-50'
                      }`}
                      onClick={() => handleSelectEnterprise(enterprise)}
                    >
                      <View className="flex flex-row items-center justify-between">
                        <View className="flex-1">
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-sm font-medium text-gray-900">{enterprise.name}</Text>
                            {enterprise.priority === 'high' && (
                              <Badge className="bg-red-50 text-red-600 rounded-full text-xs">优先</Badge>
                            )}
                          </View>
                          <Text className="text-xs text-gray-500 mt-1">
                            {enterprise.industry} · {enterprise.contactPerson} · {enterprise.registrationTime}
                          </Text>
                        </View>
                        {isSelected && (
                          <Check size={18} color="#2563EB" />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      {selectedBooth && selectedEnterprise && (
        <View className="bg-white px-4 py-3 border-t border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
          <View>
            <Text className="text-sm text-gray-500">分配方案</Text>
            <Text className="text-base font-semibold text-gray-900">
              {selectedEnterprise.name} → {selectedBooth.boothNumber}
            </Text>
          </View>
          <Button className="bg-blue-500 text-white px-6" onClick={handleAssignBooth}>
            确认分配
          </Button>
        </View>
      )}
    </View>
  );
});

BoothAssignPage.displayName = 'BoothAssignPage';

export default BoothAssignPage;
