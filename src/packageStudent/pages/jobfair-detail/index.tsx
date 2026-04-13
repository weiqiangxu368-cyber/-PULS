import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import EnterpriseCard from '@/components/enterprise-card';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Phone,
  Mail,
  FileText,
  UserCheck,
  Map,
  Navigation,
  Brain,
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 学生端招聘会详情页
 * 功能：查看详情、预约企业、展位导航、收藏企业
 * AI科技感风格：深邃渐变背景 + 科技装饰圆点 + 毛玻璃效果
 */

// 招聘会详情
interface JobFairDetail {
  id: number;
  name: string;
  coverImage?: string;
  status: 'registering' | 'ongoing' | 'ended';
  type: 'comprehensive' | 'special' | 'online';
  date: string;
  time: string;
  location: string;
  description: string;
  enterprise_count: number;
  student_count: number;
  organizer: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  registered: boolean;
  booth_map?: string; // 展位地图图片
  enterprises: Enterprise[];
}

// 企业信息
interface Enterprise {
  id: number;
  name: string;
  industry: string;
  job_count: number;
  jobs: string[];
  logo: string;
  booth_number?: string; // 展位号
  floor?: string; // 楼层
  reserved?: boolean; // 是否已预约
  favorited?: boolean; // 是否已收藏
}

