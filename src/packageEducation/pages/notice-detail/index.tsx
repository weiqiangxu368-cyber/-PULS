import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Bell,
  FileText,
  Eye,
  Calendar,
  RefreshCw,
  Trash2,
  Send
} from 'lucide-react-taro';
import { educationApi, type Notice } from '@/services/education';

/**
 * 教育厅 - 通知详情页
 * 功能：查看完整内容、阅读统计、编辑/删除/发布操作
 */

const NoticeDetailPage = () => {
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [operating, setOperating] = useState(false);

  // 获取路由参数并加载数据
  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params;
    if (params?.id) {
      loadNoticeDetail(Number(params.id));
    }
  }, []);

  // 加载通知详情
  const loadNoticeDetail = async (id: number) => {
    try {
      setLoading(true);
      const result = await educationApi.getNoticeDetail(id);
      setNotice(result);
    } catch (error) {
      console.error('加载通知详情失败:', error);
      Taro.showToast({
        title: '加载失败',
        icon: 'none',
      });
    } finally {
      setLoading(false);
    }
  };

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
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

  // 获取目标类型文本
  const getTargetTypeText = (targetType: string) => {
    const map: Record<string, string> = {
      all: '全部高校',
      university: '本科院校',
      college: '专科院校',
    };
    return map[targetType] || targetType;
  };

  // 发布通知（草稿状态）
  const handlePublish = async () => {
    if (!notice) return;

    Taro.showModal({
      title: '确认发布',
      content: '确定要发布此通知吗？发布后将立即推送给目标高校。',
      success: async (res) => {
        if (res.confirm) {
          try {
            setOperating(true);
            await educationApi.updateNotice({
              id: notice.id,
              status: 'published',
            });
            Taro.showToast({ title: '发布成功', icon: 'success' });
            loadNoticeDetail(notice.id);
          } catch (error) {
            Taro.showToast({ title: '发布失败', icon: 'none' });
          } finally {
            setOperating(false);
          }
        }
      },
    });
  };

  // 删除通知
  const handleDelete = async () => {
    if (!notice) return;

    Taro.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除此通知吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            setOperating(true);
            await educationApi.deleteNotice(notice.id);
            Taro.showToast({ title: '删除成功', icon: 'success' });
            setTimeout(() => {
              Taro.navigateBack();
            }, 1500);
          } catch (error) {
            Taro.showToast({ title: '删除失败', icon: 'none' });
          } finally {
            setOperating(false);
          }
        }
      },
    });
  };

  // 加载状态
  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-2">
          <RefreshCw size={32} color="#2563EB" />
          <Text className="text-sm text-gray-500">加载中...</Text>
        </View>
      </View>
    );
  }

  // 无数据状态
  if (!notice) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-3">
          <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
            <Bell size={32} color="#9CA3AF" />
          </View>
          <Text className="text-base text-gray-900 font-medium">通知不存在</Text>
          <Button className="bg-blue-600 text-white rounded-lg px-6 py-2" onClick={handleBack}>
            返回列表
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <View className="flex flex-row items-center justify-between">
          <View onClick={handleBack} className="flex flex-row items-center gap-2">
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-sm text-gray-700">返回</Text>
          </View>
          <Text className="text-lg font-semibold text-gray-900">通知详情</Text>
          <View className="w-12" />
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 56px)' }}>
        {/* 标题卡片 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-col gap-3">
              {/* 标题 */}
              <Text className="text-xl font-bold text-gray-900 leading-relaxed">
                {notice.title}
              </Text>
              
              {/* 标签 */}
              <View className="flex flex-row items-center gap-2 flex-wrap">
                <Badge className={`text-xs rounded-full ${getStatusStyle(notice.status)}`}>
                  {getStatusText(notice.status)}
                </Badge>
                <Badge variant="secondary" className="text-xs rounded-full">
                  {notice.type === 'policy' ? '政策文件' : '工作通知'}
                </Badge>
                <Badge variant="outline" className="text-xs rounded-full">
                  {getTargetTypeText(notice.target_type)}
                </Badge>
              </View>

              {/* 元信息 */}
              <View className="flex flex-row items-center gap-4 pt-2 border-t border-gray-100">
                <View className="flex flex-row items-center gap-1">
                  <Eye size={14} color="#9CA3AF" />
                  <Text className="text-xs text-gray-500">{notice.view_count} 次阅读</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Calendar size={14} color="#9CA3AF" />
                  <Text className="text-xs text-gray-500">
                    {notice.published_at 
                      ? new Date(notice.published_at).toLocaleString('zh-CN')
                      : '未发布'}
                  </Text>
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 发布者信息 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                {notice.type === 'policy' ? (
                  <FileText size={20} color="#2563EB" />
                ) : (
                  <Bell size={20} color="#2563EB" />
                )}
              </View>
              <View className="flex flex-col gap-1">
                <Text className="text-sm font-medium text-gray-900">{notice.publisher_name}</Text>
                <Text className="text-xs text-gray-500">发布者</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 通知内容 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <Text className="text-sm font-medium text-gray-700 mb-3">通知内容</Text>
            <Text className="text-base text-gray-900 leading-relaxed whitespace-pre-wrap">
              {notice.content}
            </Text>
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        <View className="flex flex-col gap-3 pb-8">
          {/* 草稿状态：显示发布按钮 */}
          {notice.status === 'draft' && (
            <Button 
              className="w-full bg-blue-600 text-white rounded-xl py-3 flex flex-row items-center justify-center gap-2"
              onClick={handlePublish}
              disabled={operating}
            >
              <Send size={18} color="#FFFFFF" />
              <Text className="text-white font-medium">发布通知</Text>
            </Button>
          )}

          {/* 操作按钮组 */}
          <View className="flex flex-row gap-3">
            <Button 
              className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-3 flex flex-row items-center justify-center gap-2"
              onClick={handleDelete}
              disabled={operating}
            >
              <Trash2 size={18} color="#EF4444" />
              <Text className="text-red-500 font-medium">删除</Text>
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default NoticeDetailPage;
