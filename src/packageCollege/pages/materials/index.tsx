import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Search,
  FileText,
  User,
  Clock,
  Check,
  X,
  Eye,
  RefreshCw
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';

/**
 * 学院端就业材料页面
 * 功能：材料审核列表、筛选、批量操作
 * 考虑后期数据交互：预留接口调用位置
 */

// 材料类型
type MaterialType = 'employment_agreement' | 'graduation_cert' | 'degree_cert' | 'id_card' | 'other';

// 材料状态
type MaterialStatus = 'pending' | 'approved' | 'rejected';

// 材料
interface Material {
  id: number;
  studentId: string;
  studentName: string;
  studentMajor: string;
  type: MaterialType;
  typeName: string;
  status: MaterialStatus;
  submitTime: string;
  files: { name: string; url: string }[];
  remark?: string;
}

// 状态配置
const statusConfig: Record<MaterialStatus, { label: string; className: string }> = {
  pending: { label: '待审核', className: 'bg-yellow-50 text-yellow-600' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
  rejected: { label: '已退回', className: 'bg-red-50 text-red-600' }
};

// 模拟数据
const generateMockMaterials = (): Material[] => [
  { id: 1, studentId: '2024001', studentName: '张三', studentMajor: '计算机科学与技术', type: 'employment_agreement', typeName: '就业协议书', status: 'pending', submitTime: '2024-03-15 10:30', files: [{ name: '就业协议书.pdf', url: '' }], remark: '' },
  { id: 2, studentId: '2024002', studentName: '李四', studentMajor: '软件工程', type: 'graduation_cert', typeName: '毕业证', status: 'approved', submitTime: '2024-03-14 15:20', files: [{ name: '毕业证.jpg', url: '' }] },
  { id: 3, studentId: '2024003', studentName: '王五', studentMajor: '网络工程', type: 'degree_cert', typeName: '学位证', status: 'rejected', submitTime: '2024-03-14 09:45', files: [{ name: '学位证.jpg', url: '' }], remark: '图片不清晰，请重新上传' },
  { id: 4, studentId: '2024004', studentName: '赵六', studentMajor: '信息安全', type: 'id_card', typeName: '身份证', status: 'pending', submitTime: '2024-03-13 16:00', files: [{ name: '身份证正面.jpg', url: '' }, { name: '身份证反面.jpg', url: '' }] },
  { id: 5, studentId: '2024005', studentName: '钱七', studentMajor: '数据科学', type: 'employment_agreement', typeName: '就业协议书', status: 'approved', submitTime: '2024-03-12 11:30', files: [{ name: '就业协议书.pdf', url: '' }] }
];

const MaterialsPage = memo(() => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter] = useState('all');

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setMaterials(generateMockMaterials());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    setTimeout(() => {
      setMaterials(generateMockMaterials());
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    }, 500);
  });

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 查看详情
  const handleViewDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/college/material-detail/index?id=${id}` });
  }, []);

  // 快速审核
  const handleQuickAudit = useCallback((id: number, approved: boolean) => {
    const material = materials.find(m => m.id === id);
    if (!material) return;

    if (approved) {
      Taro.showModal({
        title: '确认通过',
        content: `确认通过 ${material.studentName} 的${material.typeName}？`,
        success: (res) => {
          if (res.confirm) {
            setMaterials(prev => prev.map(m => 
              m.id === id ? { ...m, status: 'approved' } : m
            ));
            Taro.showToast({ title: '审核通过', icon: 'success' });
          }
        }
      });
    } else {
      Taro.showModal({
        title: '退回材料',
        content: '确认退回该材料？',
        success: (res) => {
          if (res.confirm) {
            setMaterials(prev => prev.map(m => 
              m.id === id ? { ...m, status: 'rejected', remark: '退回' } : m
            ));
            Taro.showToast({ title: '已退回', icon: 'success' });
          }
        }
      });
    }
  }, [materials]);

  // 筛选后的材料
  const filteredMaterials = useMemo(() => {
    let result = materials;
    if (searchKeyword) {
      result = result.filter(m => 
        m.studentName.includes(searchKeyword) || 
        m.studentId.includes(searchKeyword)
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter(m => m.status === statusFilter);
    }
    if (typeFilter !== 'all') {
      result = result.filter(m => m.type === typeFilter);
    }
    return result;
  }, [materials, searchKeyword, statusFilter, typeFilter]);

  // 统计
  const stats = useMemo(() => ({
    total: materials.length,
    pending: materials.filter(m => m.status === 'pending').length,
    approved: materials.filter(m => m.status === 'approved').length,
    rejected: materials.filter(m => m.status === 'rejected').length
  }), [materials]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">就业材料</Text>
        </View>
        <View 
          className="p-2 rounded-full bg-gray-100"
          onClick={() => {
            setRefreshing(true);
            setTimeout(() => {
              setMaterials(generateMockMaterials());
              setRefreshing(false);
              Taro.showToast({ title: '刷新成功', icon: 'success' });
            }, 500);
          }}
        >
          <RefreshCw size={18} color={refreshing ? '#2563EB' : '#6B7280'} />
        </View>
      </View>

      {/* 搜索和筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
            <Search size={16} color="#9CA3AF" />
            <View className="flex-1">
              <Input
                className="bg-transparent border-0 p-0 h-auto"
                placeholder="搜索学生姓名、学号..."
                value={searchKeyword}
                onInput={(e) => setSearchKeyword(e.detail.value)}
              />
            </View>
          </View>
        </View>

        {/* 状态筛选 */}
        <View className="flex flex-row gap-2 mt-3">
          <Badge 
            className={`rounded-full ${statusFilter === 'all' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('all')}
          >
            全部 ({stats.total})
          </Badge>
          <Badge 
            className={`rounded-full ${statusFilter === 'pending' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('pending')}
          >
            待审核 ({stats.pending})
          </Badge>
          <Badge 
            className={`rounded-full ${statusFilter === 'approved' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('approved')}
          >
            已通过 ({stats.approved})
          </Badge>
          <Badge 
            className={`rounded-full ${statusFilter === 'rejected' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('rejected')}
          >
            已退回 ({stats.rejected})
          </Badge>
        </View>
      </View>

      {/* 材料列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredMaterials.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center justify-center">
                <FileText size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无材料</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredMaterials.map(material => {
                const statusInfo = statusConfig[material.status];
                
                return (
                  <Card key={material.id} className="shadow-sm rounded-2xl">
                    <CardContent className="p-4">
                      {/* 头部 */}
                      <View className="flex flex-row items-center justify-between mb-3">
                        <View className="flex flex-row items-center gap-2">
                          <FileText size={18} color="#6B7280" />
                          <Text className="text-base font-semibold text-gray-900">{material.typeName}</Text>
                        </View>
                        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                      </View>

                      {/* 学生信息 */}
                      <View className="flex flex-row items-center gap-3 mb-3 pb-3 border-b border-gray-100">
                        <View className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User size={20} color="#2563EB" />
                        </View>
                        <View>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-sm font-medium text-gray-900">{material.studentName}</Text>
                            <Text className="text-xs text-gray-400">{material.studentId}</Text>
                          </View>
                          <Text className="text-xs text-gray-500">{material.studentMajor}</Text>
                        </View>
                      </View>

                      {/* 文件信息 */}
                      <View className="mb-3">
                        <Text className="text-xs text-gray-500 mb-1">提交文件</Text>
                        <View className="flex flex-row flex-wrap gap-2">
                          {material.files.map((file, idx) => (
                            <Badge key={idx} className="bg-gray-50 text-gray-600 rounded">
                              {file.name}
                            </Badge>
                          ))}
                        </View>
                      </View>

                      {/* 退回原因 */}
                      {material.remark && (
                        <View className="bg-red-50 rounded-xl p-2 mb-3">
                          <Text className="text-xs text-red-600">退回原因：{material.remark}</Text>
                        </View>
                      )}

                      {/* 时间 */}
                      <View className="flex flex-row items-center gap-1 mb-3">
                        <Clock size={12} color="#9CA3AF" />
                        <Text className="text-xs text-gray-400">{material.submitTime}</Text>
                      </View>

                      {/* 操作按钮 */}
                      <View className="flex flex-row items-center justify-between">
                        <View 
                          className="flex flex-row items-center gap-1"
                          onClick={() => handleViewDetail(material.id)}
                        >
                          <Eye size={14} color="#2563EB" />
                          <Text className="text-xs text-blue-600">查看详情</Text>
                        </View>
                        {material.status === 'pending' && (
                          <View className="flex flex-row gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-red-200 text-red-600"
                              onClick={() => handleQuickAudit(material.id, false)}
                            >
                              <X size={14} color="#EF4444" className="mr-1" />
                              退回
                            </Button>
                            <Button 
                              size="sm"
                              onClick={() => handleQuickAudit(material.id, true)}
                            >
                              <Check size={14} color="#FFFFFF" className="mr-1" />
                              通过
                            </Button>
                          </View>
                        )}
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 底部导航 */}
      <CollegeTabbar current={0} />
    </View>
  );
});

MaterialsPage.displayName = 'MaterialsPage';

export default MaterialsPage;