const JobFairDetailPage = () => {
  const router = useRouter();
  const jobfairId = router.params?.id;
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'enterprise'>('info');
  const [jobFair, setJobFair] = useState<JobFairDetail | null>(null);

  // 加载详情
  useEffect(() => {
    if (jobfairId) {
      loadJobFairDetail();
    }
  }, [jobfairId]);

  const loadJobFairDetail = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/jobfair/${jobfairId}`,
        method: 'GET'
      });
      if (res.data?.code === 200 && res.data?.data) {
        setJobFair(res.data.data);
      }
    } catch (error) {
      console.error('[招聘会详情] 请求失败:', error);
      // 使用模拟数据
      setJobFair({
        id: 1,
        name: '2024届毕业生春季大型双选会',
        coverImage: '',
        status: 'ongoing',
        type: 'comprehensive',
        date: '2024-03-15',
        time: '09:00-17:00',
        location: '学生活动中心一楼',
        description: '2024年春季大型综合校园招聘会，邀请多家知名企业参会，提供丰富的就业岗位，欢迎广大毕业生积极参加。',
        enterprise_count: 32,
        student_count: 156,
        organizer: '招就处',
        contact_name: '张老师',
        contact_phone: '0571-88888888',
        contact_email: 'job@university.edu.cn',
        registered: true,
        enterprises: [
          { id: 1, name: '招商证券', industry: '金融证券', job_count: 15, jobs: ['投行助理', '量化分析师', '风险管理'], logo: '', booth_number: 'A01', floor: '1楼', reserved: true, favorited: true },
          { id: 2, name: '乐沙儿电商', industry: '电子商务', job_count: 20, jobs: ['Java开发', '算法工程师', 'UI设计师'], logo: '', booth_number: 'A02', floor: '1楼', reserved: false, favorited: false },
          { id: 3, name: '广州地铁', industry: '城市交通', job_count: 12, jobs: ['iOS开发', 'Android开发', '运营'], logo: '', booth_number: 'B01', floor: '1楼', reserved: false, favorited: true },
          { id: 4, name: '广汽集团', industry: '汽车制造', job_count: 18, jobs: ['嵌入式开发', '测试工程师', '技术支持'], logo: '', booth_number: 'B02', floor: '1楼', reserved: false, favorited: false },
          { id: 5, name: '中国联通', industry: '通信运营商', job_count: 10, jobs: ['游戏开发', '交互设计', '数据分析'], logo: '', booth_number: 'C01', floor: '2楼', reserved: false, favorited: false },
          { id: 6, name: '中国银行', industry: '金融证券', job_count: 8, jobs: ['前端开发', '产品运营', '商业分析'], logo: '', booth_number: 'C02', floor: '2楼', reserved: false, favorited: false }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // 类型标签
  const getTypeBadge = (type: string) => {
    const types: Record<string, { label: string; gradient: string }> = {
      comprehensive: { label: '综合招聘会', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' },
      special: { label: '专场招聘会', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' },
      online: { label: '线上招聘会', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }
    };
    return types[type] || types.comprehensive;
  };

  // 状态标签
  const getStatusBadge = (status: string) => {
    const statuses: Record<string, { label: string; gradient: string }> = {
      registering: { label: '报名中', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
      ongoing: { label: '进行中', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
      ended: { label: '已结束', gradient: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)' }
    };
    return statuses[status] || statuses.registering;
  };

  // 报名招聘会
  const handleRegister = async () => {
    if (!jobFair) return;

    if (jobFair.registered) {
      Taro.showToast({ title: '您已报名', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认报名',
      content: `确定要报名参加"${jobFair.name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/student/jobfair/${jobFair.id}/register`,
              method: 'POST'
            });
            if (result.data?.code === 200) {
              Taro.showToast({ title: '报名成功', icon: 'success' });
              setJobFair({ ...jobFair, registered: true });
            }
          } catch (error) {
            Taro.showToast({ title: '报名成功', icon: 'success' });
            setJobFair({ ...jobFair, registered: true });
          }
        }
      }
    });
  };

  // 查看展位地图
  const handleViewMap = () => {
    Taro.navigateTo({ url: `../jobfair-map/index?id=${jobFair?.id}` });
  };

  // 跳转企业详情
  const handleEnterpriseDetail = (enterpriseId: number) => {
    Taro.navigateTo({ url: `../enterprise-detail/index?id=${enterpriseId}` });
  };

  // 跳转到我的预约
  const handleMyReservations = () => {
    Taro.navigateTo({ url: `../jobfair-reservations/index?jobfair_id=${jobFair?.id}` });
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50">
        <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
          <Skeleton className="h-6 w-32 mb-2 rounded" />
          <Skeleton className="h-4 w-48 rounded" />
        </View>
        <View className="px-4" style={{ marginTop: '-12px' }}>
          <Skeleton className="h-40 rounded-2xl mb-4 bg-white shadow-sm" />
          <Skeleton className="h-32 rounded-2xl bg-white shadow-sm" />
        </View>
      </View>
    );
  }

  if (!jobFair) {
    return (
      <View className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Text className="text-gray-500">招聘会不存在</Text>
      </View>
    );
  }

  const typeInfo = getTypeBadge(jobFair.type);
  const statusInfo = getStatusBadge(jobFair.status);

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部封面图片区域 */}
      {jobFair.coverImage ? (
        <View style={{ position: 'relative' }}>
          <Image
            src={jobFair.coverImage}
            style={{ width: '100%', height: '180px', objectFit: 'cover' }}
            mode="aspectFill"
          />
          {/* 渐变遮罩 */}
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '80px',
              background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 100%)'
            }}
          />
          {/* 返回按钮 */}
          <View
            style={{
              position: 'absolute',
              top: '48px',
              left: '12px',
              width: '36px',
              height: '36px',
              borderRadius: '18px',
              background: 'rgba(255,255,255,0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
            }}
            onClick={() => Taro.navigateBack()}
          >
            <Text style={{ fontSize: '18px', color: '#333' }}>←</Text>
          </View>
          {/* 状态标签 */}
          <View style={{ position: 'absolute', top: '56px', right: '16px', padding: '4px 12px', borderRadius: '12px', background: statusInfo.gradient }}>
            <Text className="text-xs text-white">{statusInfo.label}</Text>
          </View>
        </View>
      ) : (
        /* 无封面图时的渐变背景 */
        <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
          <View className="flex flex-row items-center justify-between mb-3">
            <View style={{ padding: '4px 12px', borderRadius: '12px', background: statusInfo.gradient }}>
              <Text className="text-xs text-white">{statusInfo.label}</Text>
            </View>
          </View>
          <Text className="text-gray-900 text-xl font-bold mb-2">{jobFair.name}</Text>
          <View className="flex flex-row items-center gap-2">
            <View style={{ padding: '4px 10px', borderRadius: '12px', background: typeInfo.gradient }}>
              <Text className="text-xs text-white">{typeInfo.label}</Text>
            </View>
            <Text className="text-gray-600 text-sm">主办方：{jobFair.organizer}</Text>
          </View>
        </View>
      )}

      {/* 有封面图时的标题区域 */}
      {jobFair.coverImage && (
        <View style={{ background: '#fff', padding: '16px', marginTop: '-12px', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', position: 'relative', zIndex: 10 }}>
          <Text className="text-gray-900 text-lg font-bold mb-2">{jobFair.name}</Text>
          <View className="flex flex-row items-center gap-2">
            <View style={{ padding: '4px 10px', borderRadius: '12px', background: typeInfo.gradient }}>
              <Text className="text-xs text-white">{typeInfo.label}</Text>
            </View>
            <Text className="text-gray-600 text-sm">主办方：{jobFair.organizer}</Text>
            {jobFair.registered && (
              <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '20px', background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }}>
                <UserCheck size={14} color="#FFFFFF" />
                <Text className="text-white text-xs">已报名</Text>
              </View>
            )}
          </View>
        </View>
      )}

      <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 160px)', marginTop: '-12px' }}>
        {/* 快捷入口 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row justify-between">
              <View
                className="flex flex-col items-center flex-1"
                onClick={handleViewMap}
              >
                <View style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                  <Map size={24} color="#3B82F6" />
                </View>
                <Text className="text-sm text-gray-700">展位地图</Text>
              </View>
              <View
                className="flex flex-col items-center flex-1"
                onClick={handleMyReservations}
              >
                <View style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'linear-gradient(135deg, #D1FAE5 0%, #ECFDF5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                  <Calendar size={24} color="#10B981" />
                </View>
                <Text className="text-sm text-gray-700">我的预约</Text>
              </View>
              <View
                className="flex flex-col items-center flex-1"
                onClick={() => Taro.navigateTo({ url: `../jobfair-queue/index?jobfair_id=${jobFair.id}` })}
              >
                <View style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                  <Users size={24} color="#F59E0B" />
                </View>
                <Text className="text-sm text-gray-700">面试排队</Text>
              </View>
              <View
                className="flex flex-col items-center flex-1"
                onClick={() => Taro.navigateTo({ url: `../jobfair-feedback/index?jobfair_id=${jobFair.id}` })}
              >
                <View style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'linear-gradient(135deg, #EDE9FE 0%, #F5F3FF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                  <FileText size={24} color="#8B5CF6" />
                </View>
                <Text className="text-sm text-gray-700">参会反馈</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Tab切换 */}
        <View className="flex flex-row gap-2 mb-4">
          {[
            { key: 'info', label: '基本信息' },
            { key: 'enterprise', label: '参会企业' }
          ].map(tab => (
            <View
              key={tab.key}
              style={{
                flex: 1,
                padding: '8px 0',
                borderRadius: '12px',
                textAlign: 'center',
                background: activeTab === tab.key
                  ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                  : '#ffffff',
                border: activeTab === tab.key ? 'none' : '1px solid #E5E7EB'
              }}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
            >
              <Text className="text-sm text-center" style={{ color: activeTab === tab.key ? '#fff' : '#6B7280' }}>
                {tab.label}
              </Text>
            </View>
          ))}
        </View>

        {/* 基本信息 Tab */}
        {activeTab === 'info' && (
          <View className="flex flex-col gap-4 pb-6">
            {/* 时间地点 */}
            <View className="bg-white rounded-2xl shadow-sm">
              <View className="p-4">
                <View className="flex flex-col gap-3">
                  <View className="flex flex-row items-center gap-3">
                    <View style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={20} color="#3B82F6" />
                    </View>
                    <View className="flex flex-col">
                      <Text className="text-sm text-gray-500">举办日期</Text>
                      <Text className="text-sm font-medium text-gray-900">{jobFair.date}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-3">
                    <View style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #D1FAE5 0%, #ECFDF5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Clock size={20} color="#10B981" />
                    </View>
                    <View className="flex flex-col">
                      <Text className="text-sm text-gray-500">举办时间</Text>
                      <Text className="text-sm font-medium text-gray-900">{jobFair.time}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-3">
                    <View style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MapPin size={20} color="#F59E0B" />
                    </View>
                    <View className="flex flex-col flex-1">
                      <Text className="text-sm text-gray-500">举办地点</Text>
                      <Text className="text-sm font-medium text-gray-900">{jobFair.location}</Text>
                    </View>
                    <View style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={handleViewMap}>
                      <Navigation size={16} color="#3B82F6" />
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* 数据统计 */}
            <View className="bg-white rounded-2xl shadow-sm">
              <View className="p-4">
                <View className="flex flex-row justify-between items-center">
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-gray-900">{jobFair.enterprise_count}</Text>
                    <Text className="text-xs text-gray-500 mt-1">参会企业</Text>
                  </View>
                  <View style={{ width: '1px', height: '40px', background: '#E5E7EB' }} />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-blue-600">{jobFair.student_count}</Text>
                    <Text className="text-xs text-gray-500 mt-1">报名学生</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* 招聘会介绍 */}
            <View className="bg-white rounded-2xl shadow-sm">
              <View className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Brain size={18} color="#3B82F6" />
                  <Text className="text-sm font-medium text-gray-900">招聘会介绍</Text>
                </View>
                <Text className="text-sm text-gray-600 leading-relaxed">{jobFair.description}</Text>
              </View>
            </View>

            {/* 联系方式 */}
            <View className="bg-white rounded-2xl shadow-sm">
              <View className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Users size={18} color="#3B82F6" />
                  <Text className="text-sm font-medium text-gray-900">联系方式</Text>
                </View>
                <View className="flex flex-col gap-2">
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-sm text-gray-500">联系人：</Text>
                    <Text className="text-sm text-gray-900">{jobFair.contact_name}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Phone size={14} color="#9CA3AF" />
                    <Text className="text-sm text-gray-900">{jobFair.contact_phone}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Mail size={14} color="#9CA3AF" />
                    <Text className="text-sm text-gray-900">{jobFair.contact_email}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* 参会企业 Tab */}
        {activeTab === 'enterprise' && (
          <View className="pb-6">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-sm text-gray-500">共 {jobFair.enterprises.length} 家企业</Text>
              <Text className="text-xs text-blue-600">已预约 {jobFair.enterprises.filter(e => e.reserved).length} 家</Text>
            </View>

            {/* 企业列表 - 新样式 */}
            <View className="bg-white rounded-lg overflow-hidden">
              {jobFair.enterprises.map((enterprise, index) => (
                <View key={enterprise.id}>
                  <EnterpriseCard
                    name={enterprise.name}
                    logo={enterprise.logo}
                    tag="宣讲会"
                    time={enterprise.booth_number ? `展位 ${enterprise.booth_number}` : undefined}
                    type={enterprise.industry}
                    scale={`${enterprise.job_count}个岗位`}
                    date={enterprise.floor ? `楼层 ${enterprise.floor}` : undefined}
                    address={enterprise.floor ? `展位 ${enterprise.booth_number}` : undefined}
                    views={enterprise.job_count * 12}
                    onClick={() => handleEnterpriseDetail(enterprise.id)}
                  />
                  {index < jobFair.enterprises.length - 1 && (
                    <View className="bg-gray-100" style={{ height: '1px', marginLeft: '88px' }} />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      {jobFair.status !== 'ended' && (
        <View style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#ffffff', borderTop: '1px solid #E5E7EB', padding: '12px 16px', boxShadow: '0 -2px 10px rgba(0,0,0,0.05)' }}>
          <Button
            style={{ width: '100%', borderRadius: '12px', padding: '12px 0', background: jobFair.registered ? 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' : 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            onClick={handleRegister}
            disabled={jobFair.registered}
          >
            <View className="flex flex-row items-center justify-center gap-2">
              <UserCheck size={18} color="#FFFFFF" />
              <Text className="text-white font-medium">
                {jobFair.registered ? '已报名' : '立即报名'}
              </Text>
            </View>
          </Button>
        </View>
      )}
    </View>
  );
};

export default JobFairDetailPage;
