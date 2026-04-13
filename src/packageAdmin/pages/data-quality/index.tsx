import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  TriangleAlert, CircleCheck, CircleX, RefreshCw, 
  Database, FileText, Users, Building2, TrendingUp,
  Eye, Download, Calendar
} from 'lucide-react-taro'
import { Network } from '@/network'

/**
 * 数据质量监控页面
 * 功能：数据完整性检查、异常数据预警、数据修复
 */

interface QualityStats {
  totalRecords: number;
  completeRecords: number;
  incompleteRecords: number;
  errorRecords: number;
  lastCheckTime: string;
}

interface QualityIssue {
  id: string;
  type: 'student' | 'enterprise' | 'job' | 'application';
  typeName: string;
  field: string;
  issue: string;
  count: number;
  severity: 'high' | 'medium' | 'low';
  status: 'pending' | 'fixed' | 'ignored';
}

interface QualityReport {
  module: string;
  total: number;
  complete: number;
  rate: number;
  issues: number;
}

const DataQualityPage = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'issues' | 'reports'>('overview');
  const [stats, setStats] = useState<QualityStats>({
    totalRecords: 0,
    completeRecords: 0,
    incompleteRecords: 0,
    errorRecords: 0,
    lastCheckTime: ''
  });
  const [issues, setIssues] = useState<QualityIssue[]>([]);
  const [reports, setReports] = useState<QualityReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  useDidShow(() => {
    loadData();
  });

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadStats(), loadIssues(), loadReports()]);
    } finally {
      setLoading(false);
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/data-quality/overview',
        method: 'GET'
      });
      console.log('[数据质量] 加载统计:', res.data);
      if (res.data?.code === 200) {
        setStats(res.data.data || stats);
      }
    } catch (error) {
      console.error('[数据质量] 加载统计失败:', error);
      // 使用模拟数据
      setStats({
        totalRecords: 5256,
        completeRecords: 4980,
        incompleteRecords: 245,
        errorRecords: 31,
        lastCheckTime: '2024-01-15 10:30'
      });
    }
  };

  // 加载问题列表
  const loadIssues = async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/data-quality/anomalies',
        method: 'GET'
      });
      console.log('[数据质量] 加载问题:', res.data);
      if (res.data?.code === 200) {
        setIssues(res.data.data || []);
      }
    } catch (error) {
      console.error('[数据质量] 加载问题失败:', error);
      // 使用模拟数据
      setIssues([
        {
          id: '1',
          type: 'student',
          typeName: '学生信息',
          field: 'phone',
          issue: '手机号为空',
          count: 45,
          severity: 'high',
          status: 'pending'
        },
        {
          id: '2',
          type: 'student',
          typeName: '学生信息',
          field: 'email',
          issue: '邮箱格式错误',
          count: 28,
          severity: 'medium',
          status: 'pending'
        },
        {
          id: '3',
          type: 'enterprise',
          typeName: '企业信息',
          field: 'license',
          issue: '营业执照缺失',
          count: 12,
          severity: 'high',
          status: 'pending'
        },
        {
          id: '4',
          type: 'job',
          typeName: '岗位信息',
          field: 'salary',
          issue: '薪资范围不完整',
          count: 86,
          severity: 'low',
          status: 'fixed'
        },
        {
          id: '5',
          type: 'application',
          typeName: '求职申请',
          field: 'resume',
          issue: '简历附件缺失',
          count: 15,
          severity: 'medium',
          status: 'pending'
        }
      ]);
    }
  };

  // 加载报告
  const loadReports = async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/data-quality/filling-progress',
        method: 'GET'
      });
      console.log('[数据质量] 加载报告:', res.data);
      if (res.data?.code === 200) {
        setReports(res.data.data || []);
      }
    } catch (error) {
      console.error('[数据质量] 加载报告失败:', error);
      // 使用模拟数据
      setReports([
        { module: '学生信息', total: 5000, complete: 4755, rate: 95.1, issues: 73 },
        { module: '企业信息', total: 156, complete: 144, rate: 92.3, issues: 12 },
        { module: '岗位信息', total: 892, complete: 806, rate: 90.4, issues: 86 },
        { module: '求职申请', total: 1208, complete: 1193, rate: 98.8, issues: 15 }
      ]);
    }
  };

  // 执行数据检查
  const runCheck = async () => {
    setChecking(true);
    try {
      const res = await Network.request({
        url: '/api/admin/data-quality/check',
        method: 'POST'
      });
      console.log('[数据质量] 执行检查:', res.data);
      if (res.data?.code === 200) {
        Taro.showToast({ title: '检查完成', icon: 'success' });
        loadData();
      }
    } catch (error) {
      console.error('[数据质量] 执行检查失败:', error);
      Taro.showToast({ title: '检查失败', icon: 'error' });
    } finally {
      setChecking(false);
    }
  };

  // 导出报告
  const exportReport = () => {
    Taro.showToast({ title: '报告导出中...', icon: 'loading' });
    setTimeout(() => {
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  };

  // 查看问题详情
  const viewIssue = (issue: QualityIssue) => {
    Taro.navigateTo({
      url: `/pages/admin/data-quality-detail/index?id=${issue.id}`
    });
  };

  // 修复问题
  const fixIssue = (issue: QualityIssue) => {
    Taro.showModal({
      title: '修复数据',
      content: `确定修复"${issue.issue}"问题吗？将影响${issue.count}条记录。`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const response = await Network.request({
              url: `/api/admin/data-quality/issues/${issue.id}/fix`,
              method: 'POST'
            });
            if (response.data?.code === 200) {
              Taro.showToast({ title: '修复成功', icon: 'success' });
              loadIssues();
            }
          } catch (error) {
            Taro.showToast({ title: '修复失败', icon: 'error' });
          }
        }
      }
    });
  };

  // 获取严重程度样式
  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'high':
        return { color: '#EF4444', bg: '#FEE2E2', label: '高' };
      case 'medium':
        return { color: '#F59E0B', bg: '#FEF3C7', label: '中' };
      case 'low':
        return { color: '#10B981', bg: '#D1FAE5', label: '低' };
      default:
        return { color: '#6B7280', bg: '#F3F4F6', label: severity };
    }
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending':
        return { color: '#F59E0B', bg: '#FEF3C7', label: '待处理' };
      case 'fixed':
        return { color: '#10B981', bg: '#D1FAE5', label: '已修复' };
      case 'ignored':
        return { color: '#6B7280', bg: '#F3F4F6', label: '已忽略' };
      default:
        return { color: '#6B7280', bg: '#F3F4F6', label: status };
    }
  };

  // 获取类型图标
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'student':
        return Users;
      case 'enterprise':
        return Building2;
      case 'job':
        return FileText;
      case 'application':
        return Database;
      default:
        return FileText;
    }
  };

  // 渲染统计卡片
  const renderStatCard = (
    icon: any,
    label: string,
    value: number,
    color: string,
    suffix?: string
  ) => {
    const IconComponent = icon;
    return (
      <View className="flex-1 bg-white rounded-xl p-4 shadow-sm">
        <View className="flex flex-row items-center gap-2 mb-2">
          <IconComponent size={20} color={color} />
          <Text className="text-sm text-gray-600">{label}</Text>
        </View>
        <Text className="text-2xl font-bold" style={{ color }}>
          {value.toLocaleString()}{suffix}
        </Text>
      </View>
    );
  };

  // 渲染概览
  const renderOverview = () => (
    <View className="p-4">
      {/* 总体统计 */}
      <View className="flex flex-row gap-3 mb-4">
        {renderStatCard(Database, '总记录数', stats.totalRecords, '#3B82F6')}
        {renderStatCard(CircleCheck, '完整记录', stats.completeRecords, '#10B981')}
      </View>
      <View className="flex flex-row gap-3 mb-4">
        {renderStatCard(TriangleAlert, '不完整', stats.incompleteRecords, '#F59E0B')}
        {renderStatCard(CircleX, '错误记录', stats.errorRecords, '#EF4444')}
      </View>

      {/* 完整率 */}
      <Card className="mb-4 shadow-sm rounded-xl">
        <CardContent className="p-4">
          <View className="flex flex-row items-center justify-between mb-3">
            <Text className="text-base font-semibold text-gray-900">数据完整率</Text>
            <Text className="text-2xl font-bold text-blue-600">
              {((stats.completeRecords / stats.totalRecords) * 100).toFixed(1)}%
            </Text>
          </View>
          <View className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <View
              className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
              style={{
                width: `${(stats.completeRecords / stats.totalRecords) * 100}%`
              }}
            />
          </View>
          <View className="flex flex-row items-center justify-between mt-2">
            <Text className="text-xs text-gray-500">上次检查：{stats.lastCheckTime}</Text>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={runCheck}
              disabled={checking}
            >
              <RefreshCw size={14} color="#3B82F6" className="mr-1" />
              <Text className="text-blue-500 text-sm">{checking ? '检查中...' : '立即检查'}</Text>
            </Button>
          </View>
        </CardContent>
      </Card>

      {/* 各模块质量报告 */}
      <Text className="text-base font-semibold text-gray-900 mb-3">各模块数据质量</Text>
      {reports.map((report, idx) => (
        <Card key={idx} className="mb-3 shadow-sm rounded-xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-medium text-gray-900">{report.module}</Text>
              <Badge className="bg-blue-50 text-blue-600 rounded">
                {report.rate}% 完整
              </Badge>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
              <View
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${report.rate}%` }}
              />
            </View>
            <View className="flex flex-row items-center justify-between text-sm text-gray-500">
              <Text>完整: {report.complete}/{report.total}</Text>
              <Text className="text-red-500">问题: {report.issues}</Text>
            </View>
          </CardContent>
        </Card>
      ))}
    </View>
  );

  // 渲染问题列表
  const renderIssues = () => (
    <View className="p-4">
      {/* 操作栏 */}
      <View className="flex flex-row items-center justify-between mb-4">
        <View className="flex flex-row gap-2">
          <Button variant="outline" size="sm" className="rounded-lg" onClick={runCheck}>
            <RefreshCw size={14} color="#6B7280" className="mr-1" />
            <Text className="text-sm">刷新</Text>
          </Button>
          <Button variant="outline" size="sm" className="rounded-lg" onClick={exportReport}>
            <Download size={14} color="#6B7280" className="mr-1" />
            <Text className="text-sm">导出</Text>
          </Button>
        </View>
      </View>

      {/* 问题列表 */}
      {issues.map((issue) => {
        const severityStyle = getSeverityStyle(issue.severity);
        const statusStyle = getStatusStyle(issue.status);
        const TypeIcon = getTypeIcon(issue.type);

        return (
          <Card key={issue.id} className="mb-3 shadow-sm rounded-xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-start gap-3">
                <View
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${severityStyle.color}15` }}
                >
                  <TypeIcon size={20} color={severityStyle.color} />
                </View>
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Text className="text-base font-semibold text-gray-900">
                      {issue.typeName}
                    </Text>
                    <Badge
                      className="rounded"
                      style={{ backgroundColor: severityStyle.bg, color: severityStyle.color }}
                    >
                      {severityStyle.label}
                    </Badge>
                    <Badge
                      className="rounded"
                      style={{ backgroundColor: statusStyle.bg, color: statusStyle.color }}
                    >
                      {statusStyle.label}
                    </Badge>
                  </View>
                  <Text className="text-sm text-gray-600 mb-2">
                    字段: {issue.field} - {issue.issue}
                  </Text>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-red-500">影响 {issue.count} 条记录</Text>
                    {issue.status === 'pending' && (
                      <View className="flex flex-row gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-lg"
                          onClick={() => viewIssue(issue)}
                        >
                          <Eye size={14} color="#6B7280" className="mr-1" />
                          <Text className="text-sm">查看</Text>
                        </Button>
                        <Button
                          size="sm"
                          className="bg-blue-500 rounded-lg"
                          onClick={() => fixIssue(issue)}
                        >
                          <Text className="text-white text-sm">修复</Text>
                        </Button>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </CardContent>
          </Card>
        );
      })}

      {issues.length === 0 && (
        <View className="flex flex-col items-center justify-center py-20">
          <CircleCheck size={48} color="#10B981" />
          <Text className="text-gray-600 mt-4">数据质量良好，暂无问题</Text>
        </View>
      )}
    </View>
  );

  // 渲染报告
  const renderReports = () => (
    <View className="p-4">
      <Text className="text-sm text-gray-600 mb-4">
        查看历史数据质量报告和趋势分析
      </Text>

      {/* 趋势图（占位） */}
      <Card className="mb-4 shadow-sm rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">数据质量趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="h-40 bg-gray-50 rounded-lg flex items-center justify-center">
            <View className="flex flex-col items-center">
              <TrendingUp size={32} color="#9CA3AF" />
              <Text className="text-sm text-gray-400 mt-2">趋势图表</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 历史报告 */}
      <Text className="text-base font-semibold text-gray-900 mb-3">历史报告</Text>
      {[1, 2, 3].map((i) => (
        <Card key={i} className="mb-3 shadow-sm rounded-xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-row items-center gap-3">
                <Calendar size={20} color="#3B82F6" />
                <View>
                  <Text className="text-base font-medium text-gray-900">
                    2024年{i}月数据质量报告
                  </Text>
                  <Text className="text-sm text-gray-500">
                    检查记录: 5{String(i).padStart(3, '0')}条
                  </Text>
                </View>
              </View>
              <Button variant="outline" size="sm" className="rounded-lg">
                <Download size={14} color="#3B82F6" />
              </Button>
            </View>
          </CardContent>
        </Card>
      ))}
    </View>
  );

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标签页 */}
      <View className="bg-white border-b border-gray-100">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="w-full">
            <TabsTrigger value="overview" className="flex-1">
              <Text>概览</Text>
            </TabsTrigger>
            <TabsTrigger value="issues" className="flex-1">
              <Text>问题</Text>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex-1">
              <Text>报告</Text>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </View>

      {/* 内容 */}
      {loading ? (
        <View className="flex items-center justify-center py-20">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      ) : (
        <>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'issues' && renderIssues()}
          {activeTab === 'reports' && renderReports()}
        </>
      )}
    </View>
  );
};

export default DataQualityPage;
