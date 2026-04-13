import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Building2,
  Phone,
  Mail,
  Share2,
  Star,
  ChevronRight
} from 'lucide-react-taro';

/**
 * 企业端招聘会详情页面
 * 查看招聘会详细信息和管理报名
 */

// 招聘会详情
interface JobFairDetail {
  id: number;
  title: string;
  cover: string;
  startTime: string;
  endTime: string;
  location: string;
  address: string;
  type: 'online' | 'offline' | 'hybrid';
  status: 'upcoming' | 'ongoing' | 'ended';
  organizer: string;
  organizerContact: string;
  organizerEmail: string;
  description: string;
  participantCount: number;
  boothCount: number;
  maxBooths: number;
  registered: boolean;
  registrationDeadline: string;
  tags: string[];
  schedule: { time: string; content: string }[];
  partners: { name: string; logo: string }[];
  requirements: string[];
  boothInfo?: {
    number: string;
    area: string;
    facilities: string[];
  };
}

// 模拟招聘会详情
const mockJobFairDetail: JobFairDetail = {
  id: 1,
  title: '2024年春季校园招聘会',
  cover: '',
  startTime: '2024-03-15 09:00',
  endTime: '2024-03-15 17:00',
  location: '北京大学体育馆',
  address: '北京市海淀区颐和园路5号北京大学体育馆',
  type: 'offline',
  status: 'upcoming',
  organizer: '北京大学就业指导中心',
  organizerContact: '010-62751234',
  organizerEmail: 'job@pku.edu.cn',
  description: '2024年春季校园招聘会是北京大学年度大型招聘活动，汇聚了国内外知名企业，为毕业生提供丰富的就业机会。本次招聘会涵盖互联网、金融、制造、教育、医疗等多个行业领域，预计参会企业超过100家，提供岗位超过2000个。',
  participantCount: 156,
  boothCount: 45,
  maxBooths: 60,
  registered: true,
  registrationDeadline: '2024-03-10',
  tags: ['综合类', '大型', '重点院校'],
  schedule: [
    { time: '08:30-09:00', content: '企业签到入场' },
    { time: '09:00-09:15', content: '开幕式' },
    { time: '09:15-12:00', content: '上午招聘洽谈' },
    { time: '12:00-13:30', content: '午休（提供工作餐）' },
    { time: '13:30-17:00', content: '下午招聘洽谈' },
    { time: '17:00-17:30', content: '企业离场' }
  ],
  partners: [
    { name: '腾讯', logo: '' },
    { name: '阿里巴巴', logo: '' },
    { name: '字节跳动', logo: '' },
    { name: '百度', logo: '' }
  ],
  requirements: [
    '企业需提供营业执照复印件',
    '需提供招聘岗位详情及薪资范围',
    '每个展位限2-3名招聘人员',
    '需自备招聘宣传物料',
    '建议携带笔记本电脑和平板设备'
  ],
  boothInfo: {
    number: 'A-15',
    area: '互联网科技区',
    facilities: ['展台', '椅子2把', '电源插座', '无线网络']
  }
};

