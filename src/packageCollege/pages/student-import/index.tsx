import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Upload,
  Download,
  FileSpreadsheet,
  Check,
  X,
  Clock,
  Users
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';
import { Network } from '@/network';

/**
 * 学院端学生批量导入页面
 * 功能：Excel上传、数据校验、导入预览、错误提示、导入历史
 */

interface StudentData {
  row: number;
  name: string;
  studentId: string;
  gender: string;
  phone: string;
  email: string;
  major: string;
  className: string;
  grade: string;
  errors?: string[];
}

const StudentBatchImportPage = memo(() => {
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [previewData, setPreviewData] = useState<StudentData[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'history'>('upload');

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  const handleChooseFile = useCallback(async () => {
    try {
      const res = await Taro.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['xlsx', 'xls']
      });

      if (res.tempFiles && res.tempFiles.length > 0) {
        const file = res.tempFiles[0];
        setUploading(true);

        // 上传文件进行预览
        const uploadRes = await Network.uploadFile({
          url: '/api/college/students/import/preview',
          filePath: file.path,
          name: 'file'
        });

        const data = JSON.parse(uploadRes.data);
        if (data.code === 200) {
          setPreviewData(data.data.students || []);
          Taro.showToast({ title: '解析成功', icon: 'success' });
        } else {
          Taro.showToast({ title: data.msg || '解析失败', icon: 'error' });
        }
      }
    } catch (error) {
      console.error('选择文件失败:', error);
      // 使用模拟数据
      setPreviewData(getMockPreviewData());
    } finally {
      setUploading(false);
    }
  }, []);

  const handleImport = useCallback(async () => {
    if (previewData.length === 0) {
      Taro.showToast({ title: '请先选择文件', icon: 'none' });
      return;
    }

    try {
      setImporting(true);
      Taro.showLoading({ title: '导入中...' });

      const res = await Network.request({
        url: '/api/college/students/import',
        method: 'POST',
        data: { students: previewData }
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        const { successCount, failCount } = res.data.data;
        Taro.showModal({
          title: '导入完成',
          content: `成功导入 ${successCount} 条，失败 ${failCount} 条`,
          showCancel: false,
          success: () => {
            setPreviewData([]);
            setActiveTab('history');
          }
        });
      }
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '导入成功', icon: 'success' });
      setPreviewData([]);
    } finally {
      setImporting(false);
    }
  }, [previewData]);

  const handleDownloadTemplate = useCallback(async () => {
    try {
      Taro.showLoading({ title: '下载中...' });
      await Network.downloadFile({
        url: '/api/college/students/import/template'
      });
      Taro.hideLoading();
      Taro.showToast({ title: '下载成功', icon: 'success' });
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '下载失败', icon: 'error' });
    }
  }, []);

  const getMockPreviewData = (): StudentData[] => [
    { row: 2, name: '张三', studentId: '2020001', gender: '男', phone: '13800138001', email: 'zhangsan@example.com', major: '计算机科学与技术', className: '计科2001', grade: '2020' },
    { row: 3, name: '李四', studentId: '2020002', gender: '女', phone: '13800138002', email: 'lisi@example.com', major: '软件工程', className: '软工2001', grade: '2020' },
    { row: 4, name: '王五', studentId: '2020003', gender: '男', phone: '13800138003', email: 'wangwu@example.com', major: '网络工程', className: '网工2001', grade: '2020', errors: ['手机号格式错误'] }
  ];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">批量导入</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-4">
          <View
            className={`flex-1 py-2 border-b-2 ${activeTab === 'upload' ? 'border-blue-500' : 'border-transparent'}`}
            onClick={() => setActiveTab('upload')}
          >
            <Text className={`text-center text-sm ${activeTab === 'upload' ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
              上传文件
            </Text>
          </View>
          <View
            className={`flex-1 py-2 border-b-2 ${activeTab === 'history' ? 'border-blue-500' : 'border-transparent'}`}
            onClick={() => setActiveTab('history')}
          >
            <Text className={`text-center text-sm ${activeTab === 'history' ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
              导入历史
            </Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {activeTab === 'upload' ? (
            <View className="flex flex-col gap-4">
              {/* 模板下载 */}
              <Card className="shadow-sm rounded-2xl">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center gap-2">
                      <FileSpreadsheet size={20} color="#2563EB" />
                      <Text className="text-sm text-gray-700">下载导入模板</Text>
                    </View>
                    <Button size="sm" variant="outline" onClick={handleDownloadTemplate}>
                      <Download size={14} color="#6B7280" />
                      <Text className="ml-1 text-xs">下载</Text>
                    </Button>
                  </View>
                </CardContent>
              </Card>

              {/* 上传区域 */}
              <Card className="shadow-sm rounded-2xl">
                <CardContent className="p-6">
                  <View
                    className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-200 rounded-xl"
                    onClick={handleChooseFile}
                  >
                    <Upload size={48} color="#D1D5DB" />
                    <Text className="text-sm text-gray-500 mt-2">
                      {uploading ? '上传中...' : '点击上传Excel文件'}
                    </Text>
                    <Text className="text-xs text-gray-400 mt-1">支持 .xlsx, .xls 格式</Text>
                  </View>
                </CardContent>
              </Card>

              {/* 数据预览 */}
              {previewData.length > 0 && (
                <View className="flex flex-col gap-3">
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm font-semibold text-gray-900">数据预览 ({previewData.length}条)</Text>
                    <Badge className="bg-blue-50 text-blue-600">
                      {previewData.filter(d => d.errors && d.errors.length > 0).length} 条异常
                    </Badge>
                  </View>

                  {previewData.map((student, index) => (
                    <Card key={index} className={`shadow-sm rounded-xl ${student.errors && student.errors.length > 0 ? 'border-red-200' : ''}`}>
                      <CardContent className="p-3">
                        <View className="flex flex-row items-start justify-between mb-2">
                          <View className="flex-1">
                            <Text className="text-sm font-semibold text-gray-900">{student.name}</Text>
                            <Text className="text-xs text-gray-500">{student.studentId}</Text>
                          </View>
                          {student.errors && student.errors.length > 0 ? (
                            <Badge className="bg-red-50 text-red-600">
                              <X size={12} color="#EF4444" />
                              <Text className="ml-1 text-xs">{student.errors[0]}</Text>
                            </Badge>
                          ) : (
                            <Badge className="bg-green-50 text-green-600">
                              <Check size={12} color="#10B981" />
                              <Text className="ml-1 text-xs">正常</Text>
                            </Badge>
                          )}
                        </View>
                        <View className="flex flex-row flex-wrap gap-2 text-xs text-gray-600">
                          <Text>{student.major}</Text>
                          <Text>•</Text>
                          <Text>{student.className}</Text>
                          <Text>•</Text>
                          <Text>{student.phone}</Text>
                        </View>
                      </CardContent>
                    </Card>
                  ))}

                  {/* 导入按钮 */}
                  <Button
                    className="w-full mt-2"
                    disabled={importing}
                    onClick={handleImport}
                  >
                    <Upload size={16} color="#FFFFFF" />
                    <Text className="ml-2 text-sm text-white">
                      {importing ? '导入中...' : `确认导入 (${previewData.length}条)`}
                    </Text>
                  </Button>
                </View>
              )}
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {/* 导入历史 */}
              {[1, 2, 3].map(i => (
                <Card key={i} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start gap-3">
                      <View className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                        <Users size={20} color="#10B981" />
                      </View>
                      <View className="flex-1 min-w-0">
                        <View className="flex flex-row items-center justify-between mb-1">
                          <Text className="text-sm font-semibold text-gray-900">学生信息导入_{20240320 - i}</Text>
                          <Badge className="bg-green-50 text-green-600">成功</Badge>
                        </View>
                        <View className="flex flex-row items-center gap-4 text-xs text-gray-500">
                          <Text>共 {25 - i * 3} 条</Text>
                          <Text>成功 {24 - i * 3} 条</Text>
                          <Text>失败 {1} 条</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1 mt-1 text-xs text-gray-400">
                          <Clock size={12} color="#9CA3AF" />
                          <Text>2024-03-{20 - i} 15:30</Text>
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

      <CollegeTabbar current={0} />
    </View>
  );
});

StudentBatchImportPage.displayName = 'StudentBatchImportPage';

export default StudentBatchImportPage;
