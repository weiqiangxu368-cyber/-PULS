import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ArrowLeft,
  Download,
  RefreshCw,
  FileSpreadsheet,
  FileText,
  Users,
  Building2,
  Briefcase,
  Calendar,
  ChartBarBig,
  Clock,
  ChevronRight,
  X
} from 'lucide-react-taro';

/**
 * 招就处 - 数据导出中心
 * 功能：各类数据导出、报表生成、导出历史
 */

// 导出类型
interface ExportType {
  id: string;
  label: string;
  icon: any;
  color: string;
  description: string;
  fields: { key: string; label: string; required: boolean }[];
}

// 导出记录
interface ExportRecord {
  id: number;
  type: string;
  typeName: string;
  params: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createTime: string;
  completeTime?: string;
  fileSize?: string;
  downloadUrl?: string;
  error?: string;
}

// 导出类型配置
const exportTypes: ExportType[] = [
  {
    id: 'students',
    label: '学生数据',
    icon: Users,
    color: '#2563EB',
    description: '导出学生基本信息、就业状态、意向等',
    fields: [
      { key: 'basicInfo', label: '基本信息', required: true },
      { key: 'education', label: '教育背景', required: false },
      { key: 'intention', label: '求职意向', required: false },
      { key: 'resume', label: '简历信息', required: false },
      { key: 'applications', label: '投递记录', required: false },
    ]
  },
  {
    id: 'enterprises',
    label: '企业数据',
    icon: Building2,
    color: '#10B981',
    description: '导出企业基本信息、认证状态、招聘数据等',
    fields: [
      { key: 'basicInfo', label: '基本信息', required: true },
      { key: 'qualification', label: '资质信息', required: false },
      { key: 'jobs', label: '发布岗位', required: false },
      { key: 'applications', label: '投递记录', required: false },
    ]
  },
  {
    id: 'jobs',
    label: '岗位数据',
    icon: Briefcase,
    color: '#F59E0B',
    description: '导出岗位信息、薪资、要求、投递数据等',
    fields: [
      { key: 'basicInfo', label: '岗位信息', required: true },
      { key: 'requirements', label: '任职要求', required: false },
      { key: 'applications', label: '投递统计', required: false },
      { key: 'enterprise', label: '企业信息', required: false },
    ]
  },
  {
    id: 'jobfairs',
    label: '招聘会数据',
    icon: Calendar,
    color: '#8B5CF6',
    description: '导出招聘会信息、企业报名、签到数据等',
    fields: [
      { key: 'basicInfo', label: '招聘会信息', required: true },
      { key: 'enterprises', label: '报名企业', required: false },
      { key: 'booths', label: '展位安排', required: false },
      { key: 'checkin', label: '签到数据', required: false },
    ]
  },
  {
    id: 'statistics',
    label: '统计报表',
    icon: ChartBarBig,
    color: '#EC4899',
    description: '导出就业率、去向统计、行业分布等报表',
    fields: [
      { key: 'employmentRate', label: '就业率统计', required: true },
      { key: 'destination', label: '去向分布', required: false },
      { key: 'industry', label: '行业分布', required: false },
      { key: 'salary', label: '薪资分析', required: false },
    ]
  },
];

// 状态配置
const statusConfig: Record<ExportRecord['status'], { label: string; className: string }> = {
  pending: { label: '等待中', className: 'bg-gray-50 text-gray-600' },
  processing: { label: '处理中', className: 'bg-blue-50 text-blue-600' },
  completed: { label: '已完成', className: 'bg-green-50 text-green-600' },
  failed: { label: '导出失败', className: 'bg-red-50 text-red-600' },
};

// 模拟导出记录
const generateMockRecords = (): ExportRecord[] => [
  { id: 1, type: 'students', typeName: '学生数据', params: '2024届 · 全部学院', status: 'completed', createTime: '03-15 14:30', completeTime: '03-15 14:32', fileSize: '2.3MB', downloadUrl: '#' },
  { id: 2, type: 'enterprises', typeName: '企业数据', params: '已认证企业', status: 'completed', createTime: '03-14 10:00', completeTime: '03-14 10:01', fileSize: '856KB', downloadUrl: '#' },
  { id: 3, type: 'statistics', typeName: '统计报表', params: '2024年3月月报', status: 'processing', createTime: '03-15 15:00' },
  { id: 4, type: 'jobfairs', typeName: '招聘会数据', params: '2024春季招聘会', status: 'completed', createTime: '03-13 16:20', completeTime: '03-13 16:22', fileSize: '1.1MB', downloadUrl: '#' },
  { id: 5, type: 'jobs', typeName: '岗位数据', params: '互联网行业', status: 'failed', createTime: '03-12 09:00', error: '数据量过大，请缩小范围' },
];

