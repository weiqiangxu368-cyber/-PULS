import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network } from '@/network';
import {
  Upload,
  FileSpreadsheet,
  Download,
  Clock,
  ChevronRight,
  Users,
  Building2,
  Briefcase
} from 'lucide-react-taro';

/**
 * 数据批量导入页面
 */

// 导入模板
interface ImportTemplate {
  type: string;
  name: string;
  icon: any;
  color: string;
  fields: string[];
  description: string;
}

// 导入历史记录
interface ImportHistory {
  id: number;
  type: string;
  filename: string;
  total_count: number;
  success_count: number;
  fail_count: number;
  status: string;
  created_at: string;
}

const DataImportPage = () => {
  const [templates, setTemplates] = useState<ImportTemplate[]>([]);
  const [history, setHistory] = useState<ImportHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'import' | 'history'>('import');
  const [importing, setImporting] = useState(false);

  useDidShow(() => {
    loadTemplates();
    loadHistory();
  });

  // 加载模板列表
  const loadTemplates = async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/import/templates',
        method: 'GET'
      });
      console.log('[DataImport] loadTemplates response:', res.data);

      if (res.data?.code === 200) {
        // 转换为前端格式
        const templateList: ImportTemplate[] = [
          {
            type: 'students',
            name: '学生信息导入',
            icon: <Users size={24} color="#2563EB" />,
            color: '#2563EB',
            fields: ['姓名', '学号', '性别', '手机号', '邮箱', '学院', '专业', '班级', '毕业年份'],
            description: '批量导入学生基本信息'
          },
          {
            type: 'enterprises',
            name: '企业信息导入',
            icon: <Building2 size={24} color="#10B981" />,
            color: '#10B981',
            fields: ['企业名称', '统一社会信用代码', '联系人', '联系电话', '邮箱', '地址', '行业', '规模'],
            description: '批量导入企业基本信息'
          },
          {
            type: 'jobs',
            name: '岗位信息导入',
            icon: <Briefcase size={24} color="#F59E0B" />,
            color: '#F59E0B',
            fields: ['岗位名称', '企业名称', '工作地点', '薪资范围', '学历要求', '专业要求', '招聘人数'],
            description: '批量导入岗位招聘信息'
          }
        ];
        setTemplates(templateList);
      }
    } catch (error) {
      console.error('[DataImport] loadTemplates error:', error);
    }
  };

  // 加载导入历史
  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/admin/import/history',
        method: 'GET',
        data: { page: 1, pageSize: 20 }
      });
      console.log('[DataImport] loadHistory response:', res.data);

      if (res.data?.code === 200) {
        setHistory(res.data.data?.list || []);
      }
    } catch (error) {
      console.error('[DataImport] loadHistory error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 下载模板
  const downloadTemplate = async (type: string) => {
    try {
      Taro.showLoading({ title: '生成模板中...' });
      const res = await Network.request({
        url: `/api/admin/import/templates/${type}/download`,
        method: 'GET'
      });
      console.log('[DataImport] downloadTemplate response:', res.data);

      if (res.data?.code === 200) {
        const { filename, content } = res.data.data;
        
        // 在实际环境中，这里应该触发文件下载
        // 小程序环境下可以使用 Taro.downloadFile 或复制内容
        Taro.showModal({
          title: '模板已生成',
          content: `文件名: ${filename}\n\n模板内容已复制到剪贴板，请粘贴到Excel中保存`,
          success: () => {
            Taro.setClipboardData({
              data: content,
              success: () => {
                Taro.showToast({ title: '已复制', icon: 'success' });
              }
            });
          }
        });
      } else {
        Taro.showToast({ title: res.data?.message || '下载失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[DataImport] downloadTemplate error:', error);
      Taro.showToast({ title: '下载失败', icon: 'none' });
    } finally {
      Taro.hideLoading();
    }
  };

  // 选择文件并导入
  const selectAndImport = async (type: string) => {
    // 小程序环境下使用 chooseMessageFile 选择文件
    try {
      const res = await Taro.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['csv', 'xlsx', 'xls']
      });

      if (res.tempFiles && res.tempFiles.length > 0) {
        const file = res.tempFiles[0];
        await importFile(type, file.path);
      }
    } catch (error: any) {
      if (!error.errMsg?.includes('cancel')) {
        Taro.showToast({ title: '选择文件失败', icon: 'none' });
      }
    }
  };

  // 导入文件
  const importFile = async (type: string, filePath: string) => {
    try {
      setImporting(true);
      Taro.showLoading({ title: '正在导入...' });

      // 直接上传文件，跳过文件大小检查（H5端getFileInfo不支持）
      // 如果需要大小检查，可以使用chooseFile返回的size属性
      console.log('[DataImport] 开始上传文件:', filePath);

      // 上传文件
      const uploadRes = await Network.uploadFile({
        url: `/api/admin/import/file`,
        filePath: filePath,
        name: 'file',
        formData: { type }
      });

      console.log('[DataImport] uploadRes:', uploadRes);

      // 解析响应
      const data = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data;

      if (data.code === 200) {
        Taro.showModal({
          title: '导入完成',
          content: `成功: ${data.data?.success_count || 0} 条\n失败: ${data.data?.fail_count || 0} 条`,
          showCancel: false,
          success: () => {
            loadHistory();
            setActiveTab('history');
          }
        });
      } else {
        Taro.showToast({ title: data.message || '导入失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[DataImport] importFile error:', error);
      Taro.showToast({ title: '导入失败，请检查文件格式', icon: 'none' });
    } finally {
      setImporting(false);
      Taro.hideLoading();
    }
  };

  // 获取导入类型名称
  const getTypeName = (type: string) => {
    const names: Record<string, string> = {
      students: '学生信息',
      enterprises: '企业信息',
      jobs: '岗位信息'
    };
    return names[type] || type;
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-50 text-green-600 rounded">已完成</Badge>;
      case 'processing':
        return <Badge className="bg-blue-50 text-blue-600 rounded">处理中</Badge>;
      case 'failed':
        return <Badge className="bg-red-50 text-red-600 rounded">失败</Badge>;
      default:
        return <Badge className="bg-gray-50 text-gray-600 rounded">{status}</Badge>;
    }
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部Tab切换 */}
      <View className="bg-white flex flex-row border-b border-gray-100">
        <View
          className={`flex-1 py-3 flex flex-row items-center justify-center gap-1 ${
            activeTab === 'import' ? 'border-b-2 border-blue-500' : ''
          }`}
          onClick={() => setActiveTab('import')}
        >
          <Upload size={18} color={activeTab === 'import' ? '#2563EB' : '#6B7280'} />
          <Text className={activeTab === 'import' ? 'text-blue-600 font-medium' : 'text-gray-600'}>
            数据导入
          </Text>
        </View>
        <View
          className={`flex-1 py-3 flex flex-row items-center justify-center gap-1 ${
            activeTab === 'history' ? 'border-b-2 border-blue-500' : ''
          }`}
          onClick={() => setActiveTab('history')}
        >
          <Clock size={18} color={activeTab === 'history' ? '#2563EB' : '#6B7280'} />
          <Text className={activeTab === 'history' ? 'text-blue-600 font-medium' : 'text-gray-600'}>
            导入历史
          </Text>
        </View>
      </View>

      {activeTab === 'import' ? (
        <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 100px)' }}>
          {/* 导入说明 */}
          <Card className="mb-4 shadow-sm rounded-2xl bg-blue-50 border border-blue-100">
            <CardContent className="p-4">
              <View className="flex flex-row items-start gap-3">
                <View className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <FileSpreadsheet size={18} color="#2563EB" />
                </View>
                <View className="flex-1">
                  <Text className="block text-sm font-medium text-blue-900">导入说明</Text>
                  <Text className="block text-xs text-blue-700 mt-1">
                    1. 下载对应类型的导入模板{'\n'}
                    2. 按模板格式填写数据{'\n'}
                    3. 选择填写好的文件进行导入{'\n'}
                    4. 单次导入上限5000条
                  </Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 导入模板列表 */}
          {templates.map((template) => (
            <Card key={template.type} className="mb-4 shadow-sm rounded-2xl">
              <CardContent className="p-0">
                {/* 模板标题 */}
                <View className="flex flex-row items-center gap-3 p-4 border-b border-gray-100">
                  <View
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${template.color}15` }}
                  >
                    {template.icon}
                  </View>
                  <View className="flex-1">
                    <Text className="block text-base font-semibold text-gray-900">{template.name}</Text>
                    <Text className="block text-xs text-gray-500 mt-1">{template.description}</Text>
                  </View>
                </View>

                {/* 字段列表 */}
                <View className="px-4 py-3 bg-gray-50">
                  <Text className="block text-xs text-gray-500 mb-2">模板字段</Text>
                  <View className="flex flex-row flex-wrap gap-1">
                    {template.fields.map((field) => (
                      <Badge key={field} className="bg-white text-gray-600 text-xs rounded">
                        {field}
                      </Badge>
                    ))}
                  </View>
                </View>

                {/* 操作按钮 */}
                <View className="flex flex-row border-t border-gray-100">
                  <View
                    className="flex-1 py-3 flex flex-row items-center justify-center gap-1 border-r border-gray-100"
                    onClick={() => downloadTemplate(template.type)}
                  >
                    <Download size={18} color="#6B7280" />
                    <Text className="text-sm text-gray-600">下载模板</Text>
                  </View>
                  <View
                    className="flex-1 py-3 flex flex-row items-center justify-center gap-1"
                    onClick={() => !importing && selectAndImport(template.type)}
                    style={{ backgroundColor: importing ? '#F3F4F6' : `${template.color}10` }}
                  >
                    {importing ? (
                      <Text className="text-sm text-gray-400">导入中...</Text>
                    ) : (
                      <>
                        <Upload size={18} color={template.color} />
                        <Text className="text-sm font-medium" style={{ color: template.color }}>
                          选择文件导入
                        </Text>
                      </>
                    )}
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}

          <View className="h-4" />
        </ScrollView>
      ) : (
        <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 100px)' }}>
          {loading ? (
            <View className="flex items-center justify-center py-8">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : history.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8">
                <View className="flex flex-col items-center">
                  <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <Clock size={32} color="#9CA3AF" />
                  </View>
                  <Text className="text-gray-500">暂无导入记录</Text>
                </View>
              </CardContent>
            </Card>
          ) : (
            history.map((record) => (
              <Card key={record.id} className="mb-3 shadow-sm rounded-2xl">
                <CardContent className="p-0">
                  <View className="flex flex-row items-center p-4">
                    <View
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 ${
                        record.type === 'students' ? 'bg-blue-50' :
                        record.type === 'enterprises' ? 'bg-green-50' : 'bg-amber-50'
                      }`}
                    >
                      {record.type === 'students' ? (
                        <Users size={20} color="#2563EB" />
                      ) : record.type === 'enterprises' ? (
                        <Building2 size={20} color="#10B981" />
                      ) : (
                        <Briefcase size={20} color="#F59E0B" />
                      )}
                    </View>
                    <View className="flex-1">
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-base font-medium text-gray-900">{record.filename}</Text>
                        {getStatusBadge(record.status)}
                      </View>
                      <Text className="text-xs text-gray-500 mt-1">
                        {getTypeName(record.type)} · {formatDate(record.created_at)}
                      </Text>
                    </View>
                    <ChevronRight size={20} color="#9CA3AF" />
                  </View>

                  {record.status === 'completed' && (
                    <View className="flex flex-row border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                      <View className="flex-1 py-2 flex flex-col items-center">
                        <Text className="text-lg font-bold text-gray-900">{record.total_count}</Text>
                        <Text className="text-xs text-gray-500">总数</Text>
                      </View>
                      <View className="flex-1 py-2 flex flex-col items-center border-l border-gray-200">
                        <Text className="text-lg font-bold text-green-500">{record.success_count}</Text>
                        <Text className="text-xs text-gray-500">成功</Text>
                      </View>
                      <View className="flex-1 py-2 flex flex-col items-center border-l border-gray-200">
                        <Text className="text-lg font-bold text-red-500">{record.fail_count}</Text>
                        <Text className="text-xs text-gray-500">失败</Text>
                      </View>
                    </View>
                  )}
                </CardContent>
              </Card>
            ))
          )}

          <View className="h-4" />
        </ScrollView>
      )}
    </View>
  );
};

export default DataImportPage;
