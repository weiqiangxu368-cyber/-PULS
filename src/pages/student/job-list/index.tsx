import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  PageHeader, 
  EmptyState, 
  PageSkeleton 
} from '@/components/common';
import { usePageRefresh } from '@/hooks/usePageRefresh';
import {
  SlidersHorizontal,
  MapPin,
  GraduationCap,
  Clock,
  Heart,
  Search,
  Zap,
  Briefcase
} from 'lucide-react-taro';
import { Network } from '@/network';
import StudentTabbar from '@/components/student-tabbar';

/**
 * 岗位列表页面 - 清爽浅蓝色风格
 */

interface Job {
  id: number;
  title: string;
  company: string;
  companyLogo: string;
  companyType: string;
  location: string;
  salary: string;
  education: string;
  experience: string;
  type: string;
  tags: string[];
  benefits: string[];
  publishTime: string;
  viewCount: number;
  applyCount: number;
  isFavorite?: boolean;
}

interface FilterState {
  keyword: string;
  type: string;
  salary: string;
  education: string;
  experience: string;
  sortBy: string;
}

const JobListPage = () => {
  const router = useRouter();
  const { favorite } = router.params;
  const isFavoriteMode = favorite === 'true';
  
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [filter, setFilter] = useState<FilterState>({
    keyword: '',
    type: '',
    salary: '',
    education: '',
    experience: '',
    sortBy: 'latest'
  });

  const typeOptions = [
    { value: '', label: '全部' },
    { value: 'tech', label: '技术研发' },
    { value: 'product', label: '产品设计' },
    { value: 'operation', label: '运营市场' },
    { value: 'sales', label: '销售商务' },
    { value: 'hr', label: '人力资源' },
    { value: 'finance', label: '财务行政' }
  ];

  const salaryOptions = [
    { value: '', label: '全部' },
    { value: '0-5k', label: '5K以下' },
    { value: '5-10k', label: '5-10K' },
    { value: '10-15k', label: '10-15K' },
    { value: '15-25k', label: '15-25K' },
    { value: '25-50k', label: '25-50K' },
    { value: '50k+', label: '50K以上' }
  ];

  const educationOptions = [
    { value: '', label: '全部' },
    { value: '不限', label: '不限' },
    { value: '大专', label: '大专' },
    { value: '本科', label: '本科' },
    { value: '硕士', label: '硕士' },
    { value: '博士', label: '博士' }
  ];

  const experienceOptions = [
    { value: '', label: '全部' },
    { value: '不限', label: '不限' },
    { value: '1年以下', label: '1年以下' },
    { value: '1-3年', label: '1-3年' },
    { value: '3-5年', label: '3-5年' },
    { value: '5-10年', label: '5-10年' }
  ];

  const sortOptions = [
    { value: 'latest', label: '最新发布' },
    { value: 'salary', label: '薪资最高' },
    { value: 'hot', label: '最热门' }
  ];

  const fetchJobs = async () => {
    setLoading(true);
    try {
      if (isFavoriteMode) {
        const res = await Network.request({
          url: '/api/student/favorites',
          method: 'GET'
        });
        console.log('收藏列表响应:', res.data);
        if (res.data.code === 200 && res.data.data) {
          const favoriteJobs: Job[] = (res.data.data || []).map((fav: any) => ({
            id: fav.jobId,
            title: fav.title,
            company: fav.company,
            companyLogo: '',
            companyType: '',
            location: fav.location,
            salary: fav.salary,
            education: '',
            experience: '',
            type: '全职',
            tags: [],
            benefits: [],
            publishTime: fav.createdAt,
            viewCount: 0,
            applyCount: 0,
            isFavorite: true
          }));
          setJobs(favoriteJobs);
        } else {
          setJobs([]);
        }
        setLoading(false);
        return;
      }

      const res = await Network.request({
        url: '/api/student/jobs',
        method: 'GET',
        data: filter
      });
      console.log('岗位列表响应:', res.data);
      if (res.data.code === 200 && res.data.data) {
        setJobs(res.data.data.jobs || []);
      } else {
        setJobs(getMockJobs());
      }
    } catch (error) {
      console.error('获取岗位列表失败:', error);
      if (!isFavoriteMode) {
        setJobs(getMockJobs());
      } else {
        setJobs([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const getMockJobs = (): Job[] => [
    {
      id: 1,
      title: '前端开发工程师',
      company: '字节跳动',
      companyLogo: '',
      companyType: '互联网',
      location: '北京·海淀区',
      salary: '20-35K',
      education: '本科',
      experience: '1-3年',
      type: '全职',
      tags: ['React', 'TypeScript', 'Vue'],
      benefits: ['五险一金', '免费三餐', '弹性工作', '健身房'],
      publishTime: '3小时前',
      viewCount: 1256,
      applyCount: 89
    },
    {
      id: 2,
      title: '产品经理（实习生）',
      company: '腾讯',
      companyLogo: '',
      companyType: '互联网',
      location: '深圳·南山区',
      salary: '200-300/天',
      education: '本科',
      experience: '不限',
      type: '实习',
      tags: ['B端产品', '数据分析'],
      benefits: ['餐补', '交通补贴', '导师带教'],
      publishTime: '5小时前',
      viewCount: 892,
      applyCount: 156
    },
    {
      id: 3,
      title: 'Java后端开发工程师',
      company: '阿里巴巴',
      companyLogo: '',
      companyType: '互联网',
      location: '杭州·西湖区',
      salary: '25-40K',
      education: '本科',
      experience: '3-5年',
      type: '全职',
      tags: ['Java', 'Spring', '微服务'],
      benefits: ['五险一金', '股票期权', '带薪年假'],
      publishTime: '1天前',
      viewCount: 2341,
      applyCount: 203
    },
    {
      id: 4,
      title: 'UI设计师',
      company: '网易',
      companyLogo: '',
      companyType: '互联网',
      location: '杭州·滨江区',
      salary: '15-25K',
      education: '本科',
      experience: '1-3年',
      type: '全职',
      tags: ['Figma', '交互设计', '视觉设计'],
      benefits: ['五险一金', '免费班车', '年度体检'],
      publishTime: '2天前',
      viewCount: 567,
      applyCount: 45
    },
    {
      id: 5,
      title: '数据分析实习生',
      company: '美团',
      companyLogo: '',
      companyType: '互联网',
      location: '北京·朝阳区',
      salary: '150-200/天',
      education: '本科',
      experience: '不限',
      type: '实习',
      tags: ['Python', 'SQL', '数据可视化'],
      benefits: ['餐补', '弹性工作'],
      publishTime: '3天前',
      viewCount: 423,
      applyCount: 67
    }
  ];

  useEffect(() => {
    fetchJobs();
  }, [filter, isFavoriteMode]);

  usePageRefresh(fetchJobs);

  const goToDetail = (jobId: number) => {
    Taro.navigateTo({
      url: `/pages/student/job-detail/index?id=${jobId}`
    });
  };

  const resetFilter = () => {
    setFilter({
      keyword: filter.keyword,
      type: '',
      salary: '',
      education: '',
      experience: '',
      sortBy: 'latest'
    });
  };

  // 渲染岗位卡片 - 清爽浅蓝色风格
  const renderJobCard = (job: Job) => (
    <Card
      key={job.id}
      className="mb-3 rounded-2xl overflow-hidden active:opacity-90"
      style={{ 
        background: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}
      onClick={() => goToDetail(job.id)}
    >
      <CardContent className="p-4">
        {/* 头部：职位名称 + 薪资 */}
        <View className="flex flex-row items-start justify-between mb-2">
          <View className="flex-1">
            <View className="flex flex-row items-center gap-2 mb-1">
              <View 
                className="w-6 h-6 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              >
                <Briefcase size={14} color="#FFFFFF" />
              </View>
              <Text className="block text-base font-semibold text-gray-800">
                {job.title}
              </Text>
            </View>
            <View className="flex flex-row items-center gap-2">
              <Text className="text-sm text-gray-500">{job.company}</Text>
              <View 
                className="px-2 py-1 rounded-full"
                style={{ background: job.type === '实习' ? 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' : 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              >
                <Text className="text-xs text-white">{job.type}</Text>
              </View>
            </View>
          </View>
          <Text className="text-base font-bold text-blue-600">
            {job.salary}
          </Text>
        </View>

        {/* 标签信息 */}
        <View className="flex flex-row flex-wrap gap-2 mb-3">
          <View className="flex flex-row items-center gap-1">
            <MapPin size={12} color="#9CA3AF" />
            <Text className="text-xs text-gray-500">{job.location}</Text>
          </View>
          <View className="flex flex-row items-center gap-1">
            <GraduationCap size={12} color="#9CA3AF" />
            <Text className="text-xs text-gray-500">{job.education}</Text>
          </View>
          <View className="flex flex-row items-center gap-1">
            <Clock size={12} color="#9CA3AF" />
            <Text className="text-xs text-gray-500">{job.publishTime}</Text>
          </View>
        </View>

        {/* 技能标签 */}
        <View className="flex flex-row flex-wrap gap-2">
          {job.tags.slice(0, 3).map((tag, idx) => (
            <View 
              key={idx} 
              className="px-2 py-1 rounded-lg"
              style={{ background: 'rgba(59,130,246,0.1)' }}
            >
              <Text className="text-xs text-blue-600">{tag}</Text>
            </View>
          ))}
        </View>
      </CardContent>
    </Card>
  );

  // 渲染筛选选项组 - 清爽浅蓝色风格
  const renderFilterGroup = (
    title: string,
    options: { value: string; label: string }[],
    value: string,
    onChange: (v: string) => void
  ) => (
    <View className="mb-4">
      <View className="flex flex-row items-center gap-2 mb-2">
        <View 
          className="w-1 h-4 rounded-full"
          style={{ background: 'linear-gradient(180deg, #3B82F6 0%, #60A5FA 100%)' }}
        />
        <Text className="text-sm font-medium text-gray-700">{title}</Text>
      </View>
      <View className="flex flex-row flex-wrap gap-2">
        {options.map((opt) => (
          <View
            key={opt.value}
            className="px-3 py-2 rounded-xl"
            style={{ 
              background: value === opt.value 
                ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                : '#F3F4F6',
              boxShadow: value === opt.value ? '0 2px 8px rgba(59,130,246,0.3)' : 'none'
            }}
            onClick={() => onChange(opt.value)}
          >
            <Text className={`text-sm ${value === opt.value ? 'text-white font-medium' : 'text-gray-600'}`}>
              {opt.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View className="min-h-screen flex flex-col bg-gray-50">
      {/* 页面头部 */}
      {isFavoriteMode ? (
        <PageHeader 
          title="我的收藏" 
          bgStyle="lightBlue"
          showBack 
          rightContent={<Heart size={18} color="#EF4444" />}
        />
      ) : (
        <View 
          className="px-4 py-3 relative z-10"
          style={{ 
            background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)',
            borderBottomLeftRadius: '20px',
            borderBottomRightRadius: '20px'
          }}
        >
          <View className="flex flex-row items-center gap-2">
            <View 
              className="flex-1 rounded-xl px-3 py-2 flex flex-row items-center gap-2"
              style={{ 
                background: 'rgba(255,255,255,0.8)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}
            >
              <Search size={16} color="#9CA3AF" />
              <Input
                className="flex-1 bg-transparent text-sm"
                placeholder="搜索职位、公司"
                placeholderStyle="color: #9CA3AF"
                value={filter.keyword}
                onInput={(e) => setFilter({ ...filter, keyword: e.detail.value })}
              />
            </View>
            <View
              className="flex flex-row items-center gap-1 px-3 py-2 rounded-xl"
              style={{ 
                background: filterVisible 
                  ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                  : 'rgba(255,255,255,0.8)',
                boxShadow: filterVisible ? '0 2px 8px rgba(59,130,246,0.3)' : '0 2px 8px rgba(0,0,0,0.06)'
              }}
              onClick={() => setFilterVisible(!filterVisible)}
            >
              <SlidersHorizontal size={16} color={filterVisible ? '#FFFFFF' : '#6B7280'} />
              <Text className={`text-sm ${filterVisible ? 'text-white' : 'text-gray-600'}`}>筛选</Text>
            </View>
          </View>
        </View>
      )}

      {/* 筛选面板 */}
      {!isFavoriteMode && filterVisible && (
        <View 
          className="px-4 py-4 relative z-10 bg-white"
          style={{ 
            borderBottom: '1px solid #F3F4F6'
          }}
        >
          {renderFilterGroup('职位类型', typeOptions, filter.type, (v) =>
            setFilter({ ...filter, type: v })
          )}
          {renderFilterGroup('薪资范围', salaryOptions, filter.salary, (v) =>
            setFilter({ ...filter, salary: v })
          )}
          {renderFilterGroup('学历要求', educationOptions, filter.education, (v) =>
            setFilter({ ...filter, education: v })
          )}
          {renderFilterGroup('经验要求', experienceOptions, filter.experience, (v) =>
            setFilter({ ...filter, experience: v })
          )}
          {renderFilterGroup('排序方式', sortOptions, filter.sortBy, (v) =>
            setFilter({ ...filter, sortBy: v })
          )}

          <View className="flex flex-row gap-3 mt-2">
            <Button 
              variant="outline" 
              className="flex-1 rounded-xl bg-gray-100" 
              onClick={resetFilter}
            >
              <Text className="text-gray-600">重置</Text>
            </Button>
            <Button
              className="flex-1 rounded-xl"
              onClick={() => setFilterVisible(false)}
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            >
              <Text className="text-white font-medium">确定</Text>
            </Button>
          </View>
        </View>
      )}

      {/* 岗位列表 */}
      <ScrollView scrollY className="px-4 py-4 relative z-10" style={{ height: 'calc(100vh - 120px)' }}>
        {loading ? (
          <PageSkeleton type="list" count={5} />
        ) : jobs.length > 0 ? (
          <View>
            {/* 结果统计 */}
            <View 
              className="flex flex-row items-center gap-2 mb-3 px-3 py-2 rounded-xl"
              style={{ 
                background: 'rgba(59,130,246,0.1)'
              }}
            >
              <Zap size={14} color="#3B82F6" />
              <Text className="text-sm text-gray-600">
                找到 <Text className="text-blue-600 font-medium">{jobs.length}</Text> 个匹配岗位
              </Text>
            </View>
            {jobs.map((job) => renderJobCard(job))}
          </View>
        ) : (
          <EmptyState 
            type={isFavoriteMode ? 'data' : 'job'}
            title={isFavoriteMode ? '暂无收藏岗位' : '暂无匹配岗位'}
            description="换个条件试试"
            action={!isFavoriteMode ? {
              label: '清除筛选',
              onClick: resetFilter
            } : undefined}
          />
        )}
      </ScrollView>

      {/* 底部导航 */}
      <StudentTabbar current={3} />
    </View>
  );
};

export default JobListPage;
