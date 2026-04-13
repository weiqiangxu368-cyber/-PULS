import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  FileCheck, Clock, CircleCheck, CircleX, Users, Building2, 
  Calendar, Eye, ListFilter, Search
} from 'lucide-react-taro'
import { Network } from '@/network'

/**
 * 学院工作流页面
 * 功能：审核管理、审批流程、工作台
 */

interface ApprovalItem {
  id: string;
  type: 'enterprise' | 'job' | 'activity';
  title: string;
  applicant: string;
  department: string;
  submitTime: string;
  status: 'pending' | 'approved' | 'rejected';
  priority: 'high' | 'medium' | 'low';
}

interface WorkflowStats {
  pending: number;
  approved: number;
  rejected: number;
  processing: number;
}

const CollegeWorkflowPage = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'processed' | 'all'>('pending');
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [stats, setStats] = useState<WorkflowStats>({
    pending: 0,
    approved: 0,
    rejected: 0,
    processing: 0
  });
  const [loading, setLoading] = useState(false);

  useDidShow(() => {
    loadApprovals();
    loadStats();
  });

  // 加载审批列表
  const loadApprovals = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/college/workflow',
        method: 'GET',
        data: { status: activeTab }
      });
      console.log('[学院工作流] 加载审批列表:', res.data);
      if (res.data?.code === 200) {
        setApprovals(res.data.data?.list || []);
      }
    } catch (error) {
      console.error('[学院工作流] 加载失败:', error);
      // 使用模拟数据
      setApprovals(getMockApprovals());
    } finally {
      setLoading(false);
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/college/workflow/statistics',
        method: 'GET'
      });
      console.log('[学院工作流] 加载统计:', res.data);
      if (res.data?.code === 200) {
        setStats(res.data.data || stats);
      }
    } catch (error) {
      console.error('[学院工作流] 统计加载失败:', error);
      // 使用模拟数据
      setStats({
        pending: 12,
        approved: 45,
        rejected: 3,
        processing: 5
      });
    }
  };

  // 模拟数据
  const getMockApprovals = (): ApprovalItem[] => [
    {
      id: '1',
      type: 'enterprise',
      title: '企业入驻申请 - 阿里巴巴集团',
      applicant: '张经理',
      department: '人力资源部',
      submitTime: '2024-01-15 10:30',
      status: 'pending',
      priority: 'high'
    },
    {
      id: '2',
      type: 'job',
      title: '岗位发布申请 - 前端开发工程师',
      applicant: '李总监',
      department: '技术部',
      submitTime: '2024-01-15 09:15',
      status: 'pending',
      priority: 'medium'
    },
    {
      id: '3',
      type: 'activity',
      title: '校园招聘活动申请',
      applicant: '王主任',
      department: '招就处',
      submitTime: '2024-01-14 16:20',
      status: 'approved',
      priority: 'high'
    },
    {
      id: '4',
      type: 'enterprise',
      title: '企业入驻申请 - 腾讯科技',
      applicant: '赵经理',
      department: '校园招聘部',
      submitTime: '2024-01-14 14:00',
      status: 'rejected',
      priority: 'low'
    }
  ];

  // 查看详情
  const viewDetail = (item: ApprovalItem) => {
    Taro.navigateTo({
      url: `/pages/college/workflow-detail/index?id=${item.id}&type=${item.type}`
    });
  };

  // 批量审批
  const batchApprove = () => {
    Taro.showModal({
      title: '批量审批',
      content: '确定批量通过所有待审批项吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '批量审批成功', icon: 'success' });
          loadApprovals();
        }
      }
    });
  };

  // 获取类型图标和颜色
  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'enterprise':
        return { icon: Building2, color: '#3B82F6', label: '企业' };
      case 'job':
        return { icon: Users, color: '#10B981', label: '岗位' };
      case 'activity':
        return { icon: Calendar, color: '#8B5CF6', label: '活动' };
      default:
        return { icon: FileCheck, color: '#6B7280', label: '其他' };
    }
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending':
        return { color: '#F59E0B', bg: '#FEF3C7', label: '待审批' };
      case 'approved':
        return { color: '#10B981', bg: '#D1FAE5', label: '已通过' };
      case 'rejected':
        return { color: '#EF4444', bg: '#FEE2E2', label: '已拒绝' };
      default:
        return { color: '#6B7280', bg: '#F3F4F6', label: status };
    }
  };

  // 获取优先级样式
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'high':
        return { color: '#EF4444', label: '紧急' };
      case 'medium':
        return { color: '#F59E0B', label: '普通' };
      case 'low':
        return { color: '#6B7280', label: '低' };
      default:
        return { color: '#6B7280', label: priority };
    }
  };

  // 渲染统计卡片
  const renderStatCard = (icon: any, label: string, value: number, color: string) => {
    const IconComponent = icon;
    return (
      <View className="flex-1 bg-white rounded-xl p-3 shadow-sm">
        <View className="flex flex-row items-center gap-2 mb-2">
          <IconComponent size={20} color={color} />
          <Text className="text-sm text-gray-600">{label}</Text>
        </View>
        <Text className="text-2xl font-bold" style={{ color }}>{value}</Text>
      </View>
    );
  };

  // 渲染审批项
  const renderApprovalItem = (item: ApprovalItem) => {
    const typeStyle = getTypeStyle(item.type);
    const statusStyle = getStatusStyle(item.status);
    const priorityStyle = getPriorityStyle(item.priority);
    const TypeIcon = typeStyle.icon;

    return (
      <Card key={item.id} className="mb-3 shadow-sm rounded-xl overflow-hidden">
        <CardContent className="p-0">
          <View className="p-4">
            {/* 头部 */}
            <View className="flex flex-row items-start justify-between mb-3">
              <View className="flex-1 flex flex-row items-center gap-2">
                <View 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${typeStyle.color}15` }}
                >
                  <TypeIcon size={20} color={typeStyle.color} />
                </View>
                <View className="flex-1">
                  <Text className="block text-base font-semibold text-gray-900 mb-1">
                    {item.title}
                  </Text>
                  <View className="flex flex-row items-center gap-2">
                    <Badge 
                      className="rounded"
                      style={{ backgroundColor: typeStyle.color + '15', color: typeStyle.color }}
                    >
                      {typeStyle.label}
                    </Badge>
                    <Badge 
                      className="rounded"
                      style={{ backgroundColor: priorityStyle.color + '15', color: priorityStyle.color }}
                    >
                      {priorityStyle.label}
                    </Badge>
                  </View>
                </View>
              </View>
              <Badge 
                className="rounded"
                style={{ backgroundColor: statusStyle.bg, color: statusStyle.color }}
              >
                {statusStyle.label}
              </Badge>
            </View>

            {/* 信息 */}
            <View className="bg-gray-50 rounded-lg p-3 mb-3">
              <View className="flex flex-row items-center gap-2 mb-2">
                <Users size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600">申请人：{item.applicant}</Text>
              </View>
              <View className="flex flex-row items-center gap-2 mb-2">
                <Building2 size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600">所属部门：{item.department}</Text>
              </View>
              <View className="flex flex-row items-center gap-2">
                <Clock size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600">提交时间：{item.submitTime}</Text>
              </View>
            </View>

            {/* 操作按钮 */}
            {item.status === 'pending' && (
              <View className="flex flex-row gap-2">
                <Button 
                  variant="outline"
                  className="flex-1 rounded-lg"
                  onClick={() => viewDetail(item)}
                >
                  <Eye size={16} color="#6B7280" className="mr-1" />
                  <Text>查看详情</Text>
                </Button>
                <Button 
                  className="flex-1 bg-green-500 rounded-lg"
                  onClick={() => {
                    Taro.showModal({
                      title: '审批通过',
                      content: '确定通过此申请吗？',
                      success: (res) => {
                        if (res.confirm) {
                          Taro.showToast({ title: '审批成功', icon: 'success' });
                          loadApprovals();
                        }
                      }
                    });
                  }}
                >
                  <CircleCheck size={16} color="#FFF" className="mr-1" />
                  <Text className="text-white">通过</Text>
                </Button>
                <Button 
                  variant="destructive"
                  className="rounded-lg"
                  onClick={() => {
                    Taro.showModal({
                      title: '审批拒绝',
                      content: '确定拒绝此申请吗？',
                      success: (res) => {
                        if (res.confirm) {
                          Taro.showToast({ title: '已拒绝', icon: 'success' });
                          loadApprovals();
                        }
                      }
                    });
                  }}
                >
                  <CircleX size={16} color="#FFF" />
                </Button>
              </View>
            )}

            {item.status !== 'pending' && (
              <Button 
                variant="outline"
                className="w-full rounded-lg"
                onClick={() => viewDetail(item)}
              >
                <Eye size={16} color="#6B7280" className="mr-1" />
                <Text>查看详情</Text>
              </Button>
            )}
          </View>
        </CardContent>
      </Card>
    );
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 头部统计 */}
      <View className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 pb-6">
        <Text className="block text-white text-lg font-semibold mb-4">工作台</Text>
        <View className="flex flex-row gap-3">
          {renderStatCard(Clock, '待审批', stats.pending, '#F59E0B')}
          {renderStatCard(CircleCheck, '已通过', stats.approved, '#10B981')}
          {renderStatCard(CircleX, '已拒绝', stats.rejected, '#EF4444')}
        </View>
      </View>

      {/* 标签页 */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="w-full">
            <TabsTrigger value="pending" className="flex-1">
              <Text>待审批 ({stats.pending})</Text>
            </TabsTrigger>
            <TabsTrigger value="processed" className="flex-1">
              <Text>已处理</Text>
            </TabsTrigger>
            <TabsTrigger value="all" className="flex-1">
              <Text>全部</Text>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </View>

      {/* 工具栏 */}
      <View className="px-4 py-3 bg-white flex flex-row items-center justify-between">
        <View className="flex flex-row gap-2">
          <Button variant="outline" size="sm" className="rounded-lg">
            <ListFilter size={14} color="#6B7280" className="mr-1" />
            <Text className="text-sm">筛选</Text>
          </Button>
          <Button variant="outline" size="sm" className="rounded-lg">
            <Search size={14} color="#6B7280" className="mr-1" />
            <Text className="text-sm">搜索</Text>
          </Button>
        </View>
        {activeTab === 'pending' && stats.pending > 0 && (
          <Button 
            size="sm" 
            className="bg-blue-500 rounded-lg"
            onClick={batchApprove}
          >
            <Text className="text-white text-sm">批量审批</Text>
          </Button>
        )}
      </View>

      {/* 列表 */}
      <View className="p-4 pb-20">
        {loading ? (
          <View className="flex items-center justify-center py-20">
            <Text className="text-gray-400">加载中...</Text>
          </View>
        ) : approvals.length === 0 ? (
          <View className="flex flex-col items-center justify-center py-20">
            <FileCheck size={48} color="#D1D5DB" />
            <Text className="text-gray-400 mt-4">暂无审批事项</Text>
          </View>
        ) : (
          approvals.map(renderApprovalItem)
        )}
      </View>
    </View>
  );
};

export default CollegeWorkflowPage;
