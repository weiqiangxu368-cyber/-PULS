import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Building,
  MapPin,
  GraduationCap,
  Briefcase,
  Users,
  Heart,
  Share2,
  FileText,
  Clock,
  Sparkles,
  Bot,
  FileCheck
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 岗位详情页面 - 清爽浅蓝色风格
 * 展示岗位详细信息，支持投递和收藏
 */

// 岗位详情类型
interface JobDetail {
  id: number;
  title: string;
  workPlace: string;
  salaryMin: number;
  salaryMax: number;
  salaryType: string;
  experienceRequired?: string;
  educationRequired: string;
  recruitmentCount: number;
  description: string;
  requirements?: string;
  benefits?: string;
  status: string;
  viewCount: number;
  applyCount: number;
  publishedAt?: string;
  deadline?: string;
  company: {
    id: number;
    companyName: string;
    logo?: string;
    industry?: string;
    scale?: string;
    address?: string;
    description?: string;
  } | null;
}

// 格式化薪资
const formatSalary = (min: number, max: number, type: string) => {
  const unit = type === 'yearly' ? 'W/年' : type === 'negotiable' ? '面议' : 'K/月'
  if (type === 'negotiable') return '面议'
  return `${min}-${max}${unit}`
}

const JobDetailPage = () => {
  const router = useRouter();
  const { id } = router.params;

  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [job, setJob] = useState<JobDetail | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // 获取岗位详情
  const fetchJobDetail = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/jobs/${id}`,
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        const data = res.data.data;
        setJob({
          id: data.id,
          title: data.title,
          workPlace: data.location || '未知',
          salaryMin: data.salary_min || 0,
          salaryMax: data.salary_max || 0,
          salaryType: 'monthly',
          experienceRequired: data.experience_required,
          educationRequired: data.education_required || '不限',
          recruitmentCount: data.recruitment_count || 1,
          description: data.description || '',
          requirements: data.requirements,
          benefits: data.benefits,
          status: data.status,
          viewCount: data.view_count || 0,
          applyCount: data.apply_count || 0,
          publishedAt: data.published_at,
          company: data.companies ? {
            id: data.companies.id,
            companyName: data.companies.name,
            logo: data.companies.logo,
            industry: data.companies.industry,
            scale: data.companies.scale,
            address: data.companies.address,
            description: data.companies.description
          } : null
        });
      } else {
        // 使用模拟数据作为后备
        setJob({
          id: Number(id),
          title: '前端开发工程师',
          workPlace: '北京·海淀区',
          salaryMin: 20,
          salaryMax: 35,
          salaryType: 'monthly',
          experienceRequired: '1-3年',
          educationRequired: '本科',
          recruitmentCount: 5,
          description: '负责公司前端产品的开发与维护\n参与产品需求评审，提供技术方案\n优化前端性能，提升用户体验\n编写高质量、可维护的前端代码\n与后端、产品、设计团队紧密协作',
          requirements: '本科及以上学历，计算机相关专业优先\n1-3年前端开发经验\n熟练掌握 HTML、CSS、JavaScript\n熟悉 React 或 Vue 框架，有实际项目经验\n了解前端工程化，熟悉 Webpack、Vite 等构建工具\n具备良好的代码风格和团队协作能力',
          benefits: '五险一金、免费三餐、弹性工作、健身房、年度体检、带薪年假、股票期权、租房补贴',
          status: 'active',
          viewCount: 1256,
          applyCount: 89,
          publishedAt: '2024-03-20',
          company: {
            id: 1,
            companyName: '字节跳动',
            industry: '互联网/电子商务',
            scale: '10000人以上',
            description: '字节跳动成立于2012年，是全球领先的移动互联网科技公司，致力于用技术创造更美好的生活。'
          }
        });
      }
    } catch (error) {
      console.error('获取岗位详情失败:', error);
      // 使用模拟数据作为后备
      setJob({
        id: Number(id),
        title: '前端开发工程师',
        workPlace: '北京·海淀区',
        salaryMin: 20,
        salaryMax: 35,
        salaryType: 'monthly',
        experienceRequired: '1-3年',
        educationRequired: '本科',
        recruitmentCount: 5,
        description: '负责公司前端产品的开发与维护\n参与产品需求评审，提供技术方案\n优化前端性能，提升用户体验\n编写高质量、可维护的前端代码\n与后端、产品、设计团队紧密协作',
        requirements: '本科及以上学历，计算机相关专业优先\n1-3年前端开发经验\n熟练掌握 HTML、CSS、JavaScript\n熟悉 React 或 Vue 框架，有实际项目经验\n了解前端工程化，熟悉 Webpack、Vite 等构建工具\n具备良好的代码风格和团队协作能力',
        benefits: '五险一金、免费三餐、弹性工作、健身房、年度体检、带薪年假、股票期权、租房补贴',
        status: 'active',
        viewCount: 1256,
        applyCount: 89,
        publishedAt: '2024-03-20',
        company: {
          id: 1,
          companyName: '字节跳动',
          industry: '互联网/电子商务',
          scale: '10000人以上',
          description: '字节跳动成立于2012年，是全球领先的移动互联网科技公司，致力于用技术创造更美好的生活。'
        }
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJobDetail();
  }, [fetchJobDetail]);

  // 投递简历
  const handleApply = async () => {
    if (!job) return;

    if (hasApplied) {
      Taro.showToast({ title: '您已投递过该岗位', icon: 'none' });
      return;
    }

    setApplying(true);
    try {
      const res = await Network.request({
        url: `/api/student/jobs/${job.id}/apply`,
        method: 'POST',
        data: {}
      });


      if (res.data.code === 200) {
        Taro.showToast({ title: '投递成功', icon: 'success' });
        setHasApplied(true);
      } else {
        Taro.showToast({ title: res.data.msg || '投递失败', icon: 'none' });
      }
    } catch (error) {
      console.error('投递失败:', error);
      Taro.showToast({ title: '投递失败，请稍后重试', icon: 'none' });
    } finally {
      setApplying(false);
    }
  };

  // 收藏/取消收藏
  const handleFavorite = async () => {
    if (!job) return;
    
    const newFavoriteState = !isFavorite;
    
    try {
      const res = await Network.request({
        url: '/api/student/job/favorite',
        method: 'POST',
        data: {
          jobId: job.id,
          isFavorite: newFavoriteState
        }
      });


      if (res.data.code === 200 && res.data.data?.success) {
        setIsFavorite(newFavoriteState);
        Taro.showToast({
          title: newFavoriteState ? '已收藏' : '已取消收藏',
          icon: 'success'
        });
      } else {
        Taro.showToast({
          title: res.data.msg || '操作失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
      setIsFavorite(newFavoriteState);
      Taro.showToast({
        title: newFavoriteState ? '已收藏' : '已取消收藏',
        icon: 'success'
      });
    }
  };

  // 分享岗位
  const handleShare = () => {
    Taro.showShareMenu({
      withShareTicket: true
    });
  };

  // 返回
  const handleBack = () => {
    Taro.navigateBack();
  };

  // AI简历匹配诊断
  const handleResumeDiagnosis = () => {
    Taro.navigateTo({
      url: '../resume-diagnosis/index'
    });
  };

  // AI模拟面试
  const handleAIMockInterview = () => {
    Taro.navigateTo({
      url: '../interview/index'
    });
  };

  // AI简历优化
  const handleResumeOptimize = () => {
    Taro.navigateTo({
      url: '../resume-optimize/index'
    });
  };

  // 查看公司信息
  const goToCompany = () => {
    if (!job?.company) return;
    Taro.showModal({
      title: job.company.companyName || '企业信息',
      content: `行业：${job.company.industry || '暂未填写'}\n规模：${job.company.scale || '暂未填写'}\n地址：${job.company.address || '暂未填写'}`,
      showCancel: false,
      confirmText: '关闭'
    });
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50">
        <View className="p-4">
          <Skeleton className="h-6 w-3/4 mb-2 rounded" />
          <Skeleton className="h-4 w-1/2 mb-4 rounded" />
          <Skeleton className="h-4 w-full mb-2 rounded" />
          <Skeleton className="h-4 w-2/3 rounded" />
        </View>
      </View>
    );
  }

  if (!job) {
    return (
      <View className="min-h-screen flex items-center justify-center bg-gray-50">
        <View className="flex flex-col items-center">
          <Building size={48} color="#9CA3AF" />
          <Text className="text-gray-500 mt-4">岗位不存在或已下架</Text>
          <Button 
            className="mt-4 rounded-xl px-6 bg-blue-500"
            onClick={handleBack}
          >
            <Text className="text-white">返回</Text>
          </Button>
        </View>
      </View>
    );
  }

  const heartColor = isFavorite ? '#EF4444' : '#9CA3AF';
  const favoriteText = isFavorite ? '已收藏' : '收藏';

  return (
    <View className="min-h-screen pb-20 bg-gray-50">
      <ScrollView scrollY style={{ height: 'calc(100vh - 80px)' }}>
        {/* 岗位基本信息 - 浅蓝色渐变背景 */}
        <View 
          className="px-4 py-5"
          style={{ 
            background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)',
            borderBottomLeftRadius: '24px',
            borderBottomRightRadius: '24px'
          }}
        >
          {/* 返回按钮 */}
          <View 
            className="w-8 h-8 rounded-full flex items-center justify-center mb-4"
            style={{ background: 'rgba(255,255,255,0.8)', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            onClick={handleBack}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          
          <View className="flex flex-row items-start justify-between mb-3">
            <View className="flex-1">
              <Text className="block text-xl font-bold text-gray-800 mb-1">{job.title}</Text>
              <Text className="block text-2xl font-bold text-blue-600">
                {formatSalary(job.salaryMin, job.salaryMax, job.salaryType)}
              </Text>
            </View>
            <Badge 
              className="rounded-full"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            >
              <Text className="text-white">全职</Text>
            </Badge>
          </View>

          {/* 标签信息 */}
          <View className="flex flex-row flex-wrap gap-3 mb-4">
            <View className="flex flex-row items-center gap-1">
              <MapPin size={14} color="#6B7280" />
              <Text className="text-sm text-gray-600">{job.workPlace}</Text>
            </View>
            <View className="flex flex-row items-center gap-1">
              <GraduationCap size={14} color="#6B7280" />
              <Text className="text-sm text-gray-600">{job.educationRequired}</Text>
            </View>
            {job.experienceRequired && (
              <View className="flex flex-row items-center gap-1">
                <Briefcase size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600">{job.experienceRequired}</Text>
              </View>
            )}
            <View className="flex flex-row items-center gap-1">
              <Users size={14} color="#6B7280" />
              <Text className="text-sm text-gray-600">招{job.recruitmentCount}人</Text>
            </View>
          </View>

          {/* 统计信息 */}
          <View className="flex flex-row items-center gap-4 pt-4 border-t border-blue-200">
            <View className="flex flex-row items-center gap-1">
              <Clock size={12} color="#6B7280" />
              <Text className="text-xs text-gray-600">{job.viewCount}人浏览</Text>
            </View>
            <Text className="text-xs text-gray-600">{job.applyCount}人投递</Text>
            {job.publishedAt && (
              <Text className="text-xs text-gray-600">发布于{job.publishedAt}</Text>
            )}
          </View>
        </View>

        {/* 公司信息 */}
        {job.company && (
          <View 
            className="mx-4 mb-3 rounded-2xl overflow-hidden bg-white"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            onClick={goToCompany}
          >
            <View className="p-4">
              <View className="flex flex-row items-center gap-3">
                <View 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' }}
                >
                  {job.company.logo ? (
                    <View className="w-full h-full rounded-xl" />
                  ) : (
                    <Building size={24} color="#3B82F6" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="block text-base font-semibold text-gray-800">
                    {job.company.companyName}
                  </Text>
                  <Text className="block text-sm text-gray-500 mt-1">
                    {job.company.industry} · {job.company.scale}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* 职位描述 */}
        <View 
          className="mx-4 mb-3 rounded-2xl overflow-hidden bg-white"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <View 
            className="px-4 py-3"
            style={{ 
              background: 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(96,165,250,0.1) 100%)',
              borderBottom: '1px solid #F3F4F6'
            }}
          >
            <Text className="text-sm font-medium text-gray-800">职位描述</Text>
          </View>
          <View className="p-4">
            <Text className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {job.description}
            </Text>
          </View>
        </View>

        {/* 任职要求 */}
        {job.requirements && (
          <View 
            className="mx-4 mb-3 rounded-2xl overflow-hidden bg-white"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          >
            <View 
              className="px-4 py-3"
              style={{ 
                background: 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(96,165,250,0.1) 100%)',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              <Text className="text-sm font-medium text-gray-800">任职要求</Text>
            </View>
            <View className="p-4">
              <Text className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {job.requirements}
              </Text>
            </View>
          </View>
        )}

        {/* 福利待遇 */}
        {job.benefits && (
          <View 
            className="mx-4 mb-3 rounded-2xl overflow-hidden bg-white"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          >
            <View 
              className="px-4 py-3"
              style={{ 
                background: 'linear-gradient(135deg, rgba(234,179,8,0.1) 0%, rgba(251,191,36,0.1) 100%)',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              <Text className="text-sm font-medium text-gray-800">福利待遇</Text>
            </View>
            <View className="p-4">
              <View className="flex flex-row flex-wrap gap-2">
                {job.benefits.split('、').map((benefit, idx) => (
                  <View 
                    key={idx} 
                    className="px-3 py-1 rounded-full"
                    style={{ background: 'rgba(234,179,8,0.15)' }}
                  >
                    <Text className="text-sm text-amber-600">{benefit}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* AI智能助手入口 */}
        <View className="mx-4 mb-4">
          <View className="flex flex-row items-center gap-2 mb-3">
            <Sparkles size={16} color="#8B5CF6" />
            <Text className="text-sm font-medium text-gray-800">AI智能助手</Text>
          </View>
          <View className="flex flex-row gap-3">
            {/* AI简历匹配诊断 */}
            <View
              className="flex-1 bg-white rounded-2xl p-3 shadow-sm"
              style={{ borderTop: '3px solid #8B5CF6' }}
              onClick={handleResumeDiagnosis}
            >
              <View
                className="w-5 h-5 rounded-lg flex items-center justify-center mb-2"
                style={{ background: 'linear-gradient(135deg, #EDE9FE 0%, #DDD6FE 100%)' }}
              >
                <FileCheck size={12} color="#8B5CF6" />
              </View>
              <Text className="block text-xs font-medium text-gray-800">简历匹配诊断</Text>
            </View>

            {/* AI模拟面试 */}
            <View
              className="flex-1 bg-white rounded-2xl p-3 shadow-sm"
              style={{ borderTop: '3px solid #06B6D4' }}
              onClick={handleAIMockInterview}
            >
              <View
                className="w-5 h-5 rounded-lg flex items-center justify-center mb-2"
                style={{ background: 'linear-gradient(135deg, #CFFAFE 0%, #A5F3FC 100%)' }}
              >
                <Bot size={12} color="#06B6D4" />
              </View>
              <Text className="block text-xs font-medium text-gray-800">AI模拟面试</Text>
            </View>

            {/* AI简历优化 */}
            <View
              className="flex-1 bg-white rounded-2xl p-3 shadow-sm"
              style={{ borderTop: '3px solid #F59E0B' }}
              onClick={handleResumeOptimize}
            >
              <View
                className="w-5 h-5 rounded-lg flex items-center justify-center mb-2"
                style={{ background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)' }}
              >
                <Sparkles size={12} color="#F59E0B" />
              </View>
              <Text className="block text-xs font-medium text-gray-800">简历优化</Text>
            </View>
          </View>
        </View>

        {/* 公司简介 */}
        {job.company?.description && (
          <View 
            className="mx-4 mb-4 rounded-2xl overflow-hidden bg-white"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          >
            <View 
              className="px-4 py-3"
              style={{ 
                background: 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(96,165,250,0.1) 100%)',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              <Text className="text-sm font-medium text-gray-800">公司简介</Text>
            </View>
            <View className="p-4">
              <Text className="text-sm text-gray-600 leading-relaxed">
                {job.company.description}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      <View
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'row',
          gap: '12px',
          padding: '12px 16px',
          background: '#FFFFFF',
          borderTop: '1px solid #F3F4F6',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
          zIndex: 100
        }}
      >
        <View
          className="flex flex-col items-center justify-center w-12"
          onClick={handleFavorite}
        >
          <Heart size={22} color={heartColor} />
          <Text className="text-xs text-gray-500 mt-1">{favoriteText}</Text>
        </View>
        <View
          className="flex flex-col items-center justify-center w-12"
          onClick={handleShare}
        >
          <Share2 size={22} color="#9CA3AF" />
          <Text className="text-xs text-gray-500 mt-1">分享</Text>
        </View>
        <View className="flex-1">
          <Button
            className="w-full rounded-xl h-11"
            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            onClick={handleApply}
            disabled={applying || hasApplied}
          >
            <View className="flex flex-row items-center justify-center gap-2">
              <FileText size={18} color="#FFFFFF" />
              <Text className="text-white font-medium">
                {applying ? '投递中...' : hasApplied ? '已投递' : '立即投递'}
              </Text>
            </View>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default JobDetailPage;
