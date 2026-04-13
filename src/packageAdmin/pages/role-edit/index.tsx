import { useState } from 'react'
import { View, Text, Input, Textarea, Checkbox } from '@tarojs/components'
import Taro, { useRouter, useDidShow } from '@tarojs/taro'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Save } from 'lucide-react-taro'
import { Network } from '@/network'

/**
 * 角色编辑页面
 */

interface Permission {
  id: string;
  name: string;
  code: string;
  module: string;
  description: string;
}

interface RoleForm {
  name: string;
  code: string;
  description: string;
  permissions: string[];
}

const RoleEditPage = () => {
  const router = useRouter();
  const { id } = router.params;
  const isEdit = !!id;

  const [form, setForm] = useState<RoleForm>({
    name: '',
    code: '',
    description: '',
    permissions: []
  });
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useDidShow(() => {
    loadPermissions();
    if (isEdit) {
      loadRole();
    }
  });

  // 加载所有权限
  const loadPermissions = async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/permissions/all',
        method: 'GET'
      });
      console.log('[角色编辑] 加载权限:', res.data);
      if (res.data?.code === 200) {
        setAllPermissions(res.data.data || []);
      }
    } catch (error) {
      console.error('[角色编辑] 加载权限失败:', error);
      // 使用模拟数据
      setAllPermissions([
        { id: '1', name: '用户管理', code: 'user', module: '系统管理', description: '管理系统用户' },
        { id: '2', name: '角色管理', code: 'role', module: '系统管理', description: '管理角色权限' },
        { id: '3', name: '学生管理', code: 'student', module: '业务管理', description: '管理学生信息' },
        { id: '4', name: '企业管理', code: 'enterprise', module: '业务管理', description: '管理企业信息' },
        { id: '5', name: '岗位管理', code: 'job', module: '业务管理', description: '管理岗位信息' },
        { id: '6', name: '招聘会管理', code: 'jobfair', module: '业务管理', description: '管理招聘会' },
        { id: '7', name: '简历管理', code: 'resume', module: '业务管理', description: '管理简历信息' },
        { id: '8', name: '数据报表', code: 'report', module: '数据统计', description: '查看统计报表' },
        { id: '9', name: '学院报表', code: 'college_report', module: '数据统计', description: '学院数据报表' },
        { id: '10', name: '系统配置', code: 'system_config', module: '系统管理', description: '系统参数配置' }
      ]);
    }
  };

  // 加载角色信息
  const loadRole = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/admin/permissions/roles/${id}`,
        method: 'GET'
      });
      console.log('[角色编辑] 加载角色:', res.data);
      if (res.data?.code === 200 && res.data.data) {
        setForm({
          name: res.data.data.name,
          code: res.data.data.code,
          description: res.data.data.description,
          permissions: res.data.data.permissions || []
        });
      }
    } catch (error) {
      console.error('[角色编辑] 加载角色失败:', error);
      Taro.showToast({ title: '加载失败', icon: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // 更新表单字段
  const updateField = (field: keyof RoleForm, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // 切换权限
  const togglePermission = (code: string) => {
    setForm((prev) => {
      const permissions = prev.permissions.includes(code)
        ? prev.permissions.filter((p) => p !== code)
        : [...prev.permissions, code];
      return { ...prev, permissions };
    });
  };

  // 全选/取消全选模块权限
  const toggleModulePermissions = (module: string, checked: boolean) => {
    const modulePerms = allPermissions
      .filter((p) => p.module === module)
      .map((p) => p.code);

    setForm((prev) => {
      let permissions = [...prev.permissions];
      if (checked) {
        // 添加模块所有权限
        modulePerms.forEach((code) => {
          if (!permissions.includes(code)) {
            permissions.push(code);
          }
        });
      } else {
        // 移除模块所有权限
        permissions = permissions.filter((p) => !modulePerms.includes(p));
      }
      return { ...prev, permissions };
    });
  };

  // 保存角色
  const saveRole = async () => {
    // 验证表单
    if (!form.name.trim()) {
      Taro.showToast({ title: '请输入角色名称', icon: 'none' });
      return;
    }
    if (!form.code.trim()) {
      Taro.showToast({ title: '请输入角色编码', icon: 'none' });
      return;
    }
    if (form.permissions.length === 0) {
      Taro.showToast({ title: '请至少选择一个权限', icon: 'none' });
      return;
    }

    setSaving(true);
    try {
      const url = isEdit ? `/api/admin/roles/${id}` : '/api/admin/roles';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await Network.request({
        url,
        method,
        data: form
      });
      console.log('[角色编辑] 保存结果:', res.data);

      if (res.data?.code === 200) {
        Taro.showToast({ title: '保存成功', icon: 'success' });
        setTimeout(() => {
          Taro.navigateBack();
        }, 1500);
      } else {
        Taro.showToast({ title: res.data?.message || '保存失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[角色编辑] 保存失败:', error);
      Taro.showToast({ title: '保存失败', icon: 'error' });
    } finally {
      setSaving(false);
    }
  };

  // 按模块分组权限
  const groupedPermissions = allPermissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 pb-24">
      {/* 基本信息 */}
      <Card className="mx-4 mt-4 shadow-sm rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="mb-4">
            <Text className="block text-sm text-gray-600 mb-2">角色名称 *</Text>
            <View className="bg-gray-50 rounded-xl px-3 py-2">
              <Input
                className="w-full bg-transparent"
                placeholder="请输入角色名称"
                value={form.name}
                onInput={(e) => updateField('name', e.detail.value)}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="block text-sm text-gray-600 mb-2">角色编码 *</Text>
            <View className="bg-gray-50 rounded-xl px-3 py-2">
              <Input
                className="w-full bg-transparent"
                placeholder="请输入角色编码（英文）"
                value={form.code}
                onInput={(e) => updateField('code', e.detail.value)}
              />
            </View>
            <Text className="text-xs text-gray-400 mt-1">角色编码用于系统识别，建议使用英文</Text>
          </View>

          <View>
            <Text className="block text-sm text-gray-600 mb-2">角色描述</Text>
            <View className="bg-gray-50 rounded-xl p-3">
              <Textarea
                style={{ width: '100%', minHeight: '80px', backgroundColor: 'transparent' }}
                placeholder="请输入角色描述..."
                maxlength={200}
                value={form.description}
                onInput={(e) => updateField('description', e.detail.value)}
              />
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 权限配置 */}
      <Card className="mx-4 mt-4 shadow-sm rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">权限配置</CardTitle>
        </CardHeader>
        <CardContent>
          <Text className="text-sm text-gray-600 mb-3">
            已选择 {form.permissions.length} 项权限
          </Text>

          {Object.entries(groupedPermissions).map(([module, perms]) => {
            const modulePerms = perms.map((p) => p.code);
            const selectedCount = modulePerms.filter((p) => form.permissions.includes(p)).length;
            const isAllSelected = selectedCount === modulePerms.length;

            return (
              <View key={module} className="mb-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm font-semibold text-gray-700">{module}</Text>
                  <View
                    className="flex flex-row items-center gap-2"
                    onClick={() => toggleModulePermissions(module, !isAllSelected)}
                  >
                    <Checkbox
                      checked={isAllSelected}
                      value={module}
                      color="#3B82F6"
                    />
                    <Text className="text-xs text-gray-500">
                      {selectedCount}/{modulePerms.length}
                    </Text>
                  </View>
                </View>

                <View className="bg-gray-50 rounded-xl p-3">
                  {perms.map((perm) => {
                    const isSelected = form.permissions.includes(perm.code);
                    return (
                      <View
                        key={perm.id}
                        className="flex flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0"
                        onClick={() => togglePermission(perm.code)}
                      >
                        <View className="flex-1">
                          <Text className="text-sm text-gray-900">{perm.name}</Text>
                          <Text className="text-xs text-gray-500">{perm.description}</Text>
                        </View>
                        <Checkbox
                          checked={isSelected}
                          value={perm.code}
                          color="#3B82F6"
                        />
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </CardContent>
      </Card>

      {/* 底部操作栏 */}
      <View
        className="fixed left-0 right-0 bg-white border-t border-gray-100 p-4"
        style={{ bottom: 0 }}
      >
        <Button
          className="w-full bg-blue-500 rounded-xl"
          onClick={saveRole}
          disabled={saving}
        >
          <Save size={18} color="#FFF" className="mr-2" />
          <Text className="text-white">{saving ? '保存中...' : '保存'}</Text>
        </Button>
      </View>
    </View>
  );
};

export default RoleEditPage;
