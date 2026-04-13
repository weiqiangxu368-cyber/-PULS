import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  Ban,
  ArrowLeft,
  Search,
  Plus,
  TriangleAlert,
  Calendar,
  Trash2,
  ShieldAlert,
  Loader
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 招就处 - 企业黑名单管理页面
 */

// 黑名单类型
interface BlacklistItem {
  id: number;
  companyName: string;
  creditCode: string;
  reason: string;
  violationType: string;
  violationCount: number;
  blockedAt: string;
  blockedBy: string;
  status: 'active' | 'lifted';
  expireAt?: string;
}

// 违规类型配置
const violationTypeConfig: Record<string, { label: string; className: string }> = {
  fraud: { label: '虚假招聘', className: 'bg-red-50 text-red-600' },
  discrimination: { label: '歧视性要求', className: 'bg-orange-50 text-orange-600' },
  illegal: { label: '违法内容', className: 'bg-red-100 text-red-700' },
  harassment: { label: '骚扰求职者', className: 'bg-purple-50 text-purple-600' },
  breach: { label: '违约行为', className: 'bg-amber-50 text-amber-600' },
  other: { label: '其他违规', className: 'bg-gray-50 text-gray-600' }
};

const BlacklistPage = memo(() => {
  const [blacklist, setBlacklist] = useState<BlacklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  
  // 添加黑名单弹窗
  const [addDialog, setAddDialog] = useState<{
    open: boolean;
    companyName: string;
    creditCode: string;
    reason: string;
    violationType: string;
  }>({ open: false, companyName: '', creditCode: '', reason: '', violationType: 'other' });

  // 加载数据
  useEffect(() => {
    loadBlacklist();
  }, []);

  const loadBlacklist = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/admin/blacklist',
        method: 'GET',
        data: { keyword: searchKeyword },
      });

      if (res.data.code === 200) {
        setBlacklist(res.data.data || []);
      }
    } catch (error) {
      console.error('[Blacklist] Load error:', error);
      // 使用模拟数据
      setBlacklist([
        {
          id: 1,
          companyName: '某某金融公司',
          creditCode: '91110000XXXXXXXXXX',
          reason: '涉嫌虚假招聘，多次收到学生投诉',
          violationType: 'fraud',
          violationCount: 3,
          blockedAt: '2024-03-15',
          blockedBy: '张老师',
          status: 'active'
        },
        {
          id: 2,
          companyName: '某某教育机构',
          creditCode: '91110000YYYYYYYYYY',
          reason: '招聘内容存在性别歧视',
          violationType: 'discrimination',
          violationCount: 2,
          blockedAt: '2024-03-10',
          blockedBy: '李老师',
          status: 'active'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 下拉刷新
  usePullDownRefresh(() => {
    loadBlacklist().then(() => {
      Taro.stopPullDownRefresh();
    });
  });

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 添加黑名单
  const handleAdd = useCallback(() => {
    setAddDialog({
      open: true,
      companyName: '',
      creditCode: '',
      reason: '',
      violationType: 'other'
    });
  }, []);

  // 提交添加
  const submitAdd = async () => {
    if (!addDialog.companyName.trim()) {
      Taro.showToast({ title: '请输入企业名称', icon: 'none' });
      return;
    }
    if (!addDialog.creditCode.trim()) {
      Taro.showToast({ title: '请输入统一社会信用代码', icon: 'none' });
      return;
    }
    if (!addDialog.reason.trim()) {
      Taro.showToast({ title: '请输入拉黑原因', icon: 'none' });
      return;
    }

    try {
      Taro.showLoading({ title: '添加中...' });
      
      const res = await Network.request({
        url: '/api/admin/blacklist',
        method: 'POST',
        data: addDialog,
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({ title: '添加成功', icon: 'success' });
        setAddDialog({ open: false, companyName: '', creditCode: '', reason: '', violationType: 'other' });
        loadBlacklist();
      } else {
        Taro.showToast({ title: res.data.message || '添加失败', icon: 'none' });
      }
    } catch (error) {
      Taro.hideLoading();
      console.error('[Add Blacklist] Error:', error);
      Taro.showToast({ title: '添加失败', icon: 'none' });
    }
  };

  // 移出黑名单
  const handleRemove = useCallback((item: BlacklistItem) => {
    Taro.showModal({
      title: '确认移出',
      content: `确认将"${item.companyName}"移出黑名单？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/admin/blacklist/${item.id}`,
              method: 'DELETE',
            });

            if (result.data.code === 200) {
              Taro.showToast({ title: '已移出', icon: 'success' });
              loadBlacklist();
            } else {
              Taro.showToast({ title: result.data.message || '操作失败', icon: 'none' });
            }
          } catch (error) {
            console.error('[Remove Blacklist] Error:', error);
            Taro.showToast({ title: '操作失败', icon: 'none' });
          }
        }
      },
    });
  }, []);

  // 搜索
  const handleSearch = useCallback(() => {
    loadBlacklist();
  }, [searchKeyword]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <View className="flex flex-row items-center gap-2 ml-3">
            <Ban size={20} color="#DC2626" />
            <Text className="text-lg font-semibold text-gray-900">企业黑名单</Text>
          </View>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View 
            className="px-3 py-2 rounded-lg bg-blue-600 flex flex-row items-center gap-1"
            onClick={handleAdd}
          >
            <Plus size={14} color="#FFFFFF" />
            <Text className="text-xs text-white">添加</Text>
          </View>
        </View>
      </View>

      {/* 搜索栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
            <Search size={16} color="#9CA3AF" />
            <View className="flex-1">
              <Input
                className="bg-transparent border-0 p-0 h-auto"
                placeholder="搜索企业名称或信用代码..."
                value={searchKeyword}
                onInput={(e) => setSearchKeyword(e.detail.value)}
                onConfirm={handleSearch}
              />
            </View>
          </View>
          <Button size="sm" onClick={handleSearch}>搜索</Button>
        </View>
      </View>

      {/* 说明卡片 */}
      <View className="px-4 py-3 flex-shrink-0">
        <View className="bg-red-50 rounded-xl p-3">
          <View className="flex flex-row items-start gap-2">
            <ShieldAlert size={16} color="#DC2626" className="mt-1" />
            <View className="flex-1">
              <Text className="text-sm text-red-800 font-medium">黑名单说明</Text>
              <Text className="text-xs text-red-600 mt-1">
                被列入黑名单的企业将无法注册、发布岗位或参加招聘会。系统会自动拦截相同统一社会信用代码的企业注册申请。
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 黑名单列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Loader size={32} color="#DC2626" className="animate-spin" />
            </View>
          ) : blacklist.length === 0 ? (
            <View className="shadow-sm rounded-2xl bg-white p-8 flex flex-col items-center justify-center mt-4">
              <Ban size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无黑名单记录</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {blacklist.map(item => {
                const typeInfo = violationTypeConfig[item.violationType] || violationTypeConfig.other;
                
                return (
                  <View key={item.id} className="shadow-sm rounded-2xl bg-white p-4">
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-2">
                        <View className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                          <Ban size={20} color="#DC2626" />
                        </View>
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{item.companyName}</Text>
                          <Text className="text-xs text-gray-500">{item.creditCode}</Text>
                        </View>
                      </View>
                      <Badge className={typeInfo.className}>{typeInfo.label}</Badge>
                    </View>

                    {/* 拉黑原因 */}
                    <View className="mb-3 pb-3 border-b border-gray-100">
                      <Text className="text-xs text-gray-500 mb-1">拉黑原因</Text>
                      <Text className="text-sm text-gray-700">{item.reason}</Text>
                    </View>

                    {/* 详细信息 */}
                    <View className="flex flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                      <View className="flex flex-row items-center gap-4">
                        <View className="flex flex-col">
                          <Text className="text-sm font-medium text-gray-900">{item.violationCount}</Text>
                          <Text className="text-xs text-gray-500">违规次数</Text>
                        </View>
                        <View className="flex flex-col">
                          <View className="flex flex-row items-center gap-1">
                            <Calendar size={12} color="#9CA3AF" />
                            <Text className="text-sm text-gray-600">{item.blockedAt}</Text>
                          </View>
                          <Text className="text-xs text-gray-500">拉黑日期</Text>
                        </View>
                      </View>
                      <Text className="text-xs text-gray-400">操作人：{item.blockedBy}</Text>
                    </View>

                    {/* 操作按钮 */}
                    <View className="flex flex-row items-center justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-200 text-gray-600"
                        onClick={() => handleRemove(item)}
                      >
                        <View className="flex flex-row items-center gap-1">
                          <Trash2 size={14} color="#6B7280" />
                          <Text>移出黑名单</Text>
                        </View>
                      </Button>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 添加黑名单弹窗 */}
      <Dialog open={addDialog.open} onOpenChange={() => setAddDialog(prev => ({ ...prev, open: false }))}>
        <DialogContent className="max-w-[90vw]">
          <DialogHeader>
            <DialogTitle className="flex flex-row items-center gap-2">
              <Ban size={20} color="#DC2626" />
              <Text>添加黑名单</Text>
            </DialogTitle>
          </DialogHeader>
          
          <View className="py-4">
            {/* 企业名称 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">企业名称 *</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3">
                <Input
                  className="bg-transparent w-full"
                  placeholder="请输入企业名称"
                  value={addDialog.companyName}
                  onInput={(e) => setAddDialog(prev => ({ ...prev, companyName: e.detail.value }))}
                />
              </View>
            </View>

            {/* 统一社会信用代码 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">统一社会信用代码 *</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3">
                <Input
                  className="bg-transparent w-full"
                  placeholder="请输入18位信用代码"
                  value={addDialog.creditCode}
                  onInput={(e) => setAddDialog(prev => ({ ...prev, creditCode: e.detail.value }))}
                />
              </View>
            </View>

            {/* 违规类型 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">违规类型</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {Object.entries(violationTypeConfig).map(([key, config]) => (
                  <Badge
                    key={key}
                    className={`${addDialog.violationType === key ? config.className : 'bg-gray-100 text-gray-600'}`}
                    onClick={() => setAddDialog(prev => ({ ...prev, violationType: key }))}
                  >
                    {config.label}
                  </Badge>
                ))}
              </View>
            </View>

            {/* 拉黑原因 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">拉黑原因 *</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3">
                <Input
                  className="bg-transparent w-full"
                  placeholder="请输入拉黑原因"
                  value={addDialog.reason}
                  onInput={(e) => setAddDialog(prev => ({ ...prev, reason: e.detail.value }))}
                />
              </View>
            </View>

            {/* 警告提示 */}
            <View className="bg-amber-50 rounded-xl p-3">
              <View className="flex flex-row items-start gap-2">
                <TriangleAlert size={14} color="#F59E0B" className="mt-1" />
                <Text className="text-xs text-amber-700">
                  添加黑名单后，该企业将无法在本平台进行任何操作。请确保信息准确无误。
                </Text>
              </View>
            </View>
          </View>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialog(prev => ({ ...prev, open: false }))}>
              取消
            </Button>
            <Button onClick={submitAdd}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
});

BlacklistPage.displayName = 'BlacklistPage';

export default BlacklistPage;
