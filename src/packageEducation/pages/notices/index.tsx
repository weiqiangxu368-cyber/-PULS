import { View, Text, ScrollView, Input, Textarea, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Bell,
  Plus,
  ChevronRight,
  FileText,
  RefreshCw,
  X,
  Send
} from 'lucide-react-taro';
import EducationTabbar from '@/components/education-tabbar';
import { educationApi, type Notice } from '@/services/education';

/**
 * 教育厅 - 通知公告页
 * 功能：通知列表、发布通知、通知详情
 */

const NoticesPage = () => {
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [total, setTotal] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [showPublishModal, setShowPublishModal] = useState(false);
  
  // 发布表单
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formType, setFormType] = useState(0);
  const [formTarget, setFormTarget] = useState(0);
  const [publishing, setPublishing] = useState(false);

  const tabs = ['全部', '已发布', '草稿'];
  const typeOptions = ['工作通知', '政策文件'];
  const targetOptions = ['全部高校', '本科院校', '专科院校'];
  const targetValueMap: Record<number, 'all' | 'university' | 'college'> = {
    0: 'all',
    1: 'university',
    2: 'college',
  };

  // 加载通知列表
  const loadNotices = useCallback(async (pageNum: number = 1) => {
    try {
      setLoading(true);
      const status = activeTab === 1 ? 'published' : activeTab === 2 ? 'draft' : undefined;
      
      const result = await educationApi.getNotices({
        status,
        page: pageNum,
        pageSize: 10,
      });

      setNotices(result.list);
      setTotal(result.total);
    } catch (error) {
      console.error('加载通知列表失败:', error);
      Taro.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadNotices(1);
  }, [loadNotices]);

  const handleBack = () => {
    Taro.navigateBack();
  };

  // 打开发布弹窗
  const handleCreateNotice = () => {
    setShowPublishModal(true);
    setFormTitle('');
    setFormContent('');
    setFormType(0);
  };

  // 关闭发布弹窗
  const handleCloseModal = () => {
    setShowPublishModal(false);
  };

  // 发布通知
  const handlePublish = async () => {
    if (!formTitle.trim()) {
      Taro.showToast({ title: '请输入通知标题', icon: 'none' });
      return;
    }
    if (!formContent.trim()) {
      Taro.showToast({ title: '请输入通知内容', icon: 'none' });
      return;
    }

    try {
      setPublishing(true);
      await educationApi.createNotice({
        title: formTitle.trim(),
        content: formContent.trim(),
        type: formType === 1 ? 'policy' : 'notice',
        targetType: targetValueMap[formTarget],
        publishNow: true,
      });

      Taro.showToast({ title: '发布成功', icon: 'success' });
      setShowPublishModal(false);
      loadNotices(1);
    } catch (error) {
      console.error('发布通知失败:', error);
      Taro.showToast({ title: '发布失败，请重试', icon: 'none' });
    } finally {
      setPublishing(false);
    }
  };

  // 查看通知详情
  const handleNoticeDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/education/notice-detail/index?id=${id}` });
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    const map: Record<string, string> = {
      published: 'bg-green-50 text-green-600',
      draft: 'bg-amber-50 text-amber-600',
      archived: 'bg-gray-50 text-gray-600',
    };
    return map[status] || 'bg-gray-50 text-gray-600';
  };

  // 获取状态文本
  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      published: '已发布',
      draft: '草稿',
      archived: '已归档',
    };
    return map[status] || status;
  };

  // 统计数据
  const publishedCount = notices.filter(n => n.status === 'published').length;
  const draftCount = notices.filter(n => n.status === 'draft').length;

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部区域 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6">
        <View className="flex flex-row items-center justify-between mb-4">
          <View className="flex flex-row items-center gap-3">
            <View onClick={handleBack}>
              <ArrowLeft size={24} color="#FFFFFF" />
            </View>
            <Text className="text-lg font-semibold text-white">通知公告</Text>
          </View>
          <View 
            className="flex flex-row items-center gap-1 px-3 py-1 bg-white bg-opacity-20 rounded-full"
            onClick={handleCreateNotice}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text className="text-sm text-white">发布通知</Text>
          </View>
        </View>

        {/* 统计卡片 */}
        <View className="bg-white rounded-2xl p-4 shadow-lg">
          <View className="flex flex-row justify-between items-center">
            <View className="flex flex-col items-center flex-1">
              <Text className="text-2xl font-bold text-blue-600">{total}</Text>
              <Text className="text-xs text-gray-500">通知总数</Text>
            </View>
            <View className="w-px h-8 bg-gray-200" />
            <View className="flex flex-col items-center flex-1">
              <Text className="text-2xl font-bold text-green-500">{publishedCount}</Text>
              <Text className="text-xs text-gray-500">已发布</Text>
            </View>
            <View className="w-px h-8 bg-gray-200" />
            <View className="flex flex-col items-center flex-1">
              <Text className="text-2xl font-bold text-amber-500">{draftCount}</Text>
              <Text className="text-xs text-gray-500">草稿</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Tab 切换 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <View className="flex flex-row items-center gap-4">
          {tabs.map((tab, index) => (
            <View 
              key={tab} 
              className={`pb-2 ${activeTab === index ? 'border-b-2 border-blue-600' : ''}`}
              onClick={() => setActiveTab(index)}
            >
              <Text className={`text-sm ${activeTab === index ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
                {tab}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* 通知列表 */}
      <ScrollView scrollY className="px-4 pt-4" style={{ height: 'calc(100vh - 280px)' }}>
        {loading ? (
          <View className="flex flex-col items-center justify-center py-16">
            <RefreshCw size={32} color="#2563EB" />
            <Text className="text-sm text-gray-400 mt-3">加载中...</Text>
          </View>
        ) : notices.length > 0 ? (
          <View className="flex flex-col gap-3 pb-20">
            {notices.map((notice) => (
              <Card key={notice.id} className="shadow-sm rounded-2xl" onClick={() => handleNoticeDetail(notice.id)}>
                <CardContent className="p-4">
                  <View className="flex flex-row items-start gap-3">
                    <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                      {notice.type === 'policy' ? (
                        <FileText size={18} color="#2563EB" />
                      ) : (
                        <Bell size={18} color="#2563EB" />
                      )}
                    </View>
                    <View className="flex flex-col gap-2 flex-1">
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-sm font-medium text-gray-900 flex-1 line-clamp-2">{notice.title}</Text>
                      </View>
                      <View className="flex flex-row items-center justify-between">
                        <View className="flex flex-row items-center gap-2">
                          <Badge className={`text-xs rounded-full ${getStatusStyle(notice.status)}`}>
                            {getStatusText(notice.status)}
                          </Badge>
                          <Badge variant="secondary" className="text-xs rounded-full">
                            {notice.type === 'policy' ? '政策文件' : '工作通知'}
                          </Badge>
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-xs text-gray-400">
                            {notice.published_at ? new Date(notice.published_at).toLocaleDateString() : '未发布'}
                          </Text>
                          {notice.status === 'published' && (
                            <Text className="text-xs text-gray-400">{notice.view_count} 阅读</Text>
                          )}
                        </View>
                      </View>
                    </View>
                    <ChevronRight size={20} color="#9CA3AF" />
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        ) : (
          <View className="flex flex-col items-center justify-center py-16">
            <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Bell size={32} color="#9CA3AF" />
            </View>
            <Text className="text-base font-medium text-gray-900 mb-2">暂无通知</Text>
            <Text className="text-sm text-gray-500 text-center mb-4">点击右上角发布通知</Text>
          </View>
        )}
      </ScrollView>

      {/* 发布通知弹窗 */}
      {showPublishModal && (
        <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <View className="w-full bg-white rounded-t-3xl max-h-[80vh]">
            {/* 弹窗头部 */}
            <View className="flex flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
              <View onClick={handleCloseModal}>
                <X size={24} color="#6B7280" />
              </View>
              <Text className="text-lg font-semibold text-gray-900">发布通知</Text>
              <View className="w-6" />
            </View>

            {/* 表单内容 */}
            <ScrollView scrollY className="px-4 py-4" style={{ maxHeight: '60vh' }}>
              {/* 标题 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">通知标题</Text>
                <Input
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm"
                  placeholder="请输入通知标题"
                  value={formTitle}
                  onInput={(e) => setFormTitle(e.detail.value)}
                  maxlength={100}
                />
              </View>

              {/* 类型 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">通知类型</Text>
                <Picker mode="selector" range={typeOptions} value={formType} onChange={(e) => setFormType(Number(e.detail.value))}>
                  <View className="flex flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                    <Text className="text-sm text-gray-900">{typeOptions[formType]}</Text>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </Picker>
              </View>

              {/* 推送目标 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">推送目标</Text>
                <Picker mode="selector" range={targetOptions} value={formTarget} onChange={(e) => setFormTarget(Number(e.detail.value))}>
                  <View className="flex flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                    <Text className="text-sm text-gray-900">{targetOptions[formTarget]}</Text>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </Picker>
                <Text className="text-xs text-gray-400 mt-1">通知将推送给选定的目标高校</Text>
              </View>

              {/* 内容 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">通知内容</Text>
                <View className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <Textarea
                    style={{ width: '100%', minHeight: '150px', backgroundColor: 'transparent' }}
                    placeholder="请输入通知内容..."
                    value={formContent}
                    onInput={(e) => setFormContent(e.detail.value)}
                    maxlength={2000}
                  />
                </View>
                <Text className="text-xs text-gray-400 text-right mt-1">{formContent.length}/2000</Text>
              </View>
            </ScrollView>

            {/* 底部按钮 */}
            <View className="flex flex-row gap-3 px-4 py-4 border-t border-gray-100">
              <Button 
                className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-3"
                onClick={handleCloseModal}
              >
                取消
              </Button>
              <Button 
                className="flex-1 bg-blue-600 text-white rounded-xl py-3 flex flex-row items-center justify-center gap-2"
                onClick={handlePublish}
                disabled={publishing}
              >
                {publishing ? (
                  <RefreshCw size={16} color="#FFFFFF" />
                ) : (
                  <Send size={16} color="#FFFFFF" />
                )}
                <Text className="text-white font-medium">{publishing ? '发布中...' : '立即发布'}</Text>
              </Button>
            </View>
          </View>
        </View>
      )}

      <EducationTabbar current={3} />
    </View>
  );
};

export default NoticesPage;
