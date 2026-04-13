import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  Users,
  TriangleAlert,
  ChevronRight,
  Clock
} from 'lucide-react-taro';

/**
 * 招就处 - 消息详情页面
 * 功能：单条消息详情查看、相关操作
 */

// 消息类型
type MessageType = 'enterprise' | 'jobfair' | 'student' | 'system' | 'alert';

// 消息详情
interface MessageDetail {
  id: number;
  type: MessageType;
  title: string;
  content: string;
  status: 'unread' | 'read';
  time: string;
  date: string;
  priority: 'high' | 'normal' | 'low';
  sender: string;
  relatedInfo?: {
    type: 'enterprise' | 'jobfair' | 'student';
    id: number;
    name: string;
    desc: string;
  };
  actions?: {
    label: string;
    path: string;
  }[];
}

// 类型配置
const typeConfig: Record<MessageType, { label: string; icon: React.ReactNode; color: string }> = {
  enterprise: { 
    label: '企业审核', 
    icon: <Building2 size={20} color="#2563EB" />, 
    color: 'bg-blue-50' 
  },
  jobfair: { 
    label: '招聘会', 
    icon: <Calendar size={20} color="#059669" />, 
    color: 'bg-green-50' 
  },
  student: { 
    label: '学生事务', 
    icon: <Users size={20} color="#7C3AED" />, 
    color: 'bg-purple-50' 
  },
  system: { 
    label: '系统通知', 
    icon: <Bell size={20} color="#6B7280" />, 
    color: 'bg-gray-100' 
  },
  alert: { 
    label: '预警提醒', 
    icon: <TriangleAlert size={20} color="#F59E0B" />, 
    color: 'bg-amber-50' 
  }
};

// 模拟数据
const getMockMessageDetail = (id: number): MessageDetail => {
  const messages: Record<number, MessageDetail> = {
    1: {
      id: 1,
      type: 'enterprise',
      title: '企业入驻申请',
      content: '阿里巴巴集团申请入驻就业服务平台，企业信息如下：\n\n企业名称：阿里巴巴集团\n所属行业：互联网/电子商务\n企业规模：10000人以上\n联系人：张经理\n联系电话：13800138001\n\n请尽快审核企业资质，确认是否通过入驻申请。',
      status: 'unread',
      time: '11:20',
      date: '2024-03-15',
      priority: 'high',
      sender: '系统自动通知',
      relatedInfo: {
        type: 'enterprise',
        id: 1,
        name: '阿里巴巴集团',
        desc: '互联网/电子商务 · 10000人以上'
      },
      actions: [
        { label: '查看企业详情', path: '/packageAdmin/pages/enterprise-detail/index?id=1' },
        { label: '前往审核', path: '/packageAdmin/pages/enterprises/index' }
      ]
    },
    3: {
      id: 3,
      type: 'alert',
      title: '就业率预警',
      content: '材料学院当前就业率为72.2%，低于全校平均水平（79.5%），已触发就业率预警。\n\n详细数据：\n- 毕业生总数：180人\n- 已就业：130人\n- 求职中：30人\n- 未就业：20人\n\n建议措施：\n1. 联系学院就业指导老师，了解困难学生情况\n2. 组织专场招聘会，邀请相关行业企业\n3. 开展就业指导讲座，提升学生求职技能',
      status: 'unread',
      time: '10:30',
      date: '2024-03-14',
      priority: 'high',
      sender: '系统自动监测',
      relatedInfo: {
        type: 'enterprise',
        id: 8,
        name: '材料学院',
        desc: '就业率 72.2% · 预警状态'
      },
      actions: [
        { label: '查看学院详情', path: '/packageAdmin/pages/colleges/index' },
        { label: '发送督导提醒', path: '' }
      ]
    }
  };
  
  return messages[id] || {
    id,
    type: 'system',
    title: '系统通知',
    content: '这是一条系统通知消息的示例内容。',
    status: 'read',
    time: '10:00',
    date: '2024-03-15',
    priority: 'normal',
    sender: '系统管理员'
  };
};

