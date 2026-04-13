import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh, chooseMessageFile } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  FileText,
  Plus,
  Star,
  Sparkles,
  Pencil,
  Brain,
  Upload,
  Loader,
  ClipboardList,
  TrendingUp
} from 'lucide-react-taro';
import { Network } from '@/network';
import { EmptyState, PageHeader } from '@/components/common';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

/**
 * 简历列表页面 - 清爽浅蓝色风格
 * 支持多简历管理、AI优化建议
 */

// 简历数据类型
interface Resume {
  id: number;
  title: string;
  isDefault: boolean;
  summary?: string;
  aiScore?: number;
  createdAt: string;
  updatedAt: string;
}

const ResumeListPage = () => {
  const [loading, setLoading] = useState(true);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string>('');
  const [uploadLoading, setUploadLoading] = useState(false);

  // 获取简历列表
  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/resumes',
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        setResumes(res.data.data);
      } else {
        setResumes(getMockResumes());
      }
    } catch (error) {
      console.error('获取简历列表失败:', error);
      setResumes(getMockResumes());
    } finally {
      setLoading(false);
    }
  };

  // 模拟数据
  const getMockResumes = (): Resume[] => [
    {
      id: 1,
      title: '前端开发简历',
      isDefault: true,
      summary: '3年React开发经验，熟悉TypeScript和Node.js',
      aiScore: 85,
      createdAt: '2024-03-10',
      updatedAt: '2024-03-15'
    },
    {
      id: 2,
      title: '产品经理简历',
      isDefault: false,
      summary: '专注B端产品，有完整的产品设计经验',
      aiScore: 72,
      createdAt: '2024-03-05',
      updatedAt: '2024-03-12'
    }
  ];

  useEffect(() => {
    fetchResumes();
  }, []);

  // 下拉刷新
  usePullDownRefresh(async () => {
    await fetchResumes();
    Taro.stopPullDownRefresh();
  });

  // 设置默认简历
  const setDefault = async (resumeId: number) => {
    try {
      await Network.request({
        url: `/api/student/resumes/${resumeId}/default`,
        method: 'POST'
      });

      setResumes(resumes.map(r => ({
        ...r,
        isDefault: r.id === resumeId
      })));

      Taro.showToast({
        title: '已设为默认',
        icon: 'success'
      });
    } catch (error) {
      console.error('设置默认失败:', error);
    }
  };

  // AI优化建议
  const getAiOptimize = async (resume: Resume) => {
    setAiLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/resumes/${resume.id}/optimize`,
        method: 'POST',
        data: { targetPosition: resume.title.includes('前端') ? '前端开发' : undefined }
      });

      if (res.data.code === 200 && res.data.data) {
        const suggestions = res.data.data.suggestions;
        if (typeof suggestions === 'string') {
          setAiSuggestions(suggestions);
        } else {
          setAiSuggestions(JSON.stringify(suggestions, null, 2));
        }
      }
    } catch (error) {
      console.error('AI优化失败:', error);
      Taro.showToast({
        title: 'AI分析失败',
        icon: 'error'
      });
    } finally {
      setAiLoading(false);
    }
  };

  // AI简历诊断
  const getAiDiagnose = async (resume: Resume) => {
    setAiLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/resumes/${resume.id}/diagnose`,
        method: 'POST'
      });

      if (res.data.code === 200 && res.data.data) {
        const diagnosis = res.data.data.diagnosis;
        if (typeof diagnosis === 'string') {
          setAiSuggestions(diagnosis);
        } else {
          setAiSuggestions(`评分: ${diagnosis.score || 'N/A'}\n\n${JSON.stringify(diagnosis, null, 2)}`);
        }
      }
    } catch (error) {
      console.error('AI诊断失败:', error);
      Taro.showToast({
        title: 'AI诊断失败',
        icon: 'error'
      });
    } finally {
      setAiLoading(false);
    }
  };

  // 创建新简历
  const createResume = () => {
    Taro.navigateTo({ url: '../resume-edit/index' });
  };

  // 上传简历文件
  const uploadResume = async () => {
    try {
      const result = await chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['pdf', 'doc', 'docx'],
      });

      if (!result.tempFiles || result.tempFiles.length === 0) {
        return;
      }

      const file = result.tempFiles[0];
      
      if (file.size > 10 * 1024 * 1024) {
        Taro.showToast({ title: '文件大小不能超过 10MB', icon: 'none' });
        return;
      }

      setUploadLoading(true);
      Taro.showLoading({ title: '上传解析中...' });

      const uploadRes = await Network.uploadFile({
        url: '/api/student/resumes/upload',
        filePath: file.path,
        name: 'file',
      });

      Taro.hideLoading();

      const resData = JSON.parse(uploadRes.data);

      if (resData.code === 200 && resData.data) {
        Taro.showToast({ title: '上传成功', icon: 'success' });
        await fetchResumes();
      } else {
        Taro.showToast({ title: resData.message || '上传失败', icon: 'none' });
      }
    } catch (error) {
      Taro.hideLoading();
      console.error('上传简历失败:', error);
      Taro.showToast({ title: '上传失败，请重试', icon: 'none' });
    } finally {
      setUploadLoading(false);
    }
  };

  // 编辑简历
  const editResume = (resumeId: number) => {
    Taro.navigateTo({ url: `/pages/resume-edit/index?id=${resumeId}` });
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 页面头部 */}
      <PageHeader
        title="我的简历"
        subtitle={`${resumes.length}份简历`}
        bgStyle="lightBlue"
        showBack={false}
        rightContent={
          <View style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
            <Button
              size="sm"
              className="flex flex-row items-center gap-1 rounded-xl"
              style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
              onClick={uploadResume}
              disabled={uploadLoading}
            >
              <Upload size={16} color="#3B82F6" />
              <Text className="text-sm text-blue-600">上传</Text>
            </Button>
            <Button
              size="sm"
              className="flex flex-row items-center gap-1 rounded-xl"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              onClick={createResume}
            >
              <Plus size={16} color="#FFFFFF" />
              <Text className="text-white text-sm">新建</Text>
            </Button>
          </View>
        }
      />

      {/* 简历列表 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 140px)' }}>
        {/* 快捷功能入口 */}
        <View className="flex flex-row gap-3 mb-4">
          <View 
            className="flex-1 rounded-xl overflow-hidden bg-white"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            onClick={() => Taro.navigateTo({ url: '../applications-enhanced/index' })}
          >
            <View className="p-3">
              <View className="flex flex-row items-center gap-2">
                <View 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                >
                  <ClipboardList size={18} color="#FFFFFF" />
                </View>
                <View className="flex flex-col">
                  <Text className="text-sm font-medium text-gray-800">投递记录</Text>
                  <Text className="text-xs text-gray-500">查看投递进度</Text>
                </View>
              </View>
            </View>
          </View>
          <View 
            className="flex-1 rounded-xl overflow-hidden bg-white"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            onClick={() => Taro.navigateTo({ url: '../data-center/index' })}
          >
            <View className="p-3">
              <View className="flex flex-row items-center gap-2">
                <View 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }}
                >
                  <TrendingUp size={18} color="#FFFFFF" />
                </View>
                <View className="flex flex-col">
                  <Text className="text-sm font-medium text-gray-800">投递报表</Text>
                  <Text className="text-xs text-gray-500">就业数据统计</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {loading ? (
          <View>
            {[1, 2].map((i) => (
              <View 
                key={i} 
                className="mb-3 rounded-2xl p-4 bg-white"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                <Skeleton className="h-5 w-3/4 mb-2 rounded" />
                <Skeleton className="h-4 w-full mb-1 rounded" />
                <Skeleton className="h-4 w-2/3 rounded" />
              </View>
            ))}
          </View>
        ) : resumes.length > 0 ? (
          resumes.map((resume) => (
            <View 
              key={resume.id} 
              className="mb-3 rounded-2xl overflow-hidden bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="p-4">
                <View className="flex flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <View className="flex flex-row items-center gap-2 mb-1">
                      <Text className="text-lg font-semibold text-gray-800">{resume.title}</Text>
                      {resume.isDefault && (
                        <View 
                          className="px-2 py-1 rounded-full"
                          style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                        >
                          <Text className="text-xs text-white">默认</Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-sm text-gray-500 mb-2">{resume.summary}</Text>
                    <Text className="text-xs text-gray-400">更新于 {resume.updatedAt}</Text>
                  </View>

                  {/* AI评分 */}
                  {resume.aiScore && (
                    <View className="flex flex-col items-center ml-3">
                      <View 
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                      >
                        <Text className="text-white text-sm font-bold">{resume.aiScore}</Text>
                      </View>
                      <Text className="text-xs text-gray-400 mt-1">AI评分</Text>
                    </View>
                  )}
                </View>

                {/* 操作按钮 */}
                <View className="flex flex-row gap-2 mt-3 pt-3 border-t border-gray-100">
                  <Button
                    size="sm"
                    className="flex-1 rounded-xl bg-gray-50"
                    onClick={() => editResume(resume.id)}
                  >
                    <Pencil size={14} color="#6B7280" />
                    <Text className="text-gray-600 text-sm ml-1">编辑</Text>
                  </Button>

                  <Button
                    size="sm"
                    className="flex-1 rounded-xl"
                    style={{ background: 'rgba(139,92,246,0.1)' }}
                    onClick={() => getAiOptimize(resume)}
                  >
                    <Sparkles size={14} color="#8B5CF6" />
                    <Text className="text-purple-600 text-sm ml-1">优化</Text>
                  </Button>

                  <Button
                    size="sm"
                    className="flex-1 rounded-xl"
                    style={{ background: 'rgba(59,130,246,0.1)' }}
                    onClick={() => getAiDiagnose(resume)}
                  >
                    <Brain size={14} color="#3B82F6" />
                    <Text className="text-blue-600 text-sm ml-1">诊断</Text>
                  </Button>

                  {!resume.isDefault && (
                    <Button
                      size="sm"
                      className="rounded-xl"
                      style={{ background: 'rgba(245,158,11,0.1)' }}
                      onClick={() => setDefault(resume.id)}
                    >
                      <Star size={14} color="#F59E0B" />
                    </Button>
                  )}
                </View>
              </View>
            </View>
          ))
        ) : (
          <View className="flex flex-col items-center pt-20">
            <EmptyState
              icon={<FileText size={48} color="#9CA3AF" />}
              title="暂无简历"
              description="上传现有简历或创建新简历，开始求职之旅"
            />
            <View style={{ display: 'flex', flexDirection: 'row', gap: '12px' }} className="mt-6 w-full px-4">
              <View style={{ flex: 1 }}>
                <Button
                  className="w-full h-12 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                  onClick={uploadResume}
                  disabled={uploadLoading}
                >
                  {uploadLoading ? (
                    <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
                      <Loader size={16} color="#FFFFFF" className="animate-spin" />
                      <Text className="text-white">上传中</Text>
                    </View>
                  ) : (
                    <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
                      <Upload size={16} color="#FFFFFF" />
                      <Text className="text-white">上传简历</Text>
                    </View>
                  )}
                </Button>
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  className="w-full h-12 rounded-xl bg-white"
                  style={{ border: '1px solid #E5E7EB' }}
                  onClick={createResume}
                >
                  <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
                    <Plus size={16} color="#3B82F6" />
                    <Text className="text-blue-600">创建简历</Text>
                  </View>
                </Button>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* AI建议弹窗 */}
      {aiSuggestions && (
        <Dialog open={!!aiSuggestions} onOpenChange={() => setAiSuggestions('')}>
          <DialogContent className="max-w-[90vw] max-h-[70vh]">
            <DialogHeader>
              <DialogTitle className="flex flex-row items-center gap-2">
                <Sparkles size={20} color="#8B5CF6" />
                <Text>AI优化建议</Text>
              </DialogTitle>
            </DialogHeader>
            <ScrollView scrollY className="py-4 max-h-[50vh]">
              <Text className="text-sm text-gray-700 whitespace-pre-wrap">{aiSuggestions}</Text>
            </ScrollView>
            <DialogFooter>
              <Button onClick={() => setAiSuggestions('')}>关闭</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* 加载中提示 */}
      {aiLoading && (
        <View className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <View 
            className="rounded-2xl p-6 flex flex-col items-center bg-white"
            style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
          >
            <Sparkles size={32} color="#3B82F6" className="animate-pulse" />
            <Text className="mt-3 text-gray-600">AI正在分析中...</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default ResumeListPage;
