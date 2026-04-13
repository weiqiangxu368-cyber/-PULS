import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  User,
  GraduationCap,
  Check,
  Calendar,
  ChevronRight,
  FileText,
  FileCheck,
  CircleAlert
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端就业协议管理页面
 * 管理与学生签署的三方协议
 */

// 协议状态
type AgreementStatus = 'all' | 'draft' | 'pending_student' | 'pending_company' | 'signed' | 'rejected' | 'cancelled';

// 协议数据类型
interface Agreement {
  id: number;
  agreementNo: string;
  position: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType?: string;
  workPlace?: string;
  status: 'draft' | 'pending_student' | 'pending_company' | 'signed' | 'rejected' | 'cancelled';
  studentSignedAt?: string;
  companySignedAt?: string;
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
  student?: {
    id: number;
    name: string;
    studentNo?: string;
    major?: string;
    grade?: string;
    educationLevel?: string;
  };
}

// 状态配置
const statusConfig = {
  draft: { label: '待签署', bg: 'bg-amber-50', text: 'text-amber-600', color: '#F59E0B' },
  pending_student: { label: '待学生签', bg: 'bg-blue-50', text: 'text-blue-600', color: '#3B82F6' },
  pending_company: { label: '待我方签署', bg: 'bg-orange-50', text: 'text-orange-600', color: '#F97316' },
  signed: { label: '签约完成', bg: 'bg-green-50', text: 'text-green-600', color: '#10B981' },
  rejected: { label: '已拒绝', bg: 'bg-red-50', text: 'text-red-500', color: '#EF4444' },
  cancelled: { label: '已取消', bg: 'bg-gray-50', text: 'text-gray-500', color: '#6B7280' }
} as const;

// 状态筛选标签
const statusTabs: { key: AgreementStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending_company', label: '待签署' },
  { key: 'pending_student', label: '待学生签' },
  { key: 'signed', label: '已完成' },
  { key: 'rejected', label: '已拒绝' }
];

