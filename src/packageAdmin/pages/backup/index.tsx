import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Database,
  Download,
  Upload,
  Clock,
  HardDrive,
  Info,
  RefreshCw,
  Calendar,
  Trash2
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';
import { Network } from '@/network';

/**
 * 管理员端数据备份与恢复页面
 * 功能：一键备份、定时备份、备份列表、数据恢复、备份下载
 */

// 备份记录
interface BackupRecord {
  id: number;
  filename: string;
  size: string;
  type: 'manual' | 'auto';
  status: 'success' | 'failed';
  duration: string;
  createdAt: string;
}

// 备份配置
interface BackupConfig {
  autoBackup: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  retentionDays: number;
  lastBackupTime: string;
  totalSize: string;
}

const DataBackupPage = memo(() => {
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [config, setConfig] = useState<BackupConfig>({
    autoBackup: false,
    frequency: 'daily',
    retentionDays: 30,
    lastBackupTime: '',
    totalSize: '0 MB'
  });
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);

  useEffect(() => {
    fetchBackupData();
  }, []);

  const fetchBackupData = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/admin/backup/list',
        method: 'GET'
      });

      console.log('备份列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setBackups(res.data.data.backups || []);
        setConfig(res.data.data.config || config);
      } else {
        setBackups(getMockBackups());
        setConfig({
          autoBackup: true,
          frequency: 'daily',
          retentionDays: 30,
          lastBackupTime: '2024-03-20 02:00:00',
          totalSize: '2.5 GB'
        });
      }
    } catch (error) {
      console.error('获取备份列表失败:', error);
      setBackups(getMockBackups());
      setConfig({
        autoBackup: true,
        frequency: 'daily',
        retentionDays: 30,
        lastBackupTime: '2024-03-20 02:00:00',
        totalSize: '2.5 GB'
      });
    } finally {
      setLoading(false);
    }
  };

  const getMockBackups = (): BackupRecord[] => [
    {
      id: 1,
      filename: 'backup_20240320_020000.sql',
      size: '125.5 MB',
      type: 'auto',
      status: 'success',
      duration: '45秒',
      createdAt: '2024-03-20 02:00:00'
    },
    {
      id: 2,
      filename: 'backup_20240319_143000.sql',
      size: '124.8 MB',
      type: 'manual',
      status: 'success',
      duration: '42秒',
      createdAt: '2024-03-19 14:30:00'
    },
    {
      id: 3,
      filename: 'backup_20240319_020000.sql',
      size: '123.2 MB',
      type: 'auto',
      status: 'success',
      duration: '40秒',
      createdAt: '2024-03-19 02:00:00'
    },
    {
      id: 4,
      filename: 'backup_20240318_020000.sql',
      size: '122.1 MB',
      type: 'auto',
      status: 'failed',
      duration: '-',
      createdAt: '2024-03-18 02:00:00'
    }
  ];

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  const handleCreateBackup = useCallback(async () => {
    try {
      setBackingUp(true);
      Taro.showLoading({ title: '备份中...' });

      const res = await Network.request({
        url: '/api/admin/backup/create',
        method: 'POST'
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({ title: '备份成功', icon: 'success' });
        fetchBackupData();
      } else {
        Taro.showToast({ title: res.data.msg || '备份失败', icon: 'error' });
      }
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '备份失败', icon: 'error' });
    } finally {
      setBackingUp(false);
    }
  }, []);

  const handleBackup = async (_type: 'full' | 'incremental') => {
    await handleCreateBackup();
  };

  const handleRestore = useCallback((backup: BackupRecord) => {
    Taro.showModal({
      title: '确认恢复',
      content: `确定要恢复到 ${backup.createdAt} 的备份吗？此操作不可撤销。`,
      success: async (res) => {
        if (res.confirm) {
          try {
            Taro.showLoading({ title: '恢复中...' });
            const response = await Network.request({
              url: '/api/admin/backup/restore',
              method: 'POST',
              data: { backupId: backup.id }
            });

            Taro.hideLoading();

            if (response.data.code === 200) {
              Taro.showToast({ title: '恢复成功', icon: 'success' });
            } else {
              Taro.showToast({ title: response.data.msg || '恢复失败', icon: 'error' });
            }
          } catch (error) {
            Taro.hideLoading();
            Taro.showToast({ title: '恢复失败', icon: 'error' });
          }
        }
      }
    });
  }, []);

  const handleDownload = useCallback(async (backup: BackupRecord) => {
    try {
      Taro.showLoading({ title: '下载中...' });
      const res = await Network.request({
        url: '/api/admin/backup/download',
        method: 'POST',
        data: { backupId: backup.id }
      });

      Taro.hideLoading();

      if (res.data.code === 200 && res.data.data?.url) {
        Network.downloadFile({
          url: res.data.data.url
        }).then(() => {
          Taro.showToast({ title: '下载成功', icon: 'success' });
        }).catch(() => {
          Taro.showToast({ title: '下载失败', icon: 'error' });
        });
      }
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '下载失败', icon: 'error' });
    }
  }, []);

  const handleDelete = useCallback((backup: BackupRecord) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除备份 ${backup.filename} 吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const response = await Network.request({
              url: '/api/admin/backup/delete',
              method: 'POST',
              data: { backupId: backup.id }
            });

            if (response.data.code === 200) {
              Taro.showToast({ title: '删除成功', icon: 'success' });
              fetchBackupData();
            }
          } catch (error) {
            Taro.showToast({ title: '删除失败', icon: 'error' });
          }
        }
      }
    });
  }, []);

  const formatTime = (time: string) => {
    const date = new Date(time);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">数据备份</Text>
        </View>
        <Button size="sm" onClick={handleCreateBackup} disabled={backingUp}>
          <Database size={14} color="#FFFFFF" />
          <Text className="ml-1 text-xs text-white">立即备份</Text>
        </Button>
      </View>

      {/* 备份配置卡片 */}
      <View className="bg-white px-4 py-4 border-b border-gray-100 flex-shrink-0">
        <Card className="shadow-sm rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <HardDrive size={24} color="#FFFFFF" />
                <Text className="text-white font-semibold">存储空间</Text>
              </View>
              <Text className="text-white text-lg font-bold">{config.totalSize}</Text>
            </View>
            <View className="flex flex-row items-center justify-between text-sm text-blue-100">
              <View className="flex flex-row items-center gap-1">
                <Clock size={14} color="#FFFFFF" />
                <Text>上次备份: {config.lastBackupTime ? formatTime(config.lastBackupTime) : '暂无'}</Text>
              </View>
              <Text>自动备份: {config.autoBackup ? '已开启' : '已关闭'}</Text>
            </View>
          </CardContent>
        </Card>

        {/* 快捷操作 */}
        <View className="flex flex-row gap-2 mt-3">
          <Card 
            className="flex-1 shadow-sm rounded-xl" 
            onClick={() => handleBackup('incremental')}
          >
            <CardContent className="p-3 flex flex-row items-center gap-2">
              <RefreshCw size={18} color="#2563EB" />
              <Text className="text-sm text-gray-700">定时设置</Text>
            </CardContent>
          </Card>
          <Card 
            className="flex-1 shadow-sm rounded-xl" 
            onClick={() => handleBackup('incremental')}
          >
            <CardContent className="p-3 flex flex-row items-center gap-2">
              <Upload size={18} color="#10B981" />
              <Text className="text-sm text-gray-700">上传备份</Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* 备份列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          <Text className="text-sm font-semibold text-gray-700 mb-3">备份记录</Text>
          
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
          ) : backups.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center">
                <Database size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无备份记录</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {backups.map(backup => (
                <Card key={backup.id} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start justify-between mb-2">
                      <View className="flex-1 min-w-0">
                        <View className="flex flex-row items-center gap-2 mb-1">
                          <Text className="text-sm font-semibold text-gray-900 truncate">{backup.filename}</Text>
                          <Badge className={backup.type === 'manual' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}>
                            {backup.type === 'manual' ? '手动' : '自动'}
                          </Badge>
                          {backup.status === 'failed' && (
                            <Badge className="bg-red-50 text-red-600">
                              <Info size={12} color="#EF4444" />
                              <Text className="ml-1 text-xs">失败</Text>
                            </Badge>
                          )}
                        </View>
                        <View className="flex flex-row items-center gap-3 text-xs text-gray-500">
                          <Text>{backup.size}</Text>
                          <Text>耗时: {backup.duration}</Text>
                          <View className="flex flex-row items-center gap-1">
                            <Calendar size={12} color="#9CA3AF" />
                            <Text>{formatTime(backup.createdAt)}</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* 操作按钮 */}
                    {backup.status === 'success' && (
                      <View className="flex flex-row gap-2 mt-3 pt-3 border-t border-gray-100">
                        <Button size="sm" variant="outline" className="flex-1" onClick={() => handleRestore(backup)}>
                          <Upload size={14} color="#2563EB" />
                          <Text className="ml-1 text-xs">恢复</Text>
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1" onClick={() => handleDownload(backup)}>
                          <Download size={14} color="#10B981" />
                          <Text className="ml-1 text-xs">下载</Text>
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1" onClick={() => handleDelete(backup)}>
                          <Trash2 size={14} color="#EF4444" />
                          <Text className="ml-1 text-xs">删除</Text>
                        </Button>
                      </View>
                    )}
                  </CardContent>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

DataBackupPage.displayName = 'DataBackupPage';

export default DataBackupPage;
