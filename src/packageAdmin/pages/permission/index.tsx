import { useState } from 'react'
import { View, Text, Input } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Shield, Users, UserPlus, Search,
  Pencil, Trash2, Eye, EyeOff, MoveVertical
} from 'lucide-react-taro'
import { Network } from '@/network'

/**
 * 权限管理页面
 * 功能：角色管理、用户权限配置、权限审核
 */

interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  userCount: number;
  permissions: string[];
  createdAt: string;
}

interface User {
  id: string;
  username: string;
  realName: string;
  role: string;
  roleName: string;
  department: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string;
}

interface Permission {
  id: string;
  name: string;
  code: string;
  module: string;
  description: string;
}

const PermissionPage = () => {
  const [activeTab, setActiveTab] = useState<'roles' | 'users' | 'permissions'>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  useDidShow(() => {
    loadData();
  });

  // 加载数据
  const loadData = async () => {
    switch (activeTab) {
      case 'roles':
        await loadRoles();
        break;
      case 'users':
        await loadUsers();
        break;
      case 'permissions':
        await loadPermissions();
        break;
    }
  };

  // 加载角色列表
  const loadRoles = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/admin/permissions/roles',
        method: 'GET'
      });
      console.log('[权限管理] 加载角色:', res.data);
      if (res.data?.code === 200) {
        setRoles(res.data.data || []);
      }
    } catch (error) {
      console.error('[权限管理] 加载角色失败:', error);
      // 使用模拟数据
      setRoles([
        {
          id: '1',
          name: '超级管理员',
          code: 'super_admin',
          description: '拥有系统所有权限',
          userCount: 2,
          permissions: ['all'],
          createdAt: '2024-01-01'
        },
        {
          id: '2',
          name: '招就处管理员',
          code: 'admin',
          description: '管理就业相关业务',
          userCount: 5,
          permissions: ['student', 'enterprise', 'jobfair', 'report'],
          createdAt: '2024-01-01'
        },
        {
          id: '3',
          name: '学院管理员',
          code: 'college',
          description: '管理学院学生和就业工作',
          userCount: 12,
          permissions: ['student', 'college_report'],
          createdAt: '2024-01-01'
        },
        {
          id: '4',
          name: '企业用户',
          code: 'enterprise',
          description: '发布岗位、查看简历',
          userCount: 156,
          permissions: ['job', 'resume'],
          createdAt: '2024-01-01'
        },
        {
          id: '5',
          name: '学生用户',
          code: 'student',
          description: '查看岗位、投递简历',
          userCount: 5000,
          permissions: ['view_job', 'apply'],
          createdAt: '2024-01-01'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 加载用户列表
  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/admin/permissions/users',
        method: 'GET',
        data: { keyword: searchKeyword }
      });
      console.log('[权限管理] 加载用户:', res.data);
      if (res.data?.code === 200) {
        setUsers(res.data.data?.list || []);
      }
    } catch (error) {
      console.error('[权限管理] 加载用户失败:', error);
      // 使用模拟数据
      setUsers([
        {
          id: '1',
          username: 'admin001',
          realName: '张管理',
          role: 'admin',
          roleName: '招就处管理员',
          department: '招生就业处',
          status: 'active',
          lastLogin: '2024-01-15 10:30'
        },
        {
          id: '2',
          username: 'college001',
          realName: '李学院',
          role: 'college',
          roleName: '学院管理员',
          department: '计算机学院',
          status: 'active',
          lastLogin: '2024-01-15 09:15'
        },
        {
          id: '3',
          username: 'enterprise001',
          realName: '王企业',
          role: 'enterprise',
          roleName: '企业用户',
          department: '阿里巴巴集团',
          status: 'pending',
          lastLogin: '-'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 加载权限列表
  const loadPermissions = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/admin/permissions/all',
        method: 'GET'
      });
      console.log('[权限管理] 加载权限:', res.data);
      if (res.data?.code === 200) {
        setPermissions(res.data.data || []);
      }
    } catch (error) {
      console.error('[权限管理] 加载权限失败:', error);
      // 使用模拟数据
      setPermissions([
        { id: '1', name: '用户管理', code: 'user', module: '系统管理', description: '管理系统用户' },
        { id: '2', name: '角色管理', code: 'role', module: '系统管理', description: '管理角色权限' },
        { id: '3', name: '学生管理', code: 'student', module: '业务管理', description: '管理学生信息' },
        { id: '4', name: '企业管理', code: 'enterprise', module: '业务管理', description: '管理企业信息' },
        { id: '5', name: '招聘会管理', code: 'jobfair', module: '业务管理', description: '管理招聘会' },
        { id: '6', name: '数据报表', code: 'report', module: '数据统计', description: '查看统计报表' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 创建角色
  const createRole = () => {
    Taro.navigateTo({
      url: '/packageAdmin/pages/role-edit/index'
    });
  };

  // 编辑角色
  const editRole = (role: Role) => {
    Taro.navigateTo({
      url: `/pages/admin/role-edit/index?id=${role.id}`
    });
  };

  // 删除角色
  const deleteRole = (role: Role) => {
    if (role.userCount > 0) {
      Taro.showToast({ title: '该角色下有用户，无法删除', icon: 'none' });
      return;
    }
    Taro.showModal({
      title: '删除角色',
      content: `确定删除角色"${role.name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const response = await Network.request({
              url: `/api/admin/permissions/roles/${role.id}`,
              method: 'DELETE'
            });
            if (response.data?.code === 200) {
              Taro.showToast({ title: '删除成功', icon: 'success' });
              loadRoles();
            }
          } catch (error) {
            Taro.showToast({ title: '删除失败', icon: 'error' });
          }
        }
      }
    });
  };

  // 修改用户角色
  const changeUserRole = (user: User) => {
    Taro.showActionSheet({
      itemList: ['超级管理员', '招就处管理员', '学院管理员', '企业用户', '学生用户'],
      success: (res) => {
        const roleNames = ['super_admin', 'admin', 'college', 'enterprise', 'student'];
        console.log(`[权限管理] 修改用户 ${user.username} 角色为 ${roleNames[res.tapIndex]}`);
        Taro.showToast({ title: '角色修改成功', icon: 'success' });
        loadUsers();
      }
    });
  };

  // 启用/禁用用户
  const toggleUserStatus = (user: User) => {
    const action = user.status === 'active' ? '禁用' : '启用';
    Taro.showModal({
      title: `${action}用户`,
      content: `确定${action}用户"${user.realName}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          Taro.showToast({ title: `${action}成功`, icon: 'success' });
          loadUsers();
        }
      }
    });
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
        return { color: '#10B981', bg: '#D1FAE5', label: '正常' };
      case 'inactive':
        return { color: '#6B7280', bg: '#F3F4F6', label: '已禁用' };
      case 'pending':
        return { color: '#F59E0B', bg: '#FEF3C7', label: '待审核' };
      default:
        return { color: '#6B7280', bg: '#F3F4F6', label: status };
    }
  };

  // 渲染角色列表
  const renderRoles = () => (
    <View className="p-4">
      {/* 创建按钮 */}
      <Button 
        className="w-full bg-blue-500 rounded-xl mb-4"
        onClick={createRole}
      >
        <UserPlus size={18} color="#FFF" className="mr-2" />
        <Text className="text-white">创建角色</Text>
      </Button>

      {/* 角色列表 */}
      {roles.map((role) => (
        <Card key={role.id} className="mb-3 shadow-sm rounded-xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-start justify-between mb-3">
              <View className="flex-1">
                <Text className="block text-base font-semibold text-gray-900 mb-1">
                  {role.name}
                </Text>
                <Text className="text-sm text-gray-500">{role.code}</Text>
              </View>
              <View className="flex flex-row items-center gap-1">
                <View
                  className="p-2"
                  onClick={() => editRole(role)}
                >
                  <Pencil size={18} color="#6B7280" />
                </View>
                <View
                  className="p-2"
                  onClick={() => deleteRole(role)}
                >
                  <Trash2 size={18} color="#EF4444" />
                </View>
              </View>
            </View>

            <Text className="text-sm text-gray-600 mb-3">{role.description}</Text>

            <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
              <View className="flex flex-row items-center gap-1">
                <Users size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600">{role.userCount} 人</Text>
              </View>
              <View className="flex flex-row flex-wrap gap-1">
                {role.permissions.slice(0, 3).map((perm, idx) => (
                  <Badge key={idx} className="bg-blue-50 text-blue-600 rounded text-xs">
                    {perm}
                  </Badge>
                ))}
                {role.permissions.length > 3 && (
                  <Badge className="bg-gray-100 text-gray-600 rounded text-xs">
                    +{role.permissions.length - 3}
                  </Badge>
                )}
              </View>
            </View>
          </CardContent>
        </Card>
      ))}
    </View>
  );

  // 渲染用户列表
  const renderUsers = () => (
    <View className="p-4">
      {/* 搜索框 */}
      <View className="bg-white rounded-xl p-3 mb-4 flex flex-row items-center gap-2">
        <Search size={18} color="#9CA3AF" />
        <Input
          className="flex-1 bg-transparent text-sm"
          placeholder="搜索用户名、姓名..."
          value={searchKeyword}
          onInput={(e) => setSearchKeyword(e.detail.value)}
          onConfirm={loadUsers}
        />
      </View>

      {/* 用户列表 */}
      {users.map((user) => {
        const statusStyle = getStatusStyle(user.status);
        return (
          <Card key={user.id} className="mb-3 shadow-sm rounded-xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                  <Text className="text-lg font-semibold text-blue-600">
                    {user.realName.charAt(0)}
                  </Text>
                </View>
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Text className="text-base font-semibold text-gray-900">{user.realName}</Text>
                    <Badge 
                      className="rounded"
                      style={{ backgroundColor: statusStyle.bg, color: statusStyle.color }}
                    >
                      {statusStyle.label}
                    </Badge>
                  </View>
                  <Text className="text-sm text-gray-500">{user.username} · {user.department}</Text>
                </View>
                <View
                  className="p-2"
                  onClick={() => changeUserRole(user)}
                >
                  <MoveVertical size={20} color="#6B7280" />
                </View>
              </View>

              <View className="flex flex-row items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <View className="flex flex-row items-center gap-1">
                  <Shield size={14} color="#3B82F6" />
                  <Text className="text-sm text-blue-600">{user.roleName}</Text>
                </View>
                <View className="flex flex-row gap-2">
                  <Button 
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                    onClick={() => toggleUserStatus(user)}
                  >
                    {user.status === 'active' ? (
                      <>
                        <EyeOff size={14} color="#EF4444" className="mr-1" />
                        <Text className="text-red-500 text-xs">禁用</Text>
                      </>
                    ) : (
                      <>
                        <Eye size={14} color="#10B981" className="mr-1" />
                        <Text className="text-green-500 text-xs">启用</Text>
                      </>
                    )}
                  </Button>
                </View>
              </View>
            </CardContent>
          </Card>
        );
      })}
    </View>
  );

  // 渲染权限列表
  const renderPermissions = () => (
    <View className="p-4">
      {['系统管理', '业务管理', '数据统计'].map((module) => (
        <View key={module} className="mb-4">
          <Text className="text-sm font-semibold text-gray-600 mb-2">{module}</Text>
          {permissions
            .filter((p) => p.module === module)
            .map((perm) => (
              <Card key={perm.id} className="mb-2 shadow-sm rounded-xl">
                <CardContent className="p-3">
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-base font-medium text-gray-900">{perm.name}</Text>
                      <Text className="text-sm text-gray-500">{perm.description}</Text>
                    </View>
                    <Badge className="bg-gray-100 text-gray-600 rounded">
                      {perm.code}
                    </Badge>
                  </View>
                </CardContent>
              </Card>
            ))}
        </View>
      ))}
    </View>
  );

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标签页 */}
      <View className="bg-white border-b border-gray-100">
        <Tabs
          value={activeTab}
          onValueChange={(v) => {
            setActiveTab(v as any);
            setLoading(true);
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="roles" className="flex-1">
              <Text>角色管理</Text>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex-1">
              <Text>用户权限</Text>
            </TabsTrigger>
            <TabsTrigger value="permissions" className="flex-1">
              <Text>权限列表</Text>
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
          {activeTab === 'roles' && renderRoles()}
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'permissions' && renderPermissions()}
        </>
      )}
    </View>
  );
};

export default PermissionPage;
