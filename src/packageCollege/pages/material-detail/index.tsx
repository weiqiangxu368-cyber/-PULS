import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  FileText,
  User,
  Clock,
  Check,
  X,
  Download,
  Image,
  File
} from 'lucide-react-taro';

/**
 * 学院端材料详情页面
 * 功能：查看材料详情、审核操作
 */

// 材料详情
interface MaterialDetail {
  id: number;
  studentId: string;
  studentName: string;
  studentMajor: string;
  studentClass: string;
  type: string;
  typeName: string;
  status: 'pending' | 'approved' | 'rejected';
  submitTime: string;
  files: { name: string; url: string; type: 'image' | 'file' }[];
  remark?: string;
  auditHistory: {
    time: string;
    action: string;
    operator: string;
    remark?: string;
  }[];
}

// 模拟数据
const mockMaterialDetail: MaterialDetail = {
  id: 1,
  studentId: '2024001',
  studentName: '张三',
  studentMajor: '计算机科学与技术',
  studentClass: '1班',
  type: 'employment_agreement',
  typeName: '就业协议书',
  status: 'pending',
  submitTime: '2024-03-15 10:30',
  files: [
    { name: '就业协议书-第1页.jpg', url: '', type: 'image' },
    { name: '就业协议书-第2页.jpg', url: '', type: 'image' },
    { name: '就业协议书-第3页.jpg', url: '', type: 'image' }
  ],
  auditHistory: [
    { time: '2024-03-15 10:30', action: '提交材料', operator: '学生本人' }
  ]
};

// 状态配置
const statusConfig = {
  pending: { label: '待审核', className: 'bg-yellow-50 text-yellow-600' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
  rejected: { label: '已退回', className: 'bg-red-50 text-red-600' }
};

const MaterialDetailPage = memo(() => {
  const [material, setMaterial] = useState<MaterialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setMaterial(mockMaterialDetail);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 预览文件
  const handlePreviewFile = useCallback((file: { name: string; url: string; type: 'image' | 'file' }) => {
    if (file.type === 'image') {
      Taro.previewImage({
        current: file.url || file.name,
        urls: material?.files.filter(f => f.type === 'image').map(f => f.url || f.name) || []
      });
    } else {
      // 复制文件链接
      Taro.setClipboardData({
        data: file.url || file.name,
        success: () => Taro.showToast({ title: '文件链接已复制', icon: 'success' })
      });
    }
  }, [material]);

  // 审核通过
  const handleApprove = useCallback(() => {
    if (!material) return;
    
    Taro.showModal({
      title: '确认通过',
      content: `确认通过 ${material.studentName} 的${material.typeName}？`,
      success: (res) => {
        if (res.confirm) {
          setMaterial(prev => prev ? { ...prev, status: 'approved' } : null);
          Taro.showToast({ title: '审核通过', icon: 'success' });
        }
      }
    });
  }, [material]);

  // 审核退回
  const handleReject = useCallback(() => {
    if (!material) return;
    
    if (!rejectReason.trim()) {
      Taro.showToast({ title: '请输入退回原因', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认退回',
      content: '确认退回该材料？',
      success: (res) => {
        if (res.confirm) {
          setMaterial(prev => prev ? { ...prev, status: 'rejected', remark: rejectReason } : null);
          Taro.showToast({ title: '已退回', icon: 'success' });
        }
      }
    });
  }, [material, rejectReason]);

  if (loading || !material) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-lg font-semibold text-gray-900">材料详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  const statusInfo = statusConfig[material.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">材料详情</Text>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-24">
          {/* 状态卡片 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-row items-center gap-2">
                <FileText size={20} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">{material.typeName}</Text>
              </View>
              <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
            </View>
          </View>

          {/* 学生信息 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-sm text-gray-500 mb-3">学生信息</Text>
            <View className="flex flex-row items-center gap-3">
              <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User size={24} color="#2563EB" />
              </View>
              <View className="flex-1">
                <View className="flex flex-row items-center gap-2 mb-1">
                  <Text className="text-base font-semibold text-gray-900">{material.studentName}</Text>
                  <Text className="text-xs text-gray-400">{material.studentId}</Text>
                </View>
                <Text className="text-sm text-gray-500">
                  {material.studentMajor} · {material.studentClass}
                </Text>
              </View>
            </View>
          </View>

          {/* 提交文件 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-sm text-gray-500">提交文件</Text>
              <Text className="text-xs text-gray-400">{material.files.length}个文件</Text>
            </View>
            <View className="flex flex-col gap-2">
              {material.files.map((file, idx) => (
                <View 
                  key={idx}
                  className="flex flex-row items-center gap-3 p-3 bg-gray-50 rounded-xl"
                  onClick={() => handlePreviewFile(file)}
                >
                  {file.type === 'image' ? (
                    <Image size={20} color="#2563EB" />
                  ) : (
                    <File size={20} color="#6B7280" />
                  )}
                  <Text className="flex-1 text-sm text-gray-900">{file.name}</Text>
                  <Download size={16} color="#6B7280" />
                </View>
              ))}
            </View>
          </View>

          {/* 提交时间 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <View className="flex flex-row items-center gap-2">
              <Clock size={14} color="#6B7280" />
              <Text className="text-sm text-gray-500">提交时间：{material.submitTime}</Text>
            </View>
          </View>

          {/* 退回原因（已退回时显示） */}
          {material.remark && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-sm text-red-600">退回原因：{material.remark}</Text>
            </View>
          )}

          {/* 审核操作（待审核时显示） */}
          {material.status === 'pending' && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-3">审核操作</Text>
              <View className="mb-3">
                <Text className="text-sm text-gray-500 mb-2">退回原因（选填）</Text>
                <View className="bg-gray-50 rounded-xl p-3">
                  <Textarea
                    className="bg-transparent border-0 p-0 h-20"
                    placeholder="请输入退回原因..."
                    value={rejectReason}
                    onInput={(e) => setRejectReason(e.detail.value)}
                    maxlength={200}
                  />
                </View>
              </View>
              <View className="flex flex-row gap-3">
                <Button 
                  variant="outline"
                  className="flex-1 border-red-200 text-red-600"
                  onClick={handleReject}
                >
                  <X size={16} color="#EF4444" className="mr-1" />
                  退回
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleApprove}
                >
                  <Check size={16} color="#FFFFFF" className="mr-1" />
                  通过
                </Button>
              </View>
            </View>
          )}

          {/* 审核记录 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">审核记录</Text>
            <View className="flex flex-col gap-3">
              {material.auditHistory.map((log, idx) => (
                <View key={idx} className="flex flex-row items-start gap-3">
                  <View className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <View className="flex-1">
                    <Text className="text-sm text-gray-900">{log.action}</Text>
                    <View className="flex flex-row items-center gap-2 mt-1">
                      <Text className="text-xs text-gray-400">{log.time}</Text>
                      <Text className="text-xs text-gray-400">|</Text>
                      <Text className="text-xs text-gray-400">{log.operator}</Text>
                    </View>
                    {log.remark && (
                      <Text className="text-xs text-gray-500 mt-1">{log.remark}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

MaterialDetailPage.displayName = 'MaterialDetailPage';

export default MaterialDetailPage;
