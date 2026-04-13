import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Building2, MapPin, Clock, Shield, ChevronRight } from 'lucide-react-taro';

/**
 * 学生端 - 企业详情页面
 * 功能：查看企业信息、在招职位、宣讲会
 */

// 标签类型
type TabType = 'jobs' | 'detail' | 'jobfair';

// 职位类型
interface Job {
  id: number;
  title: string;
  salary: string;
  city: string;
  experience: string;
  education: string;
  tags: string[];
  postedTime: string;
  isUrgent?: boolean;
}

// 宣讲会类型
interface JobFair {
  id: number;
  name: string;
  date: string;
  location: string;
  registered: boolean;
}

// 企业详情类型
interface EnterpriseDetail {
  id: number;
  name: string;
  logo: string;
  industry: string;
  scale: string;
  city: string;
  financingStage: string;
  description: string;
  benefits: string[];
  address: string;
  website?: string;
  verified: boolean;
  followed: boolean;
  jobCount: number;
  jobs: Job[];
  jobfairs: JobFair[];
}

// 标签项类型
interface TabItem {
  key: TabType;
  label: string;
  count?: number;
}

const EnterpriseDetailPage = memo(() => {
  const router = useRouter();
  const { id } = router.params;
  
  const [enterprise, setEnterprise] = useState<EnterpriseDetail | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('jobs');
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    loadEnterpriseDetail();
  }, []);

  const loadEnterpriseDetail = useCallback(async () => {
    try {
      setLoading(true);
      
      // 模拟数据
      const mockData: EnterpriseDetail = {
        id: Number(id) || 1,
        name: '腾讯科技',
        logo: 'https://placehold.co/200x200/2563eb/white?text=Tencent&font=roboto',
        industry: '互联网',
        scale: '10000人以上',
        city: '深圳',
        financingStage: '上市公司',
        description: '腾讯是一家以互联网为基础的科技与文化公司，通过技术丰富互联网用户的生活，助力企业数字化升级。我们的使命是"通过互联网服务提升人类生活品质"。',
        benefits: ['六险一金', '年终奖', '带薪年假', '定期体检', '免费三餐', '弹性工作'],
        address: '深圳市南山区科技中一路腾讯大厦',
        website: 'https://www.tencent.com',
        verified: true,
        followed: false,
        jobCount: 156,
        jobs: [
          {
            id: 1,
            title: '前端开发工程师',
            salary: '25-45K·16薪',
            city: '深圳',
            experience: '3-5年',
            education: '本科',
            tags: ['Vue', 'React', 'TypeScript', '急招'],
            postedTime: '3小时前发布',
            isUrgent: true
          },
          {
            id: 2,
            title: '后端开发工程师',
            salary: '30-50K·16薪',
            city: '深圳',
            experience: '3-5年',
            education: '本科',
            tags: ['Java', 'Go', '微服务'],
            postedTime: '1天前发布'
          },
          {
            id: 3,
            title: '产品经理',
            salary: '28-45K·16薪',
            city: '深圳',
            experience: '5-10年',
            education: '本科',
            tags: ['C端产品', '社交', '用户增长'],
            postedTime: '2天前发布'
          },
          {
            id: 4,
            title: 'UI设计师',
            salary: '20-35K·16薪',
            city: '深圳',
            experience: '1-3年',
            education: '本科',
            tags: ['UI设计', '视觉设计', 'B端'],
            postedTime: '3天前发布'
          },
          {
            id: 5,
            title: '数据分析师',
            salary: '22-40K·16薪',
            city: '深圳',
            experience: '1-3年',
            education: '硕士',
            tags: ['SQL', 'Python', 'AB测试'],
            postedTime: '1周前发布'
          },
          {
            id: 6,
            title: '算法工程师',
            salary: '35-60K·16薪',
            city: '深圳',
            experience: '3-5年',
            education: '硕士',
            tags: ['推荐算法', '机器学习', 'NLP'],
            postedTime: '1周前发布'
          }
        ],
        jobfairs: [
          {
            id: 1,
            name: '2024春季校园招聘会',
            date: '2024-03-20',
            location: '大学城体育馆',
            registered: true
          },
          {
            id: 2,
            name: '互联网行业专场',
            date: '2024-04-05',
            location: '就业中心报告厅',
            registered: false
          }
        ]
      };
      
      setEnterprise(mockData);
      setFollowing(mockData.followed);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const handleFollow = useCallback(() => {
    setFollowing(!following);
    Taro.showToast({
      title: following ? '已取消收藏' : '已收藏',
      icon: 'success'
    });
  }, [following]);

  const handleJobClick = useCallback((jobId: number) => {
    Taro.navigateTo({
      url: `../job-detail/index?id=${jobId}`
    });
  }, []);

  // 标签配置
  const tabs: TabItem[] = [
    { key: 'jobs', label: '在招职位', count: enterprise?.jobCount },
    { key: 'detail', label: '企业详情' },
    { key: 'jobfair', label: '宣讲会', count: enterprise?.jobfairs?.length }
  ];

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (!enterprise) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">企业不存在</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 页面内容 */}
      <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 80px)', marginTop: '-12px' }}>
        {/* 企业头部信息 - 浅蓝色风格，与招聘会详情页一致 */}
        <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px', marginBottom: '-12px' }}>
          <View className="flex flex-row items-start gap-4">
            {/* Logo */}
            <View className="relative">
              <View className="w-20 h-20 rounded-2xl bg-white shadow-lg overflow-hidden flex items-center justify-center">
                {enterprise.logo ? (
                  <Image
                    src={enterprise.logo}
                    className="w-full h-full"
                    mode="aspectFit"
                  />
                ) : (
                  <Text className="text-2xl font-bold text-blue-500">{enterprise.name.slice(0, 2)}</Text>
                )}
              </View>
              {enterprise.verified && (
                <View className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <Shield size={12} color="#fff" />
                </View>
              )}
            </View>

            {/* 企业信息 */}
            <View className="flex-1">
              <View className="flex flex-row items-center gap-2 mb-1">
                <Text className="text-xl font-bold text-gray-800">{enterprise.name}</Text>
                {enterprise.verified && (
                  <Badge className="bg-green-500 text-white text-xs px-2 py-1 rounded">
                    已认证
                  </Badge>
                )}
              </View>
              
              <View className="flex flex-row items-center gap-2 mb-2">
                <Badge className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                  {enterprise.industry}
                </Badge>
                <Badge className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                  {enterprise.financingStage}
                </Badge>
              </View>

              {/* 基本信息 */}
              <View className="flex flex-row items-center gap-4 text-gray-600 text-sm">
                <View className="flex flex-row items-center gap-1">
                  <Building2 size={14} color="#3B82F6" />
                  <Text>{enterprise.scale}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <MapPin size={14} color="#3B82F6" />
                  <Text>{enterprise.city}</Text>
                </View>
              </View>
            </View>

            {/* 收藏按钮 */}
            <View 
              className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center"
              onClick={handleFollow}
            >
              <Heart 
                size={20} 
                color={following ? '#EF4444' : '#3B82F6'} 
              />
            </View>
          </View>

          {/* 福利标签 */}
          <View className="flex flex-row flex-wrap gap-2 mt-4">
            {enterprise.benefits.slice(0, 4).map((benefit, index) => (
              <View 
                key={index}
                className="px-2 py-1 bg-blue-100 rounded text-blue-600 text-xs"
              >
                {benefit}
              </View>
            ))}
            {enterprise.benefits.length > 4 && (
              <View className="px-2 py-1 bg-blue-100 rounded text-blue-600 text-xs">
                +{enterprise.benefits.length - 4}
              </View>
            )}
          </View>
        </View>

        {/* 标签切换 - 不再使用 sticky，正常文档流 */}
        <View className="bg-white border-b border-gray-100">
          <View className="flex flex-row">
            {tabs.map((tab) => (
              <View
                key={tab.key}
                className="flex-1 py-3 text-center relative"
                onClick={() => setActiveTab(tab.key)}
              >
                <View className={`flex flex-row items-center justify-center gap-1 ${
                  activeTab === tab.key ? 'text-blue-500' : 'text-gray-500'
                }`}
                >
                  <Text className={`text-sm font-medium ${
                    activeTab === tab.key ? 'text-blue-500' : 'text-gray-500'
                  }`}
                  >
                    {tab.label}
                  </Text>
                  {tab.count !== undefined && (
                    <Badge className={`text-xs px-1 rounded ${
                      activeTab === tab.key
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                    >
                      {tab.count}
                    </Badge>
                  )}
                </View>
                {activeTab === tab.key && (
                  <View className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-blue-500 rounded-full" />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* 标签内容 */}
        <View className="p-4 pb-20">
          {/* 在招职位 */}
          {activeTab === 'jobs' && (
            <View className="space-y-3">
              {enterprise.jobs.map((job) => (
                <View 
                  key={job.id}
                  className="bg-white rounded-xl p-4 shadow-sm"
                  onClick={() => handleJobClick(job.id)}
                >
                  <View className="flex flex-row items-start justify-between mb-2">
                    <View className="flex-1">
                      <View className="flex flex-row items-center gap-2 mb-1">
                        <Text className="text-base font-semibold text-gray-800">{job.title}</Text>
                        {job.isUrgent && (
                          <Badge className="bg-red-50 text-red-500 text-xs px-2 py-1 rounded">
                            急招
                          </Badge>
                        )}
                      </View>
                      <Text className="text-lg font-bold text-orange-500">{job.salary}</Text>
                    </View>
                    <ChevronRight size={20} color="#999" />
                  </View>

                  <View className="flex flex-row items-center gap-2 mb-3 text-sm text-gray-500">
                    <View className="flex flex-row items-center gap-1">
                      <MapPin size={14} color="#999" />
                      <Text>{job.city}</Text>
                    </View>
                    <Text>·</Text>
                    <Text>{job.experience}</Text>
                    <Text>·</Text>
                    <Text>{job.education}</Text>
                  </View>

                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row gap-2">
                      {job.tags.slice(0, 3).map((tag, index) => (
                        <View 
                          key={index}
                          className="px-2 py-1 bg-gray-50 rounded text-gray-500 text-xs"
                        >
                          {tag}
                        </View>
                      ))}
                    </View>
                    <Text className="text-xs text-gray-400">{job.postedTime}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 企业详情 */}
          {activeTab === 'detail' && (
            <View className="space-y-4">
              {/* 公司介绍 */}
              <View className="bg-white rounded-xl p-4 shadow-sm">
                <Text className="text-base font-semibold text-gray-800 mb-3 block">公司简介</Text>
                <Text className="text-sm text-gray-600 leading-6">{enterprise.description}</Text>
              </View>

              {/* 工商信息 */}
              <View className="bg-white rounded-xl p-4 shadow-sm">
                <Text className="text-base font-semibold text-gray-800 mb-3 block">工商信息</Text>
                <View className="space-y-3">
                  <View className="flex flex-row">
                    <Text className="text-sm text-gray-400 w-20">行业</Text>
                    <Text className="text-sm text-gray-800">{enterprise.industry}</Text>
                  </View>
                  <View className="flex flex-row">
                    <Text className="text-sm text-gray-400 w-20">规模</Text>
                    <Text className="text-sm text-gray-800">{enterprise.scale}</Text>
                  </View>
                  <View className="flex flex-row">
                    <Text className="text-sm text-gray-400 w-20">城市</Text>
                    <Text className="text-sm text-gray-800">{enterprise.city}</Text>
                  </View>
                  <View className="flex flex-row">
                    <Text className="text-sm text-gray-400 w-20">发展阶段</Text>
                    <Text className="text-sm text-gray-800">{enterprise.financingStage}</Text>
                  </View>
                  <View className="flex flex-row">
                    <Text className="text-sm text-gray-400 w-20">地址</Text>
                    <Text className="text-sm text-gray-800 flex-1">{enterprise.address}</Text>
                  </View>
                  {enterprise.website && (
                    <View className="flex flex-row">
                      <Text className="text-sm text-gray-400 w-20">官网</Text>
                      <Text className="text-sm text-blue-500">{enterprise.website}</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* 员工福利 */}
              <View className="bg-white rounded-xl p-4 shadow-sm">
                <Text className="text-base font-semibold text-gray-800 mb-3 block">员工福利</Text>
                <View className="flex flex-row flex-wrap gap-2">
                  {enterprise.benefits.map((benefit, index) => (
                    <View 
                      key={index}
                      className="px-3 py-2 bg-blue-50 rounded-full text-blue-600 text-sm"
                    >
                      {benefit}
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* 宣讲会 */}
          {activeTab === 'jobfair' && (
            <View className="space-y-3">
              {enterprise.jobfairs.length === 0 ? (
                <View className="bg-white rounded-xl p-8 text-center">
                  <Text className="text-gray-400">暂无宣讲会安排</Text>
                </View>
              ) : (
                enterprise.jobfairs.map((jobfair) => (
                  <View 
                    key={jobfair.id}
                    className="bg-white rounded-xl p-4 shadow-sm"
                  >
                    <View className="flex flex-row items-start justify-between mb-2">
                      <Text className="text-base font-semibold text-gray-800 flex-1">{jobfair.name}</Text>
                      <Badge className={`${
                        jobfair.registered
                          ? 'bg-green-100 text-green-600'
                          : 'bg-gray-100 text-gray-500'
                      } text-xs px-2 py-1 rounded`}
                      >
                        {jobfair.registered ? '已报名' : '未报名'}
                      </Badge>
                    </View>
                    <View className="flex flex-row items-center gap-4 text-sm text-gray-500 mb-3">
                      <View className="flex flex-row items-center gap-1">
                        <Clock size={14} color="#999" />
                        <Text>{jobfair.date}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-1">
                        <MapPin size={14} color="#999" />
                        <Text>{jobfair.location}</Text>
                      </View>
                    </View>
                    {!jobfair.registered && (
                      <Button 
                        size="sm" 
                        className="w-full bg-blue-500 text-white rounded-lg"
                      >
                        立即报名
                      </Button>
                    )}
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 底部操作栏 - 固定在底部 */}
      <View style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#ffffff', borderTop: '1px solid #E5E7EB', padding: '12px 16px', boxShadow: '0 -2px 10px rgba(0,0,0,0.05)' }}>
        <View className="flex flex-row gap-3">
          <Button 
            variant="outline" 
            className="flex-1 border-blue-500 text-blue-500 rounded-xl py-3"
            onClick={handleFollow}
          >
            <View className="flex flex-row items-center justify-center gap-2">
              <Heart 
                size={18} 
                color={following ? '#EF4444' : '#3B82F6'} 
              />
              <Text>{following ? '已收藏' : '收藏'}</Text>
            </View>
          </Button>
          <Button 
            className="flex-1 bg-blue-500 text-white rounded-xl py-3"
          >
            <Text className="text-white font-medium">立即沟通</Text>
          </Button>
        </View>
      </View>
    </View>
  );
});

export default EnterpriseDetailPage;