// 格式化时间
const formatTime = (time: string) => {
  if (!time) return '-';
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// 格式化薪资
const formatSalary = (min?: number, max?: number, type?: string) => {
  if (!min && !max) return '面议';
  const unit = type === 'yearly' ? '万/年' : 'K/月';
  if (min && max) {
    const minVal = type === 'yearly' ? min : Math.floor(min / 1000);
    const maxVal = type === 'yearly' ? max : Math.floor(max / 1000);
    return `${minVal}-${maxVal}${unit}`;
  }
  return `${min || max}${unit}`;
};

const AgreementsPage = memo(() => {
  const [activeStatus, setActiveStatus] = useState<AgreementStatus>('all');
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // 加载数据
  const fetchAgreements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/company/agreements',
        method: 'GET',
        data: {
          page: 1,
          pageSize: 100,
          status: activeStatus === 'all' ? '' : activeStatus
        }
      });

      console.log('企业协议列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setAgreements(res.data.data.list || []);
        setTotal(res.data.data.total || 0);
      }
    } catch (error) {
      console.error('获取协议列表失败:', error);
      // 使用模拟数据
      setAgreements(getMockAgreements());
      setTotal(5);
    } finally {
      setLoading(false);
    }
  }, [activeStatus]);

  useEffect(() => {
    fetchAgreements();
  }, [fetchAgreements]);

  // 模拟数据
  const getMockAgreements = (): Agreement[] => [
    {
      id: 1,
      agreementNo: 'AGR20240315001',
      position: '前端开发工程师',
      salaryMin: 15000,
      salaryMax: 25000,
      salaryType: 'monthly',
      workPlace: '深圳市南山区',
      status: 'pending_company',
      studentSignedAt: '2024-03-14',
      createdAt: '2024-03-13',
      updatedAt: '2024-03-14',
      student: { id: 1, name: '张三', studentNo: '2020001', major: '计算机科学与技术', grade: '大四', educationLevel: '本科' }
    },
    {
      id: 2,
      agreementNo: 'AGR20240312002',
      position: '产品经理',
      salaryMin: 18000,
      salaryMax: 30000,
      salaryType: 'monthly',
      workPlace: '杭州市西湖区',
      status: 'signed',
      studentSignedAt: '2024-03-10',
      companySignedAt: '2024-03-12',
      createdAt: '2024-03-08',
      updatedAt: '2024-03-12',
      student: { id: 2, name: '李四', studentNo: '2020002', major: '软件工程', grade: '大四', educationLevel: '硕士' }
    },
    {
      id: 3,
      agreementNo: 'AGR20240310003',
      position: '算法工程师',
      salaryMin: 25000,
      salaryMax: 40000,
      salaryType: 'monthly',
      workPlace: '北京市海淀区',
      status: 'pending_student',
      createdAt: '2024-03-10',
      updatedAt: '2024-03-10',
      student: { id: 3, name: '王五', studentNo: '2020003', major: '人工智能', grade: '研二', educationLevel: '硕士' }
    },
    {
      id: 4,
      agreementNo: 'AGR20240308004',
      position: 'Java开发工程师',
      salaryMin: 15000,
      salaryMax: 22000,
      salaryType: 'monthly',
      workPlace: '上海市浦东新区',
      status: 'draft',
      createdAt: '2024-03-08',
      updatedAt: '2024-03-08',
      student: { id: 4, name: '赵六', studentNo: '2020004', major: '计算机科学与技术', grade: '大四', educationLevel: '本科' }
    },
    {
      id: 5,
      agreementNo: 'AGR20240305005',
      position: 'UI设计师',
      salaryMin: 12000,
      salaryMax: 18000,
      salaryType: 'monthly',
      workPlace: '广州市天河区',
      status: 'rejected',
      rejectReason: '学生已接受其他offer',
      createdAt: '2024-03-05',
      updatedAt: '2024-03-07',
      student: { id: 5, name: '钱七', studentNo: '2020005', major: '数字媒体艺术', grade: '大四', educationLevel: '本科' }
    }
  ];

  // 筛选协议
  const filteredAgreements = useMemo(() => {
    return activeStatus === 'all'
      ? agreements
      : agreements.filter(a => a.status === activeStatus);
  }, [agreements, activeStatus]);

  // 统计各状态数量
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: agreements.length };
    agreements.forEach(a => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    return counts;
  }, [agreements]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 查看协议详情
  const handleViewDetail = useCallback((agreementId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/agreement-detail/index?id=${agreementId}` });
  }, []);

  // 切换状态
  const handleStatusChange = useCallback((status: AgreementStatus) => {
    setActiveStatus(status);
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 返回按钮和统计信息 */}
        <View className="relative flex flex-row items-center justify-between">
          <View 
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={handleBack}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <Text className="text-sm text-gray-500">共 {total} 份协议</Text>
        </View>
        
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mt-3">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <FileCheck size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">就业协议</Text>
            <Text className="text-gray-600 text-xs mt-1">三方协议 · 签署管理 · 状态追踪</Text>
          </View>
        </View>
      </View>

      {/* 状态筛选 */}
      <ScrollView scrollX className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          {statusTabs.map(tab => (
            <View
              key={tab.key}
              className={`px-4 py-2 rounded-xl whitespace-nowrap ${
                activeStatus === tab.key ? 'bg-blue-500' : 'bg-gray-100'
              }`}
              onClick={() => handleStatusChange(tab.key)}
            >
              <Text className={`text-sm ${activeStatus === tab.key ? 'text-white' : 'text-gray-600'}`}>
                {tab.label} ({statusCounts[tab.key] || 0})
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 待签署提醒 */}
      {statusCounts['pending_company'] > 0 && (
        <View className="mx-4 mt-3 p-3 bg-orange-50 rounded-xl flex flex-row items-center gap-2">
          <CircleAlert size={18} color="#F97316" />
          <Text className="text-sm text-orange-600 flex-1">
            您有 {statusCounts['pending_company']} 份协议待签署，请及时处理
          </Text>
          <View onClick={() => setActiveStatus('pending_company')}>
            <Text className="text-sm text-orange-700 font-medium">立即处理</Text>
          </View>
        </View>
      )}

      {/* 协议列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-16">
          {loading ? (
            // 加载骨架屏
            <View>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="mb-3 rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                    <Skeleton className="h-3 w-1/2 mb-3 rounded" />
                    <Skeleton className="h-3 w-full rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : filteredAgreements.length > 0 ? (
            <View className="flex flex-col gap-3">
              {filteredAgreements.map(agreement => {
                const config = statusConfig[agreement.status];
                return (
                  <Card
                    key={agreement.id}
                    className="shadow-sm rounded-2xl"
                    onClick={() => handleViewDetail(agreement.id)}
                  >
                    <CardContent className="p-4">
                      {/* 头部：学生信息 + 状态 */}
                      <View className="flex flex-row items-start gap-3 mb-3">
                        {/* 头像 */}
                        <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <User size={24} color="#2563EB" />
                        </View>

                        <View className="flex-1 min-w-0">
                          {/* 姓名和状态 */}
                          <View className="flex flex-row items-center justify-between mb-1">
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-base font-semibold text-gray-900">
                                {agreement.student?.name || '未知'}
                              </Text>
                              <Badge className={`${config.bg} ${config.text} text-xs rounded-lg px-2`}>
                                {config.label}
                              </Badge>
                            </View>
                          </View>

                          {/* 学历专业 */}
                          {agreement.student && (
                            <View className="flex flex-row items-center gap-2 mb-1">
                              <GraduationCap size={12} color="#6B7280" />
                              <Text className="text-sm text-gray-600">
                                {agreement.student.educationLevel} · {agreement.student.major}
                              </Text>
                            </View>
                          )}

                          {/* 岗位 */}
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-sm text-gray-600">
                              {agreement.position}
                            </Text>
                            <Text className="text-sm font-medium text-blue-600">
                              {formatSalary(agreement.salaryMin, agreement.salaryMax, agreement.salaryType)}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* 签署进度 */}
                      <View className="bg-gray-50 rounded-lg p-3 mb-3">
                        <View className="flex flex-row items-center justify-between">
                          <View className="flex flex-col items-center">
                            <View className={`w-6 h-6 rounded-full flex items-center justify-center ${agreement.studentSignedAt ? 'bg-green-500' : 'bg-gray-300'}`}>
                              <Check size={14} color="#FFFFFF" />
                            </View>
                            <Text className="text-xs text-gray-500 mt-1">学生</Text>
                          </View>
                          <View className={`flex-1 h-1 mx-2 rounded ${agreement.studentSignedAt ? 'bg-green-500' : 'bg-gray-200'}`} />
                          <View className="flex flex-col items-center">
                            <View className={`w-6 h-6 rounded-full flex items-center justify-center ${agreement.companySignedAt ? 'bg-green-500' : 'bg-gray-300'}`}>
                              <Check size={14} color="#FFFFFF" />
                            </View>
                            <Text className="text-xs text-gray-500 mt-1">企业</Text>
                          </View>
                          <View className={`flex-1 h-1 mx-2 rounded ${agreement.companySignedAt && agreement.studentSignedAt ? 'bg-green-500' : 'bg-gray-200'}`} />
                          <View className="flex flex-col items-center">
                            <View className={`w-6 h-6 rounded-full flex items-center justify-center ${agreement.status === 'signed' ? 'bg-green-500' : 'bg-gray-300'}`}>
                              <Check size={14} color="#FFFFFF" />
                            </View>
                            <Text className="text-xs text-gray-500 mt-1">完成</Text>
                          </View>
                        </View>
                      </View>

                      {/* 底部：时间 + 操作 */}
                      <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                        <View className="flex flex-row items-center gap-2">
                          <Calendar size={14} color="#9CA3AF" />
                          <Text className="text-xs text-gray-400">创建于 {formatTime(agreement.createdAt)}</Text>
                        </View>
                        <View className="flex flex-row items-center">
                          <Text className="text-sm text-blue-600">查看详情</Text>
                          <ChevronRight size={16} color="#2563EB" />
                        </View>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          ) : (
            // 空状态
            <View className="flex flex-col items-center justify-center py-20">
              <FileText size={48} color="#D1D5DB" />
              <Text className="text-gray-400 mt-4">暂无协议</Text>
              <Text className="text-gray-400 text-sm mt-1">与学生达成意向后可发起协议签署</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

AgreementsPage.displayName = 'AgreementsPage';

export default AgreementsPage;
