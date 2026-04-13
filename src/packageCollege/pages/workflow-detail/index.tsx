import { useState } from 'react'
import { View, Text, Textarea } from '@tarojs/components'
import Taro, { useRouter, useDidShow } from '@tarojs/taro'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  FileCheck, Clock, CircleCheck, CircleX, Users, Building2, 
  Calendar
} from 'lucide-react-taro'
import { Network } from '@/network'

/**
 * 审批详情页面
 */

interface ApprovalDetail {
  id: string;
  type: 'enterprise' | 'job' | 'activity';
  title: string;
  applicant: string;
  department: string;
  submitTime: string;
  status: 'pending' | 'approved' | 'rejected';
  priority: 'high' | 'medium' | 'low';
  content: string;
  attachments: string[];
  approvalHistory: {
    user: string;
    action: string;
    time: string;
    comment: string;
  }[];
}

const WorkflowDetailPage = () => {
  const router = useRouter();
  const { id, type } = router.params;
  const [detail, setDetail] = useState<ApprovalDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');

  useDidShow(() => {
    if (id) {
      loadDetail(id);
    }
  });

  // 加载详情
  const loadDetail = async (approvalId: string) => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/college/workflow/${approvalId}`,
        method: 'GET'
      });
      console.log('[审批详情] 加载:', res.data);
      if (res.data?.code === 200) {
        setDetail(res.data.data);
      }
    } catch (error) {
      console.error('[审批详情] 加载失败:', error);
      // 使用模拟数据
      setDetail({
        id: approvalId,
        type: (type as any) || 'enterprise',
        title: '企业入驻申请 - 阿里巴巴集团',
        applicant: '张经理',
        department: '人力资源部',
        submitTime: '2024-01-15 10:30',
        status: 'pending',
        priority: 'high',
        content: '申请入驻高校就业服务平台，开展校园招聘活动。企业规模：10000人以上，行业：互联网/电子商务，年招聘需求：500+人。',
        attachments: ['企业营业执照.pdf', '招聘计划书.docx'],
        approvalHistory: [
          {
            user: '系统',
            action: '提交申请',
            time: '2024-01-15 10:30',
            comment: '企业入驻申请已提交'
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // 审批操作
  const handleApproval = (action: 'approve' | 'reject') => {
    if (!comment.trim() && action === 'reject') {
      Taro.showToast({ title: '请填写拒绝理由', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: action === 'approve' ? '审批通过' : '审批拒绝',
      content: `确定${action === 'approve' ? '通过' : '拒绝'}此申请吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const response = await Network.request({
              url: '/api/college/workflow/approve',
              method: 'POST',
              data: { workflowId: Number(id), approve: action === 'approve', comment }
            });
            console.log('[审批操作]', response.data);
            if (response.data?.code === 200) {
              Taro.showToast({ 
                title: action === 'approve' ? '审批通过' : '已拒绝', 
                icon: 'success' 
              });
              setTimeout(() => {
                Taro.navigateBack();
              }, 1500);
            }
          } catch (error) {
            console.error('[审批操作] 失败:', error);
            Taro.showToast({ title: '操作失败', icon: 'error' });
          }
        }
      }
    });
  };

  // 获取类型样式
  const getTypeStyle = (itemType: string) => {
    switch (itemType) {
      case 'enterprise':
        return { icon: Building2, color: '#3B82F6', label: '企业入驻' };
      case 'job':
        return { icon: Users, color: '#10B981', label: '岗位发布' };
      case 'activity':
        return { icon: Calendar, color: '#8B5CF6', label: '招聘活动' };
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

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (!detail) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">审批不存在</Text>
      </View>
    );
  }

  const typeStyle = getTypeStyle(detail.type);
  const statusStyle = getStatusStyle(detail.status);
  const TypeIcon = typeStyle.icon;

  return (
    <View className="min-h-screen bg-gray-50 pb-24">
      {/* 头部 */}
      <View className="bg-white p-4 border-b border-gray-100">
        <View className="flex flex-row items-center gap-3 mb-3">
          <View 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${typeStyle.color}15` }}
          >
            <TypeIcon size={24} color={typeStyle.color} />
          </View>
          <View className="flex-1">
            <Text className="block text-lg font-semibold text-gray-900 mb-1">
              {detail.title}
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
                style={{ backgroundColor: statusStyle.bg, color: statusStyle.color }}
              >
                {statusStyle.label}
              </Badge>
            </View>
          </View>
        </View>
      </View>

      {/* 基本信息 */}
      <Card className="mx-4 mt-4 shadow-sm rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-3">
            <View className="flex flex-row items-center gap-2">
              <Users size={16} color="#6B7280" />
              <Text className="text-sm text-gray-600">申请人：</Text>
              <Text className="text-sm text-gray-900">{detail.applicant}</Text>
            </View>
            <View className="flex flex-row items-center gap-2">
              <Building2 size={16} color="#6B7280" />
              <Text className="text-sm text-gray-600">所属部门：</Text>
              <Text className="text-sm text-gray-900">{detail.department}</Text>
            </View>
            <View className="flex flex-row items-center gap-2">
              <Clock size={16} color="#6B7280" />
              <Text className="text-sm text-gray-600">提交时间：</Text>
              <Text className="text-sm text-gray-900">{detail.submitTime}</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 申请内容 */}
      <Card className="mx-4 mt-4 shadow-sm rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">申请内容</CardTitle>
        </CardHeader>
        <CardContent>
          <Text className="text-sm text-gray-700 leading-6">{detail.content}</Text>
          
          {detail.attachments.length > 0 && (
            <View className="mt-4 pt-4 border-t border-gray-100">
              <Text className="text-sm text-gray-600 mb-2">附件：</Text>
              {detail.attachments.map((file, idx) => (
                <View 
                  key={idx}
                  className="flex flex-row items-center gap-2 bg-gray-50 rounded-lg p-3 mb-2"
                >
                  <FileCheck size={16} color="#3B82F6" />
                  <Text className="text-sm text-blue-600">{file}</Text>
                </View>
              ))}
            </View>
          )}
        </CardContent>
      </Card>

      {/* 审批历史 */}
      <Card className="mx-4 mt-4 shadow-sm rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">审批历史</CardTitle>
        </CardHeader>
        <CardContent>
          {detail.approvalHistory.map((item, idx) => (
            <View 
              key={idx}
              className="flex flex-row items-start gap-3 pb-3 mb-3 border-b border-gray-100 last:border-0"
            >
              <View className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                <Users size={14} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <View className="flex flex-row items-center gap-2 mb-1">
                  <Text className="text-sm font-medium text-gray-900">{item.user}</Text>
                  <Text className="text-xs text-gray-500">{item.time}</Text>
                </View>
                <Text className="text-sm text-gray-600">{item.comment}</Text>
              </View>
            </View>
          ))}
        </CardContent>
      </Card>

      {/* 审批意见 */}
      {detail.status === 'pending' && (
        <Card className="mx-4 mt-4 shadow-sm rounded-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">审批意见</CardTitle>
          </CardHeader>
          <CardContent>
            <View className="bg-gray-50 rounded-xl p-3">
              <Textarea
                style={{ width: '100%', minHeight: '80px', backgroundColor: 'transparent' }}
                placeholder="请输入审批意见（拒绝时必填）..."
                maxlength={500}
                value={comment}
                onInput={(e) => setComment(e.detail.value)}
              />
            </View>
          </CardContent>
        </Card>
      )}

      {/* 底部操作栏 */}
      {detail.status === 'pending' && (
        <View 
          className="fixed left-0 right-0 bg-white border-t border-gray-100 p-4 flex flex-row gap-3"
          style={{ bottom: 0 }}
        >
          <Button 
            variant="outline"
            className="flex-1 rounded-xl"
            onClick={() => handleApproval('reject')}
          >
            <CircleX size={18} color="#EF4444" className="mr-2" />
            <Text className="text-red-500">拒绝</Text>
          </Button>
          <Button 
            className="flex-1 bg-green-500 rounded-xl"
            onClick={() => handleApproval('approve')}
          >
            <CircleCheck size={18} color="#FFF" className="mr-2" />
            <Text className="text-white">通过</Text>
          </Button>
        </View>
      )}
    </View>
  );
};

export default WorkflowDetailPage;