const MessageDetailPage = memo(() => {
  const [message, setMessage] = useState<MessageDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params;
    const id = params?.id ? parseInt(params.id) : 1;
    
    const timer = setTimeout(() => {
      const msg = getMockMessageDetail(id);
      setMessage(msg);
      // 标记为已读
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // 返回上一页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/messages/index' });
    }
  }, []);

  // 执行操作
  const handleAction = useCallback((action: { label: string; path: string }) => {
    if (!action.path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: action.path });
  }, []);

  // 跳转相关页面
  const handleViewRelated = useCallback(() => {
    if (message?.relatedInfo) {
      const pathMap = {
        enterprise: '/packageAdmin/pages/enterprise-detail/index',
        jobfair: '/packageAdmin/pages/jobfair-detail/index',
        student: '/packageAdmin/pages/student-detail/index'
      };
      Taro.navigateTo({ 
        url: `${pathMap[message.relatedInfo.type]}?id=${message.relatedInfo.id}` 
      });
    }
  }, [message?.relatedInfo]);

  if (loading || !message) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const typeInfo = typeConfig[message.type];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">消息详情</Text>
        </View>
        {message.status === 'unread' && (
          <Badge className="bg-blue-50 text-blue-600 rounded-full">未读</Badge>
        )}
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 消息头部 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-start gap-3 mb-4">
                <View className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${typeInfo.color}`}>
                  {typeInfo.icon}
                </View>
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Text className="text-base font-semibold text-gray-900">{message.title}</Text>
                    {message.priority === 'high' && (
                      <Badge className="bg-red-50 text-red-600 rounded-full text-xs">紧急</Badge>
                    )}
                  </View>
                  <Badge className={`${typeInfo.color} rounded-full text-xs`}>
                    {typeInfo.label}
                  </Badge>
                </View>
              </View>

              <View className="flex flex-row items-center gap-4 text-xs text-gray-500">
                <View className="flex flex-row items-center gap-1">
                  <Clock size={12} color="#9CA3AF" />
                  <Text>{message.date} {message.time}</Text>
                </View>
                <Text>发送者：{message.sender}</Text>
              </View>
            </CardContent>
          </Card>

          {/* 消息内容 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-sm text-gray-600 leading-6 whitespace-pre-wrap">
                {message.content}
              </Text>
            </CardContent>
          </Card>

          {/* 相关信息 */}
          {message.relatedInfo && (
            <Card className="mb-4 shadow-sm rounded-2xl" onClick={handleViewRelated}>
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-3">
                    <View className={`w-10 h-10 rounded-xl flex items-center justify-center ${typeInfo.color}`}>
                      {typeInfo.icon}
                    </View>
                    <View>
                      <Text className="text-sm font-medium text-gray-900">{message.relatedInfo.name}</Text>
                      <Text className="text-xs text-gray-500">{message.relatedInfo.desc}</Text>
                    </View>
                  </View>
                  <ChevronRight size={18} color="#9CA3AF" />
                </View>
              </CardContent>
            </Card>
          )}

          {/* 操作按钮 */}
          {message.actions && message.actions.length > 0 && (
            <Card className="mb-4 shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <Text className="text-sm font-medium text-gray-900 mb-3">快捷操作</Text>
                <View className="flex flex-col gap-2">
                  {message.actions.map((action, index) => (
                    <Button
                      key={index}
                      variant={index === 0 ? 'default' : 'outline'}
                      className="w-full"
                      onClick={() => handleAction(action)}
                    >
                      {action.label}
                    </Button>
                  ))}
                </View>
              </CardContent>
            </Card>
          )}

          {/* 底部时间 */}
          <View className="flex flex-row items-center justify-center gap-2 py-4">
            <Text className="text-xs text-gray-400">消息ID: {message.id}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

MessageDetailPage.displayName = 'MessageDetailPage';

export default MessageDetailPage;
