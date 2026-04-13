import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Clock,
  Check,
  CircleAlert,
  ChevronRight,
  Plus,
  Building,
  Calendar,
  FileCheck
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 就业协议与三方签约 - 协议列表页
 * 功能：展示学生的三方协议列表，支持查看详情、发起签约
 * 清爽浅蓝色风格
 */

// 协议数据类型（匹配后端返回）
interface Agreement {
  id: number;
  agreementNo?: string;
  companyId: number;
  company?: {
    id: number;
    name: string;
    logo?: string;
    industry?: string;
  };
  position: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType?: string;
  workPlace?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  studentSignedAt?: string;
  companySignedAt?: string;
}

// 状态映射 - 深色主题适配
const statusMap: Record<string, { label: string; gradient: string; icon: typeof Clock }> = {
  draft: { label: '待签署', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)', icon: Clock },
  pending_student: { label: '待学生签署', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)', icon: Clock },
  pending_company: { label: '待企业确认', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', icon: Clock },
  signed: { label: '签约完成', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)', icon: Check },
  cancelled: { label: '已取消', gradient: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)', icon: CircleAlert },
  rejected: { label: '已拒绝', gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)', icon: CircleAlert },
};

const AgreementListPage = () => {
  const [loading, setLoading] = useState(true);
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'processing' | 'completed'>('all');

  // 获取协议列表
  const fetchAgreements = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/agreements',
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        setAgreements(res.data.data.list || []);
      } else {
        // 使用模拟数据
        setAgreements(getMockAgreements());
      }
    } catch (error) {
      console.error('获取协议列表失败:', error);
      setAgreements(getMockAgreements());
    } finally {
      setLoading(false);
    }
  };

  // 模拟数据
  const getMockAgreements = (): Agreement[] => [
    {
      id: 1,
      companyId: 1,
      company: { id: 1, name: '腾讯科技有限公司' },
      position: '前端开发工程师',
      salaryMin: 15000,
      salaryMax: 25000,
      salaryType: 'monthly',
      workPlace: '深圳市南山区',
      status: 'signed',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-20',
      studentSignedAt: '2024-01-16',
      companySignedAt: '2024-01-18'
    },
    {
      id: 2,
      companyId: 2,
      company: { id: 2, name: '阿里巴巴集团' },
      position: '产品经理',
      salaryMin: 18000,
      salaryMax: 30000,
      salaryType: 'monthly',
      workPlace: '杭州市西湖区',
      status: 'pending_company',
      createdAt: '2024-01-10',
      updatedAt: '2024-01-18',
      studentSignedAt: '2024-01-11'
    },
    {
      id: 3,
      companyId: 3,
      company: { id: 3, name: '字节跳动' },
      position: '算法工程师',
      salaryMin: 20000,
      salaryMax: 35000,
      salaryType: 'monthly',
      workPlace: '北京市海淀区',
      status: 'pending_company',
      createdAt: '2024-01-08',
      updatedAt: '2024-01-09',
      studentSignedAt: '2024-01-09'
    },
    {
      id: 4,
      companyId: 4,
      company: { id: 4, name: '美团点评' },
      position: 'Java开发工程师',
      salaryMin: 15000,
      salaryMax: 22000,
      salaryType: 'monthly',
      workPlace: '北京市朝阳区',
      status: 'draft',
      createdAt: '2024-01-05',
      updatedAt: '2024-01-05'
    }
  ];

  useEffect(() => {
    fetchAgreements();
  }, []);

  // 筛选协议
  const filteredAgreements = agreements.filter(item => {
    if (activeTab === 'all') return true;
    if (activeTab === 'processing') {
      return ['draft', 'pending_student', 'pending_company'].includes(item.status);
    }
    if (activeTab === 'completed') {
      return ['signed', 'cancelled', 'rejected'].includes(item.status);
    }
    return true;
  });

  // 查看协议详情
  const handleViewDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/agreement-detail/index?id=${id}` });
  };

  // 发起新签约
  const handleCreateAgreement = () => {
    Taro.showToast({ title: '请先获得企业offer', icon: 'none' });
  };

  // 渲染协议卡片
  const renderAgreementCard = (item: Agreement) => {
    const statusInfo = statusMap[item.status];

    return (
      <View 
        key={item.id}
        style={{
          marginBottom: '12px',
          borderRadius: '16px',
          background: '#FFFFFF',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          overflow: 'hidden'
        }}
        onClick={() => handleViewDetail(item.id)}
      >
        <View className="p-4">
          {/* 头部：公司 + 状态 */}
          <View className="flex flex-row items-start justify-between mb-3">
            <View className="flex flex-row items-center gap-3 flex-1">
              <View 
                style={{ 
                  width: '44px', 
                  height: '44px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}
              >
                <Building size={22} color="#3B82F6" />
              </View>
              <View className="flex flex-col flex-1">
                <Text className="block text-base font-semibold text-gray-800 truncate">{item.company?.name || '未知企业'}</Text>
                <Text className="block text-sm text-gray-500">{item.position}</Text>
              </View>
            </View>
            <View style={{ padding: '4px 10px', borderRadius: '12px', background: statusInfo.gradient }}>
              <Text className="text-xs text-white font-medium">{statusInfo.label}</Text>
            </View>
          </View>

          {/* 基本信息 */}
          <View className="flex flex-row items-center gap-4 mb-3">
            <View className="flex flex-row items-center gap-1">
              <Text className="text-sm text-gray-500">薪资:</Text>
              <Text className="text-sm font-semibold text-blue-600">
                {item.salaryMin && item.salaryMax 
                  ? `${Math.floor(item.salaryMin / 1000)}-${Math.floor(item.salaryMax / 1000)}K`
                  : '面议'}
              </Text>
            </View>
            <View className="flex flex-row items-center gap-1">
              <Text className="text-sm text-gray-500">地点:</Text>
              <Text className="text-sm text-gray-700">{item.workPlace || '未填写'}</Text>
            </View>
          </View>

          {/* 签署进度 */}
          <View 
            style={{ 
              borderRadius: '12px', 
              padding: '12px', 
              marginBottom: '8px', 
              background: '#F9FAFB',
              border: '1px solid #F3F4F6'
            }}
          >
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-col items-center">
                <View
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: item.studentSignedAt ? 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' : '#E5E7EB'
                  }}
                >
                  <Check size={14} color={item.studentSignedAt ? "#FFFFFF" : "#9CA3AF"} />
                </View>
                <Text className="text-xs text-gray-500 mt-1">学生</Text>
              </View>
              <View style={{ flex: 1, height: '2px', margin: '0 4px', borderRadius: '1px', background: item.studentSignedAt ? 'linear-gradient(90deg, #10B981 0%, #3B82F6 100%)' : '#E5E7EB' }} />
              <View className="flex flex-col items-center">
                <View
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: item.companySignedAt ? 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' : '#E5E7EB'
                  }}
                >
                  <Check size={14} color={item.companySignedAt ? "#FFFFFF" : "#9CA3AF"} />
                </View>
                <Text className="text-xs text-gray-500 mt-1">企业</Text>
              </View>
              <View style={{ flex: 1, height: '2px', margin: '0 4px', borderRadius: '1px', background: item.companySignedAt ? 'linear-gradient(90deg, #3B82F6 0%, #10B981 100%)' : '#E5E7EB' }} />
              <View className="flex flex-col items-center">
                <View
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: item.status === 'signed' ? 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' : '#E5E7EB'
                  }}
                >
                  <Check size={14} color={item.status === 'signed' ? "#FFFFFF" : "#9CA3AF"} />
                </View>
                <Text className="text-xs text-gray-500 mt-1">完成</Text>
              </View>
            </View>
          </View>

          {/* 底部：时间 + 操作 */}
          <View className="flex flex-row items-center justify-between">
            <View className="flex flex-row items-center gap-1">
              <Calendar size={14} color="#9CA3AF" />
              <Text className="text-xs text-gray-500">创建于 {item.createdAt}</Text>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题栏 - 浅蓝色渐变 */}
      <View 
        style={{ 
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)',
          paddingTop: '48px',
          paddingBottom: '16px',
          paddingLeft: '16px',
          paddingRight: '16px',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        <View className="flex flex-row items-center gap-3">
          <View 
            style={{ 
              padding: '10px', 
              borderRadius: '14px', 
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <FileCheck size={22} color="#FFFFFF" />
          </View>
          <View className="flex flex-col">
            <Text className="text-xl font-bold text-gray-800">就业协议</Text>
            <Text className="text-sm text-gray-600">三方签约管理与进度追踪</Text>
          </View>
        </View>
      </View>

      {/* Tab 切换 */}
      <View style={{ background: '#FFFFFF', padding: '12px 16px', borderBottom: '1px solid #F3F4F6' }}>
        <View className="flex flex-row gap-2">
          {[
            { key: 'all', label: '全部' },
            { key: 'processing', label: '进行中' },
            { key: 'completed', label: '已完成' }
          ].map(tab => (
            <View
              key={tab.key}
              style={{
                padding: '8px 16px',
                borderRadius: '12px',
                background: activeTab === tab.key 
                  ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                  : '#F3F4F6',
                boxShadow: activeTab === tab.key ? '0 2px 8px rgba(59,130,246,0.3)' : 'none'
              }}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
            >
              <Text className="text-sm font-medium" style={{ color: activeTab === tab.key ? '#fff' : '#6B7280' }}>
                {tab.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* 协议列表 */}
      <ScrollView scrollY className="px-4 py-3" style={{ height: 'calc(100vh - 200px)', paddingBottom: '80px' }}>
        {loading ? (
          // 加载骨架屏
          <>
            {[1, 2, 3].map(i => (
              <View 
                key={i} 
                style={{ 
                  marginBottom: '12px', 
                  borderRadius: '16px', 
                  background: '#FFFFFF',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)' 
                }}
              >
                <View className="p-4">
                  <Skeleton className="h-20 w-full rounded-lg" />
                </View>
              </View>
            ))}
          </>
        ) : filteredAgreements.length === 0 ? (
          // 空状态
          <View className="flex flex-col items-center justify-center py-20">
            <View 
              style={{ 
                padding: '20px', 
                borderRadius: '50%', 
                background: 'rgba(59,130,246,0.1)', 
                marginBottom: '16px' 
              }}
            >
              <FileCheck size={48} color="#3B82F6" />
            </View>
            <Text className="block text-base text-gray-700 mb-2">暂无协议</Text>
            <Text className="block text-sm text-gray-500">获得企业offer后可发起三方签约</Text>
          </View>
        ) : (
          // 协议列表
          <>
            {filteredAgreements.map(item => renderAgreementCard(item))}
          </>
        )}
      </ScrollView>

      {/* 底部发起签约按钮 */}
      <View 
        style={{ 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          padding: '12px 16px', 
          background: '#FFFFFF',
          borderTop: '1px solid #F3F4F6',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
        }}
      >
        <Button
          style={{ 
            width: '100%', 
            borderRadius: '12px', 
            padding: '14px 0', 
            background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
            boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
          }}
          onClick={handleCreateAgreement}
        >
          <View className="flex flex-row items-center justify-center gap-2">
            <Plus size={20} color="#FFFFFF" />
            <Text className="text-base font-medium text-white">发起新签约</Text>
          </View>
        </Button>
      </View>
    </View>
  );
};

export default AgreementListPage;