const JobFairDetailPage = memo(() => {
  const [jobFair, setJobFair] = useState<JobFairDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setJobFair(mockJobFairDetail);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 分享
  const handleShare = useCallback(() => {
    Taro.showShareMenu({
      withShareTicket: true
    });
  }, []);

  // 收藏
  const handleFavorite = useCallback(() => {
    Taro.showToast({ title: '已收藏', icon: 'success' });
  }, []);

  // 报名
  const handleRegister = useCallback(() => {
    Taro.showModal({
      title: '确认报名',
      content: '确认报名参加该招聘会吗？',
      success: (res) => {
        if (res.confirm) {
          setJobFair(prev => prev ? { ...prev, registered: true, boothCount: prev.boothCount + 1 } : null);
          Taro.showToast({ title: '报名成功', icon: 'success' });
        }
      }
    });
  }, []);

  // 取消报名
  const handleCancelRegister = useCallback(() => {
    Taro.showModal({
      title: '取消报名',
      content: '确认取消报名该招聘会吗？',
      success: (res) => {
        if (res.confirm) {
          setJobFair(prev => prev ? { ...prev, registered: false, boothCount: prev.boothCount - 1 } : null);
          Taro.showToast({ title: '已取消报名', icon: 'success' });
        }
      }
    });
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

  // 导航
  const handleNavigate = useCallback((address: string) => {
    Taro.showModal({
      title: '地址',
      content: address,
      confirmText: '导航',
      success: (res) => {
        if (res.confirm) {
          Taro.openLocation({
            latitude: 39.9929,
            longitude: 116.3078,
            name: jobFair?.location || '',
            address: address
          });
        }
      }
    });
  }, [jobFair]);

  // 查看参会企业
  const handleViewCompanies = useCallback(() => {
    Taro.showModal({
      title: '参会企业',
      content: `本次招聘会共有 ${jobFair?.participantCount || 0} 家企业参加\n\n请到现场查看完整企业名单`,
      showCancel: false
    });
  }, [jobFair]);

  // 管理展位
  const handleManageBooth = useCallback(() => {
    Taro.showToast({ title: '请联系主办方调整展位', icon: 'none' });
  }, []);

  // 获取状态显示
  const getStatusDisplay = useCallback((status: JobFairDetail['status']) => {
    const config = {
      upcoming: { label: '即将开始', className: 'bg-blue-50 text-blue-600' },
      ongoing: { label: '进行中', className: 'bg-green-50 text-green-600' },
      ended: { label: '已结束', className: 'bg-gray-50 text-gray-600' }
    };
    return config[status];
  }, []);

  // 获取类型显示
  const getTypeDisplay = useCallback((type: JobFairDetail['type']) => {
    const config = {
      online: { label: '线上招聘', className: 'bg-purple-50 text-purple-600' },
      offline: { label: '线下招聘', className: 'bg-orange-50 text-orange-600' },
      hybrid: { label: '混合模式', className: 'bg-cyan-50 text-cyan-600' }
    };
    return config[type];
  }, []);

  if (loading || !jobFair) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">招聘会详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  const statusDisplay = getStatusDisplay(jobFair.status);
  const typeDisplay = getTypeDisplay(jobFair.type);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">招聘会详情</Text>
          </View>
          <View className="flex flex-row items-center gap-2">
            <View 
              className="p-2 rounded-full bg-white bg-opacity-20"
              onClick={handleFavorite}
            >
              <Star size={18} color="#FFFFFF" />
            </View>
            <View 
              className="p-2 rounded-full bg-white bg-opacity-20"
              onClick={handleShare}
            >
              <Share2 size={18} color="#FFFFFF" />
            </View>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-20">
          {/* 头部信息 */}
          <View className="bg-gradient-to-br from-blue-500 to-blue-600 p-6">
            <View className="flex flex-row items-center justify-between mb-3">
              <Badge className={statusDisplay.className}>{statusDisplay.label}</Badge>
              <Badge className={typeDisplay.className}>{typeDisplay.label}</Badge>
            </View>
            <Text className="text-white text-xl font-bold mb-3">{jobFair.title}</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {jobFair.tags.map(tag => (
                <Badge key={tag} className="bg-white bg-opacity-20 text-white rounded-full">
                  {tag}
                </Badge>
              ))}
            </View>
          </View>

          {/* 时间地点 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <View className="flex flex-row items-start gap-3 mb-3">
              <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Clock size={20} color="#2563EB" />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-gray-500 mb-1">时间</Text>
                <Text className="text-base text-gray-900">{jobFair.startTime} ~ {jobFair.endTime}</Text>
              </View>
            </View>
            <View className="flex flex-row items-start gap-3">
              <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                <MapPin size={20} color="#2563EB" />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-gray-500 mb-1">地点</Text>
                <Text className="text-base text-gray-900 mb-1">{jobFair.location}</Text>
                <Text className="text-sm text-gray-500">{jobFair.address}</Text>
              </View>
              <View 
                className="px-3 py-1 bg-blue-50 rounded-full"
                onClick={() => handleNavigate(jobFair.address)}
              >
                <Text className="text-sm text-blue-600">导航</Text>
              </View>
            </View>
          </View>

          {/* 统计信息 */}
          <View className="bg-white px-4 py-4 border-b border-gray-100">
            <View className="flex flex-row gap-2">
              <Card className="flex-1 shadow-sm rounded-xl">
                <CardContent className="p-3 flex flex-col items-center">
                  <Text className="text-2xl font-bold text-gray-900">{jobFair.participantCount}</Text>
                  <Text className="text-xs text-gray-500">参会企业</Text>
                </CardContent>
              </Card>
              <Card className="flex-1 shadow-sm rounded-xl">
                <CardContent className="p-3 flex flex-col items-center">
                  <Text className="text-2xl font-bold text-blue-500">{jobFair.boothCount}/{jobFair.maxBooths}</Text>
                  <Text className="text-xs text-gray-500">展位数</Text>
                </CardContent>
              </Card>
              <Card className="flex-1 shadow-sm rounded-xl">
                <CardContent className="p-3 flex flex-col items-center">
                  <Text className="text-2xl font-bold text-green-500">{jobFair.registrationDeadline}</Text>
                  <Text className="text-xs text-gray-500">报名截止</Text>
                </CardContent>
              </Card>
            </View>
          </View>

          {/* 我的信息（已报名时显示） */}
          {jobFair.registered && jobFair.boothInfo && (
            <View className="bg-white p-4 border-b border-gray-100">
              <View className="flex flex-row items-center justify-between mb-3">
                <Text className="text-base font-semibold text-gray-900">我的展位信息</Text>
                <View 
                  className="flex flex-row items-center gap-1"
                  onClick={handleManageBooth}
                >
                  <Text className="text-sm text-blue-600">管理展位</Text>
                  <ChevronRight size={14} color="#2563EB" />
                </View>
              </View>
              <Card className="shadow-sm rounded-xl bg-blue-50">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-gray-600">展位编号</Text>
                    <Text className="text-base font-semibold text-gray-900">{jobFair.boothInfo.number}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-gray-600">展区</Text>
                    <Text className="text-sm text-gray-900">{jobFair.boothInfo.area}</Text>
                  </View>
                  <View className="flex flex-row items-start justify-between">
                    <Text className="text-sm text-gray-600">配套设施</Text>
                    <View className="flex flex-row flex-wrap gap-1 justify-end">
                      {jobFair.boothInfo.facilities.map(f => (
                        <Badge key={f} className="bg-white text-gray-600 rounded text-xs">
                          {f}
                        </Badge>
                      ))}
                    </View>
                  </View>
                </CardContent>
              </Card>
            </View>
          )}

          {/* 活动简介 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">活动简介</Text>
            <Text className="text-sm text-gray-600 leading-6">{jobFair.description}</Text>
          </View>

          {/* 活动日程 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">活动日程</Text>
            <View className="flex flex-col gap-3">
              {jobFair.schedule.map((item, index) => (
                <View key={index} className="flex flex-row items-start gap-3">
                  <View className="w-20 flex-shrink-0">
                    <Text className="text-sm text-blue-600">{item.time}</Text>
                  </View>
                  <View className="flex-1 flex flex-row items-start gap-2">
                    <View className="w-2 h-2 rounded-full bg-blue-500 mt-1 flex-shrink-0" />
                    <Text className="text-sm text-gray-900">{item.content}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 参会要求 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">参会要求</Text>
            <View className="flex flex-col gap-2">
              {jobFair.requirements.map((req, index) => (
                <View key={index} className="flex flex-row items-start gap-2">
                  <Text className="text-sm text-blue-600">•</Text>
                  <Text className="text-sm text-gray-600 flex-1">{req}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 合作企业 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">合作企业</Text>
              <View 
                className="flex flex-row items-center gap-1"
                onClick={handleViewCompanies}
              >
                <Text className="text-sm text-blue-600">查看全部</Text>
                <ChevronRight size={14} color="#2563EB" />
              </View>
            </View>
            <View className="flex flex-row flex-wrap gap-2">
              {jobFair.partners.map(partner => (
                <View 
                  key={partner.name}
                  className="px-4 py-2 bg-gray-50 rounded-xl"
                >
                  <Text className="text-sm text-gray-900">{partner.name}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 主办方信息 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">主办方</Text>
            <View className="flex flex-row items-center gap-3 mb-3">
              <Building2 size={20} color="#6B7280" />
              <Text className="text-sm text-gray-900">{jobFair.organizer}</Text>
            </View>
            <View className="flex flex-row gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1"
                onClick={() => handleCall(jobFair.organizerContact)}
              >
                <Phone size={14} color="#6B7280" className="mr-1" />
                拨打电话
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1"
                onClick={() => handleEmail(jobFair.organizerEmail)}
              >
                <Mail size={14} color="#6B7280" className="mr-1" />
                发送邮件
              </Button>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View 
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #E5E7EB',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'row',
          gap: '8px'
        }}
      >
        {jobFair.status === 'upcoming' && (
          jobFair.registered ? (
            <>
              <Button
                variant="outline"
                className="flex-1 border-red-200 text-red-600"
                onClick={handleCancelRegister}
              >
                取消报名
              </Button>
              <Button
                className="flex-1"
                onClick={() => Taro.showToast({ title: '请在现场联系工作人员', icon: 'none' })}
              >
                上传物料
              </Button>
            </>
          ) : (
            <Button
              className="flex-1"
              onClick={handleRegister}
            >
              立即报名
            </Button>
          )
        )}
        
        {jobFair.status === 'ongoing' && (
          <Button
            className="flex-1"
            onClick={() => Taro.showToast({ title: '招聘会进行中，请到现场参与', icon: 'none' })}
          >
            进入会场
          </Button>
        )}
        
        {jobFair.status === 'ended' && (
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => Taro.showToast({ title: '招聘会已结束', icon: 'none' })}
          >
            查看回顾
          </Button>
        )}
      </View>
    </View>
  );
});

JobFairDetailPage.displayName = 'JobFairDetailPage';

export default JobFairDetailPage;
