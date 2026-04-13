import { View, Text, ScrollView, Textarea, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Bell,
  Plus,
  RefreshCw,
  Send,
  Users,
  Building2,
  GraduationCap,
  Clock,
  ChevronRight,
  Calendar,
  Target,
  FileText,
  X
} from 'lucide-react-taro';

/**
 * 招就处 - 通知发布页
 * 功能：发布招聘会通知、精准推送、通知记录管理
 */

// 通知状态
type NoticeStatus = 'draft' | 'pending' | 'sent' | 'scheduled';

// 通知类型
type NoticeType = 'jobfair' | 'deadline' | 'update' | 'alert';

// 通知对象
interface NoticeTarget {
  type: 'student' | 'enterprise' | 'college' | 'all';
  label: string;
  icon: any;
  count: number;
}

// 通知记录
interface Notice {
  id: number;
  title: string;
  content: string;
  type: NoticeType;
  status: NoticeStatus;
  targets: NoticeTarget[];
  sendTime?: string;
  scheduledTime?: string;
  createTime: string;
  readCount: number;
  totalCount: number;
  creator: string;
}

// 状态配置
const statusConfig: Record<NoticeStatus, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-gray-50 text-gray-600' },
  pending: { label: '待发送', className: 'bg-amber-50 text-amber-600' },
  sent: { label: '已发送', className: 'bg-green-50 text-green-600' },
  scheduled: { label: '已定时', className: 'bg-blue-50 text-blue-600' },
};

// 类型配置
const typeConfig: Record<NoticeType, { label: string; className: string; icon: any }> = {
  jobfair: { label: '招聘会通知', className: 'bg-blue-50 text-blue-600', icon: Calendar },
  deadline: { label: '截止提醒', className: 'bg-red-50 text-red-600', icon: Clock },
  update: { label: '更新公告', className: 'bg-green-50 text-green-600', icon: FileText },
  alert: { label: '重要提醒', className: 'bg-amber-50 text-amber-600', icon: Target },
};

// 模拟数据
const generateMockNotices = (): Notice[] => [
  {
    id: 1, title: '2024春季校园招聘会即将开始', 
    content: '2024年春季校园招聘会将于3月20日在体育馆举行，请同学们准时参加。',
    type: 'jobfair', status: 'sent', 
    targets: [{ type: 'student', label: '全体学生', icon: GraduationCap, count: 12000 }],
    sendTime: '03-15 10:00', createTime: '03-15 09:30',
    readCount: 8500, totalCount: 12000, creator: '张老师'
  },
  {
    id: 2, title: '企业报名截止提醒',
    content: '春季招聘会企业报名将于3月18日截止，请各企业尽快完成报名。',
    type: 'deadline', status: 'sent',
    targets: [{ type: 'enterprise', label: '已报名企业', icon: Building2, count: 150 }],
    sendTime: '03-14 15:00', createTime: '03-14 14:00',
    readCount: 145, totalCount: 150, creator: '李老师'
  },
  {
    id: 3, title: '简历投递系统更新公告',
    content: '简历投递系统已升级，新增AI简历优化功能，欢迎使用。',
    type: 'update', status: 'scheduled',
    targets: [
      { type: 'student', label: '全体学生', icon: GraduationCap, count: 12000 },
      { type: 'enterprise', label: '全部企业', icon: Building2, count: 200 }
    ],
    scheduledTime: '03-20 09:00', createTime: '03-15 11:00',
    readCount: 0, totalCount: 12200, creator: '王老师'
  },
  {
    id: 4, title: '关于调整招聘会展位安排的通知',
    content: '因场馆调整，部分展位位置有所变动，请相关企业注意查看最新展位安排。',
    type: 'alert', status: 'draft',
    targets: [{ type: 'enterprise', label: '相关企业', icon: Building2, count: 30 }],
    createTime: '03-15 14:00',
    readCount: 0, totalCount: 30, creator: '张老师'
  },
];