const ExportCenterPage = memo(() => {
  const [records, setRecords] = useState<ExportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedType, setSelectedType] = useState<ExportType | null>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [exportParams, setExportParams] = useState<Record<string, string>>({});
  const [showExportModal, setShowExportModal] = useState(false);

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({ url: '/api/admin/export/records' });
      // setRecords(res.data.data || []);
      
      setRecords(generateMockRecords());
    } catch (error) {
      console.error('加载导出记录失败:', error);
      setRecords(generateMockRecords());
    } finally {
      setLoading(false);
    }
  }, []);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    loadData().finally(() => {
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    });
  });

  // 选择导出类型
  const handleSelectType = useCallback((type: ExportType) => {
    setSelectedType(type);
    setSelectedFields(type.fields.filter(f => f.required).map(f => f.key));
    setExportParams({});
    setShowExportModal(true);
  }, []);

  // 切换字段选择
  const handleToggleField = useCallback((fieldKey: string, required: boolean) => {
    if (required) return;
    setSelectedFields(prev => 
      prev.includes(fieldKey) 
        ? prev.filter(k => k !== fieldKey)
        : [...prev, fieldKey]
    );
  }, []);

  // 执行导出
  const handleExport = useCallback(() => {
    if (!selectedType) return;

    // TODO: 调用后端API
    const newRecord: ExportRecord = {
      id: Date.now(),
      type: selectedType.id,
      typeName: selectedType.label,
      params: '全部数据',
      status: 'processing',
      createTime: '刚刚',
    };

    setRecords(prev => [newRecord, ...prev]);
    setShowExportModal(false);
    Taro.showToast({ title: '导出任务已创建', icon: 'success' });

    // 模拟导出完成
    setTimeout(() => {
      setRecords(prev => prev.map(r => 
        r.id === newRecord.id 
          ? { ...r, status: 'completed', completeTime: '刚刚', fileSize: '1.5MB', downloadUrl: '#' }
          : r
      ));
    }, 3000);
  }, [selectedType]);

  // 下载文件
  const handleDownload = useCallback((record: ExportRecord) => {
    if (record.status !== 'completed' || !record.downloadUrl) return;
    
    Taro.showToast({ title: '开始下载...', icon: 'loading' });
    // TODO: 实际下载逻辑
    setTimeout(() => {
      Taro.showToast({ title: '下载完成', icon: 'success' });
    }, 1000);
  }, []);

  // 重新导出
  const handleRetry = useCallback((record: ExportRecord) => {
    const type = exportTypes.find(t => t.id === record.type);
    if (type) {
      handleSelectType(type);
    }
  }, [handleSelectType]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#374151" />
          <View className="flex flex-row items-center gap-2">
            <Download size={20} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">数据导出</Text>
          </View>
        </View>
        <View
          className="p-2 rounded-full bg-gray-100"
          onClick={loadData}
        >
          <RefreshCw size={16} color={refreshing ? '#2563EB' : '#6B7280'} />
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-20">
          {/* 导出类型选择 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <Text className="text-sm font-semibold text-gray-900 mb-3">选择导出类型</Text>
            <View className="flex flex-col gap-2">
              {exportTypes.map(type => (
                <View
                  key={type.id}
                  className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                  onClick={() => handleSelectType(type)}
                >
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50">
                      <type.icon size={20} color={type.color} />
                    </View>
                    <View>
                      <Text className="text-sm font-medium text-gray-900">{type.label}</Text>
                      <Text className="text-xs text-gray-500">{type.description}</Text>
                    </View>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              ))}
            </View>
          </View>

          {/* 导出历史 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-sm font-semibold text-gray-900">导出历史</Text>
              <Text className="text-xs text-gray-500">{records.length} 条记录</Text>
            </View>

            {loading ? (
              <View className="py-10 flex items-center justify-center">
                <Text className="text-gray-400">加载中...</Text>
              </View>
            ) : records.length === 0 ? (
              <View className="py-10 flex flex-col items-center justify-center">
                <FileText size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无导出记录</Text>
              </View>
            ) : (
              <View className="flex flex-col gap-2">
                {records.map(record => {
                  const statusInfo = statusConfig[record.status];
                  return (
                    <View key={record.id} className="p-3 bg-gray-50 rounded-xl">
                      <View className="flex flex-row items-center justify-between mb-2">
                        <View className="flex flex-row items-center gap-2">
                          <FileSpreadsheet size={16} color="#2563EB" />
                          <Text className="text-sm font-medium text-gray-900">{record.typeName}</Text>
                        </View>
                        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                      </View>
                      <Text className="text-xs text-gray-500 mb-2">{record.params}</Text>
                      <View className="flex flex-row items-center justify-between">
                        <View className="flex flex-row items-center gap-2">
                          <Clock size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{record.createTime}</Text>
                          {record.fileSize && (
                            <>
                              <Text className="text-xs text-gray-300">|</Text>
                              <Text className="text-xs text-gray-500">{record.fileSize}</Text>
                            </>
                          )}
                        </View>
                        <View className="flex flex-row gap-2">
                          {record.status === 'completed' && (
                            <View
                              className="px-2 py-1 bg-blue-50 rounded"
                              onClick={() => handleDownload(record)}
                            >
                              <Text className="text-xs text-blue-600">下载</Text>
                            </View>
                          )}
                          {record.status === 'failed' && (
                            <View
                              className="px-2 py-1 bg-amber-50 rounded"
                              onClick={() => handleRetry(record)}
                            >
                              <Text className="text-xs text-amber-600">重试</Text>
                            </View>
                          )}
                          {record.status === 'processing' && (
                            <View className="flex flex-row items-center gap-1">
                              <RefreshCw size={12} color="#2563EB" className="animate-spin" />
                              <Text className="text-xs text-blue-600">处理中</Text>
                            </View>
                          )}
                        </View>
                      </View>
                      {record.error && (
                        <View className="mt-2 p-2 bg-red-50 rounded">
                          <Text className="text-xs text-red-600">{record.error}</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 导出配置弹窗 */}
      {showExportModal && selectedType && (
        <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <View className="w-[90%] bg-white rounded-2xl p-4 max-h-[80vh] overflow-y-auto">
            <View className="flex flex-row items-center justify-between mb-4">
              <View className="flex flex-row items-center gap-2">
                <selectedType.icon size={20} color={selectedType.color} />
                <Text className="text-lg font-semibold">导出{selectedType.label}</Text>
              </View>
              <View onClick={() => setShowExportModal(false)}>
                <X size={20} color="#6B7280" />
              </View>
            </View>

            {/* 字段选择 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">选择导出字段</Text>
              <View className="flex flex-col gap-2">
                {selectedType.fields.map(field => (
                  <View
                    key={field.key}
                    className={`flex flex-row items-center gap-3 p-3 rounded-xl ${
                      selectedFields.includes(field.key) ? 'bg-blue-50' : 'bg-gray-50'
                    }`}
                    onClick={() => handleToggleField(field.key, field.required)}
                  >
                    <Checkbox
                      checked={selectedFields.includes(field.key)}
                      disabled={field.required}
                    />
                    <View className="flex-1">
                      <Text className="text-sm text-gray-900">{field.label}</Text>
                      {field.required && (
                        <Text className="text-xs text-gray-400">必选</Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* 导出格式 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">导出格式</Text>
              <View className="flex flex-row gap-2">
                {['Excel', 'CSV', 'PDF'].map(format => (
                  <Badge
                    key={format}
                    className={`rounded-full ${exportParams.format === format ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                    onClick={() => setExportParams(prev => ({ ...prev, format }))}
                  >
                    {format}
                  </Badge>
                ))}
              </View>
            </View>

            {/* 提交按钮 */}
            <View className="flex flex-row gap-3">
              <Button className="flex-1 bg-gray-100 text-gray-700" onClick={() => setShowExportModal(false)}>
                取消
              </Button>
              <Button className="flex-1 bg-blue-500 text-white" onClick={handleExport}>
                <Download size={16} color="#FFFFFF" />
                <Text className="text-white text-sm ml-1">开始导出</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
});

ExportCenterPage.displayName = 'ExportCenterPage';

export default ExportCenterPage;
