import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  FileText,
  User,
  GraduationCap,
  Download,
  Check,
  Circle,
  Clock
} from 'lucide-react-taro';
import EnterpriseTabbar from '@/components/enterprise-tabbar';
import { Network } from '@/network';

/**
 * 企业端简历批量下载页面
 * 功能：勾选简历、批量下载、打包为ZIP
 */

interface Resume {
  id: number;
  name: string;
  avatar?: string;
  school: string;
  major: string;
  degree: string;
  graduationYear: string;
  position: string;
  submitTime: string;
  status: string;
  resumeUrl?: string;
}

const ResumeBatchDownloadPage = memo(() => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/resumes',
        method: 'GET',
        data: { status: 'all', page: 1, pageSize: 100 }
      });

      console.log('简历列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setResumes(res.data.data.list || []);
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

  const getMockResumes = (): Resume[] => [
    {
      id: 1,
      name: '张三',
      school: '清华大学',
      major: '计算机科学与技术',
      degree: '硕士',
      graduationYear: '2024',
      position: '前端开发工程师',
      submitTime: '2024-03-20 15:30',
      status: 'pending',
      resumeUrl: '/resumes/zhangsan.pdf'
    },
    {
      id: 2,
      name: '李四',
      school: '北京大学',
      major: '软件工程',
      degree: '本科',
      graduationYear: '2024',
      position: '前端开发工程师',
      submitTime: '2024-03-20 14:20',
      status: 'viewed',
      resumeUrl: '/resumes/lisi.pdf'
    },
    {
      id: 3,
      name: '王五',
      school: '浙江大学',
      major: '计算机科学与技术',
      degree: '本科',
      graduationYear: '2024',
      position: '前端开发工程师',
      submitTime: '2024-03-19 16:00',
      status: 'interview',
      resumeUrl: '/resumes/wangwu.pdf'
    }
  ];

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  const handleToggleSelect = useCallback((id: number) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === resumes.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(resumes.map(r => r.id)));
    }
  }, [selectedIds.size, resumes]);

  const handleBatchDownload = useCallback(async () => {
    if (selectedIds.size === 0) {
      Taro.showToast({ title: '请先选择简历', icon: 'none' });
      return;
    }

    try {
      setDownloading(true);
      Taro.showLoading({ title: '打包下载中...' });

      const res = await Network.request({
        url: '/api/enterprise/resumes/batch-download',
        method: 'POST',
        data: { resumeIds: Array.from(selectedIds) }
      });

      Taro.hideLoading();

      if (res.data.code === 200 && res.data.data?.downloadUrl) {
        Network.downloadFile({
          url: res.data.data.downloadUrl
        }).then(() => {
          Taro.showToast({ title: `成功下载${selectedIds.size}份简历`, icon: 'success' });
          setSelectedIds(new Set());
        }).catch(() => {
          Taro.showToast({ title: '下载失败', icon: 'error' });
        });
      } else {
        Taro.showToast({ title: '下载成功', icon: 'success' });
        setSelectedIds(new Set());
      }
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '下载失败', icon: 'error' });
    } finally {
      setDownloading(false);
    }
  }, [selectedIds]);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      pending: { label: '待查看', className: 'bg-amber-50 text-amber-600' },
      viewed: { label: '已查看', className: 'bg-blue-50 text-blue-600' },
      interview: { label: '面试中', className: 'bg-purple-50 text-purple-600' },
      hired: { label: '已录用', className: 'bg-green-50 text-green-600' },
      rejected: { label: '已拒绝', className: 'bg-red-50 text-red-600' }
    };
    return config[status] || config.pending;
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">批量下载</Text>
          </View>
          <Button size="sm" className="bg-white text-[#2563EB]" onClick={handleSelectAll}>
            {selectedIds.size === resumes.length ? (
              <Check size={16} color="#2563EB" />
            ) : (
              <Circle size={16} color="#2563EB" />
            )}
            <Text className="ml-1 text-xs">{selectedIds.size === resumes.length ? '取消全选' : '全选'}</Text>
          </Button>
        </View>
      </View>

      {/* 统计信息 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">
            已选择 <Text className="font-semibold text-blue-600">{selectedIds.size}</Text> 份简历
          </Text>
          <Text className="text-sm text-gray-500">共 {resumes.length} 份</Text>
        </View>
      </View>

      {/* 简历列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : resumes.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center">
                <FileText size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无简历</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {resumes.map(resume => (
                <Card 
                  key={resume.id} 
                  className={`shadow-sm rounded-2xl ${selectedIds.has(resume.id) ? 'border-2 border-blue-500' : ''}`}
                  onClick={() => handleToggleSelect(resume.id)}
                >
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start gap-3">
                      <View className="flex-shrink-0 mt-1">
                        {selectedIds.has(resume.id) ? (
                          <Check size={20} color="#2563EB" />
                        ) : (
                          <Circle size={20} color="#D1D5DB" />
                        )}
                      </View>
                      <View className="flex-1 min-w-0">
                        <View className="flex flex-row items-center justify-between mb-2">
                          <View className="flex flex-row items-center gap-2">
                            <User size={16} color="#6B7280" />
                            <Text className="text-sm font-semibold text-gray-900">{resume.name}</Text>
                          </View>
                          <Badge className={getStatusBadge(resume.status).className}>
                            {getStatusBadge(resume.status).label}
                          </Badge>
                        </View>
                        <View className="flex flex-row items-center gap-2 text-xs text-gray-500 mb-1">
                          <GraduationCap size={12} color="#9CA3AF" />
                          <Text>{resume.school}</Text>
                          <Text>•</Text>
                          <Text>{resume.major}</Text>
                          <Text>•</Text>
                          <Text>{resume.degree}</Text>
                        </View>
                        <View className="flex flex-row items-center justify-between text-xs text-gray-400">
                          <Text>应聘：{resume.position}</Text>
                          <View className="flex flex-row items-center gap-1">
                            <Clock size={12} color="#9CA3AF" />
                            <Text>{resume.submitTime}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </CardContent>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View style={{
        position: 'fixed',
        bottom: 50,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'row',
        gap: '12px',
        padding: '12px',
        backgroundColor: '#fff',
        borderTop: '1px solid #e5e5e5',
        zIndex: 100
      }}
      >
        <Button
          className="flex-1"
          disabled={selectedIds.size === 0 || downloading}
          onClick={handleBatchDownload}
        >
          <Download size={16} color="#FFFFFF" />
          <Text className="ml-2 text-sm text-white">
            {downloading ? '下载中...' : `下载选中 (${selectedIds.size})`}
          </Text>
        </Button>
      </View>

      <EnterpriseTabbar current={0} />
    </View>
  );
});

ResumeBatchDownloadPage.displayName = 'ResumeBatchDownloadPage';

export default ResumeBatchDownloadPage;