const NoticePublishPage = memo(() => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<NoticeStatus | 'all'>('all');
  const [typeFilter] = useState<NoticeType | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    type: 'jobfair' as NoticeType,
    targets: [] as NoticeTarget[],
    scheduledTime: '',
  });

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({ url: '/api/admin/notices' });
      // setNotices(res.data.data || []);
      
      setNotices(generateMockNotices());
    } catch (error) {
      console.error('加载通知数据失败:', error);
      setNotices(generateMockNotices());
    } finally {
      setLoading(false);
    }
  }, []);

  // 统计数据
  const stats = useMemo(() => ({
    total: notices.length,
    sent: notices.filter(n => n.status === 'sent').length,
    scheduled: notices.filter(n => n.status === 'scheduled').length,
    draft: notices.filter(n => n.status === 'draft').length,
  }), [notices]);

  // 筛选后的通知
  const filteredNotices = useMemo(() => {
    let result = notices;
    if (statusFilter !== 'all') {
      result = result.filter(n => n.status === statusFilter);
    }
    if (typeFilter !== 'all') {
      result = result.filter(n => n.type === typeFilter);
    }
    return result;
  }, [notices, statusFilter, typeFilter]);

  // 发送通知
  const handleSend = useCallback((id: number) => {
    Taro.showModal({
      title: '确认发送',
      content: '确定要立即发送此通知吗？',
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用后端API
          setNotices(prev => prev.map(n => 
            n.id === id ? { ...n, status: 'sent' as NoticeStatus, sendTime: '刚刚' } : n
          ));
          Taro.showToast({ title: '发送成功', icon: 'success' });
        }
      }
    });
  }, []);

  // 取消定时
  const handleCancelSchedule = useCallback((id: number) => {
    Taro.showModal({
      title: '取消定时发送',
      content: '确定要取消定时发送吗？',
      success: (res) => {
        if (res.confirm) {
          setNotices(prev => prev.map(n => 
            n.id === id ? { ...n, status: 'draft' as NoticeStatus, scheduledTime: undefined } : n
          ));
          Taro.showToast({ title: '已取消', icon: 'success' });
        }
      }
    });
  }, []);

  // 删除通知
  const handleDelete = useCallback((id: number) => {
    Taro.showModal({
      title: '删除通知',
      content: '确定要删除此通知吗？',
      success: (res) => {
        if (res.confirm) {
          setNotices(prev => prev.filter(n => n.id !== id));
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  }, []);

  // 创建通知
  const handleCreateNotice = useCallback(() => {
    if (!newNotice.title.trim()) {
      Taro.showToast({ title: '请输入通知标题', icon: 'none' });
      return;
    }
    if (!newNotice.content.trim()) {
      Taro.showToast({ title: '请输入通知内容', icon: 'none' });
      return;
    }
    if (newNotice.targets.length === 0) {
      Taro.showToast({ title: '请选择通知对象', icon: 'none' });
      return;
    }

    // TODO: 调用后端API
    const notice: Notice = {
      id: Date.now(),
      title: newNotice.title,
      content: newNotice.content,
      type: newNotice.type,
      status: newNotice.scheduledTime ? 'scheduled' : 'sent',
      targets: newNotice.targets,
      sendTime: newNotice.scheduledTime ? undefined : '刚刚',
      scheduledTime: newNotice.scheduledTime || undefined,
      createTime: '刚刚',
      readCount: 0,
      totalCount: newNotice.targets.reduce((sum, t) => sum + t.count, 0),
      creator: '当前管理员',
    };

    setNotices(prev => [notice, ...prev]);
    setShowCreateModal(false);
    setNewNotice({
      title: '',
      content: '',
      type: 'jobfair',
      targets: [],
      scheduledTime: '',
    });
    Taro.showToast({ title: '创建成功', icon: 'success' });
  }, [newNotice]);

  // 查看详情
  const handleViewDetail = useCallback((notice: Notice) => {
    Taro.showModal({
      title: notice.title,
      content: `${notice.content}\n\n发送对象：${notice.targets.map(t => t.label).join('、')}\n阅读量：${notice.readCount}/${notice.totalCount}\n创建人：${notice.creator}`,
      showCancel: false,
    });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#374151" />
          <View className="flex flex-row items-center gap-2">
            <Bell size={20} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">通知发布</Text>
          </View>
        </View>
        <View className="flex flex-row gap-2">
          <View
            className="p-2 rounded-full bg-gray-100"
            onClick={loadData}
          >
            <RefreshCw size={16} color="#6B7280" />
          </View>
          <Button size="sm" className="bg-blue-500 text-white" onClick={() => setShowCreateModal(true)}>
            <Plus size={14} color="#FFFFFF" />
            <Text className="text-white text-xs ml-1">发通知</Text>
          </Button>
        </View>
      </View>

      {/* 筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2 mb-2">
          <Badge
            className={`rounded-full ${statusFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('all')}
          >
            全部({stats.total})
          </Badge>
          <Badge
            className={`rounded-full ${statusFilter === 'sent' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('sent')}
          >
            已发送({stats.sent})
          </Badge>
          <Badge
            className={`rounded-full ${statusFilter === 'scheduled' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('scheduled')}
          >
            已定时({stats.scheduled})
          </Badge>
          <Badge
            className={`rounded-full ${statusFilter === 'draft' ? 'bg-gray-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('draft')}
          >
            草稿({stats.draft})
          </Badge>
        </View>
      </View>

      {/* 通知列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredNotices.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-20">
              <Bell size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无通知记录</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredNotices.map(notice => {
                const statusInfo = statusConfig[notice.status];
                const typeInfo = typeConfig[notice.type];
                const readRate = notice.totalCount > 0 
                  ? Math.round(notice.readCount / notice.totalCount * 100) 
                  : 0;

                return (
                  <View key={notice.id} className="bg-white rounded-2xl p-4 shadow-sm">
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-2">
                        <typeInfo.icon size={16} color="#2563EB" />
                        <Badge className={typeInfo.className}>{typeInfo.label}</Badge>
                      </View>
                      <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                    </View>

                    {/* 标题 */}
                    <Text className="text-base font-semibold text-gray-900 mb-2">{notice.title}</Text>

                    {/* 内容预览 */}
                    <Text className="text-sm text-gray-500 mb-3 line-clamp-2">{notice.content}</Text>

                    {/* 目标对象 */}
                    <View className="flex flex-row flex-wrap gap-1 mb-3">
                      {notice.targets.map((target, i) => (
                        <View key={i} className="flex flex-row items-center gap-1 px-2 py-1 bg-blue-50 rounded">
                          <target.icon size={10} color="#2563EB" />
                          <Text className="text-xs text-blue-600">{target.label}({target.count})</Text>
                        </View>
                      ))}
                    </View>

                    {/* 时间和阅读率 */}
                    <View className="flex flex-row items-center justify-between mb-3 pt-3 border-t border-gray-100">
                      <View className="flex flex-row items-center gap-2">
                        <Clock size={12} color="#6B7280" />
                        <Text className="text-xs text-gray-500">
                          {notice.sendTime || notice.scheduledTime || notice.createTime}
                        </Text>
                      </View>
                      {notice.status === 'sent' && (
                        <Text className="text-xs text-gray-500">阅读率 {readRate}%</Text>
                      )}
                    </View>

                    {/* 操作按钮 */}
                    <View className="flex flex-row gap-2">
                      {notice.status === 'draft' && (
                        <>
                          <View
                            className="flex-1 py-2 rounded-xl bg-gray-100 flex items-center justify-center"
                            onClick={() => handleDelete(notice.id)}
                          >
                            <X size={14} color="#6B7280" />
                            <Text className="text-sm text-gray-600 ml-1">删除</Text>
                          </View>
                          <View
                            className="flex-1 py-2 rounded-xl bg-blue-500 flex items-center justify-center"
                            onClick={() => handleSend(notice.id)}
                          >
                            <Send size={14} color="#FFFFFF" />
                            <Text className="text-sm text-white ml-1">发送</Text>
                          </View>
                        </>
                      )}
                      {notice.status === 'scheduled' && (
                        <>
                          <View
                            className="flex-1 py-2 rounded-xl bg-gray-100 flex items-center justify-center"
                            onClick={() => handleCancelSchedule(notice.id)}
                          >
                            <X size={14} color="#6B7280" />
                            <Text className="text-sm text-gray-600 ml-1">取消定时</Text>
                          </View>
                          <View
                            className="py-2 px-4 rounded-xl bg-blue-50 flex items-center justify-center"
                            onClick={() => handleViewDetail(notice)}
                          >
                            <Text className="text-sm text-blue-600">详情</Text>
                          </View>
                        </>
                      )}
                      {notice.status === 'sent' && (
                        <View
                          className="flex-1 py-2 rounded-xl bg-gray-100 flex items-center justify-center"
                          onClick={() => handleViewDetail(notice)}
                        >
                          <Text className="text-sm text-gray-600">查看详情</Text>
                          <ChevronRight size={14} color="#6B7280" />
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 创建通知弹窗 */}
      {showCreateModal && (
        <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <View className="w-[90%] bg-white rounded-2xl p-4 max-h-[80vh] overflow-y-auto">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold">发布新通知</Text>
              <View onClick={() => setShowCreateModal(false)}>
                <X size={20} color="#6B7280" />
              </View>
            </View>

            {/* 通知类型 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">通知类型</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {(Object.keys(typeConfig) as NoticeType[]).map(type => {
                  const info = typeConfig[type];
                  return (
                    <Badge
                      key={type}
                      className={`rounded-full ${newNotice.type === type ? info.className : 'bg-gray-100 text-gray-600'}`}
                      onClick={() => setNewNotice(prev => ({ ...prev, type }))}
                    >
                      {info.label}
                    </Badge>
                  );
                })}
              </View>
            </View>

            {/* 标题 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">通知标题</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3">
                <Input
                  className="w-full bg-transparent"
                  placeholder="请输入通知标题"
                  value={newNotice.title}
                  onInput={(e) => setNewNotice(prev => ({ ...prev, title: e.detail.value }))}
                />
              </View>
            </View>

            {/* 内容 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">通知内容</Text>
              <View className="bg-gray-50 rounded-xl p-4">
                <Textarea
                  className="w-full bg-transparent"
                  placeholder="请输入通知内容..."
                  value={newNotice.content}
                  onInput={(e) => setNewNotice(prev => ({ ...prev, content: e.detail.value }))}
                  maxlength={500}
                  style={{ minHeight: '100px' }}
                />
              </View>
            </View>

            {/* 发送对象 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">发送对象</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {[
                  { type: 'student', label: '全体学生', icon: GraduationCap, count: 12000 },
                  { type: 'enterprise', label: '全部企业', icon: Building2, count: 200 },
                  { type: 'college', label: '各学院', icon: Users, count: 15 },
                  { type: 'all', label: '全体用户', icon: Users, count: 12215 },
                ].map(target => {
                  const isSelected = newNotice.targets.some(t => t.type === target.type);
                  return (
                    <Badge
                      key={target.type}
                      className={`rounded-full ${isSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                      onClick={() => {
                        setNewNotice(prev => ({
                          ...prev,
                          targets: isSelected
                            ? prev.targets.filter(t => t.type !== target.type)
                            : [...prev.targets, target as NoticeTarget]
                        }));
                      }}
                    >
                      {target.label}
                    </Badge>
                  );
                })}
              </View>
            </View>

            {/* 定时发送 */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">定时发送（可选）</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3">
                <Input
                  className="w-full bg-transparent"
                  placeholder="如：2024-03-20 09:00"
                  value={newNotice.scheduledTime}
                  onInput={(e) => setNewNotice(prev => ({ ...prev, scheduledTime: e.detail.value }))}
                />
              </View>
            </View>

            {/* 提交按钮 */}
            <View className="flex flex-row gap-3">
              <Button className="flex-1 bg-gray-100 text-gray-700" onClick={() => setShowCreateModal(false)}>
                取消
              </Button>
              <Button className="flex-1 bg-blue-500 text-white" onClick={handleCreateNotice}>
                {newNotice.scheduledTime ? '定时发送' : '立即发送'}
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
});

NoticePublishPage.displayName = 'NoticePublishPage';

export default NoticePublishPage;
