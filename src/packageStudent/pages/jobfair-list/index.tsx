import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Calendar,
  MapPin,
  Building2,
  Users,
  Search,
  ChevronRight,
  ChevronLeft,
  Clock,
  CalendarCheck
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 学生端招聘会列表页
 * 功能：日历视图、状态筛选、搜索、预约状态
 * 清爽浅蓝色风格
 */

// 招聘会状态
type JobFairStatus = 'all' | 'registering' | 'ongoing' | 'ended';

// 招聘会数据类型
interface JobFair {
  id: number;
  name: string;
  coverImage?: string;
  status: 'registering' | 'ongoing' | 'ended';
  type: 'comprehensive' | 'special' | 'online';
  date: string;
  time: string;
  location: string;
  enterprise_count: number;
  student_count: number;
  organizer: string;
  registered: boolean;
}

// 日历日期
interface CalendarDay {
  date: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  hasEvent: boolean;
  events: JobFair[];
}

const JobFairListPage = () => {
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState<JobFairStatus>('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [jobFairs, setJobFairs] = useState<JobFair[]>([]);

  // 日历状态
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // 状态筛选标签
  const statusTabs: { key: JobFairStatus; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'registering', label: '报名中' },
    { key: 'ongoing', label: '进行中' },
    { key: 'ended', label: '已结束' }
  ];

  // 获取类型标签
  const getTypeBadge = (type: string) => {
    const types: Record<string, { label: string; gradient: string }> = {
      comprehensive: { label: '综合', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' },
      special: { label: '专场', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' },
      online: { label: '线上', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }
    };
    return types[type] || types.comprehensive;
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const statuses: Record<string, { label: string; gradient: string }> = {
      registering: { label: '报名中', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
      ongoing: { label: '进行中', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
      ended: { label: '已结束', gradient: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)' }
    };
    return statuses[status] || statuses.registering;
  };

  // 加载招聘会列表
  useEffect(() => {
    loadJobFairs();
  }, []);

  // 生成日历
  useEffect(() => {
    generateCalendar();
  }, [currentYear, currentMonth, jobFairs]);

  const loadJobFairs = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/jobfair/list',
        method: 'GET'
      });
      if (res.data?.code === 200 && res.data?.data?.list) {
        setJobFairs(res.data.data.list);
      }
    } catch (error) {
      console.error('[招聘会列表] 请求失败:', error);
      // 使用模拟数据
      setJobFairs([
        {
          id: 1,
          name: '2024届毕业生春季大型双选会',
          coverImage: '',
          status: 'ongoing',
          type: 'comprehensive',
          date: '2024-03-15',
          time: '09:00-17:00',
          location: '学生活动中心一楼',
          enterprise_count: 32,
          student_count: 156,
          organizer: '招就处',
          registered: true
        },
        {
          id: 2,
          name: '计算机学院专场招聘会',
          coverImage: 'https://picsum.photos/seed/jobfair2/400/200',
          status: 'registering',
          type: 'special',
          date: '2024-03-20',
          time: '14:00-17:00',
          location: '计算机学院报告厅',
          enterprise_count: 15,
          student_count: 45,
          organizer: '计算机学院',
          registered: false
        },
        {
          id: 3,
          name: '互联网企业线上招聘会',
          coverImage: 'https://picsum.photos/seed/jobfair3/400/200',
          status: 'registering',
          type: 'online',
          date: '2024-03-25',
          time: '全天',
          location: '线上腾讯会议',
          enterprise_count: 20,
          student_count: 32,
          organizer: '招就处',
          registered: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 生成日历数据
  const generateCalendar = () => {
    const days: CalendarDay[] = [];
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 上个月的天数
    const prevMonthLastDay = new Date(currentYear, currentMonth - 1, 0).getDate();
    const firstDayWeek = firstDay.getDay();

    // 上个月的天
    for (let i = firstDayWeek - 1; i >= 0; i--) {
      const date = `${currentYear}-${String(currentMonth - 1).padStart(2, '0')}-${String(prevMonthLastDay - i).padStart(2, '0')}`;
      days.push({
        date,
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        isToday: false,
        hasEvent: false,
        events: []
      });
    }

    // 当月的天
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayDate = new Date(currentYear, currentMonth - 1, i);
      const events = jobFairs.filter(jf => jf.date === date);
      days.push({
        date,
        day: i,
        isCurrentMonth: true,
        isToday: dayDate.getTime() === today.getTime(),
        hasEvent: events.length > 0,
        events
      });
    }

    // 下个月的天
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        date,
        day: i,
        isCurrentMonth: false,
        isToday: false,
        hasEvent: false,
        events: []
      });
    }

    setCalendarDays(days);
  };

  // 切换月份
  const changeMonth = (delta: number) => {
    let newMonth = currentMonth + delta;
    let newYear = currentYear;

    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }

    setCurrentYear(newYear);
    setCurrentMonth(newMonth);
  };

  // 筛选数据
  const filteredJobFairs = activeStatus === 'all'
    ? jobFairs
    : jobFairs.filter(jf => jf.status === activeStatus);

  // 跳转详情
  const handleDetail = (id: number) => {
    Taro.navigateTo({ url: `../jobfair-detail/index?id=${id}` });
  };

  // 选择日期
  const handleDateSelect = (day: CalendarDay) => {
    if (day.hasEvent) {
      setSelectedDate(day.date);
      if (day.events.length === 1) {
        handleDetail(day.events[0].id);
      }
    }
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题区域 - 浅蓝色渐变 */}
      <View 
        style={{ 
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)',
          padding: '16px',
          paddingTop: '48px',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3">
            <View 
              style={{ 
                padding: '10px', 
                borderRadius: '14px', 
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
              }}
            >
              <Calendar size={22} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-lg font-bold text-gray-800">校园招聘会</Text>
              <Text className="text-sm text-gray-600">发现优质企业，开启职业之旅</Text>
            </View>
          </View>
          <View className="flex flex-row gap-2">
            <View
              style={{ 
                padding: '6px 14px', 
                borderRadius: '20px', 
                background: viewMode === 'list' ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' : 'rgba(255,255,255,0.8)',
                boxShadow: viewMode === 'list' ? '0 2px 8px rgba(59,130,246,0.3)' : 'none'
              }}
              onClick={() => setViewMode('list')}
            >
              <Text className="text-sm font-medium" style={{ color: viewMode === 'list' ? '#fff' : '#6B7280' }}>列表</Text>
            </View>
            <View
              style={{ 
                padding: '6px 14px', 
                borderRadius: '20px', 
                background: viewMode === 'calendar' ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' : 'rgba(255,255,255,0.8)',
                boxShadow: viewMode === 'calendar' ? '0 2px 8px rgba(59,130,246,0.3)' : 'none'
              }}
              onClick={() => setViewMode('calendar')}
            >
              <Text className="text-sm font-medium" style={{ color: viewMode === 'calendar' ? '#fff' : '#6B7280' }}>日历</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 100px)' }}>
        {/* 搜索框 */}
        <View 
          style={{ 
            marginTop: '16px', 
            marginBottom: '16px', 
            borderRadius: '16px', 
            background: '#FFFFFF',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}
        >
          <View className="p-3">
            <View 
              className="flex flex-row items-center gap-2" 
              style={{ 
                padding: '10px 14px', 
                borderRadius: '12px', 
                background: '#F3F4F6' 
              }}
            >
              <Search size={16} color="#9CA3AF" />
              <Text className="text-sm text-gray-400">搜索招聘会名称</Text>
            </View>
          </View>
        </View>

        {viewMode === 'calendar' ? (
          /* 日历视图 */
          <View className="flex flex-col gap-4 pb-6">
            {/* 月份切换 */}
            <View 
              style={{ 
                borderRadius: '16px', 
                background: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}
            >
              <View className="p-4">
                <View className="flex flex-row items-center justify-between mb-4">
                  <View
                    style={{ 
                      width: '32px', 
                      height: '32px', 
                      borderRadius: '50%', 
                      background: '#F3F4F6', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}
                    onClick={() => changeMonth(-1)}
                  >
                    <ChevronLeft size={18} color="#6B7280" />
                  </View>
                  <Text className="text-base font-semibold text-gray-800">
                    {currentYear}年{currentMonth}月
                  </Text>
                  <View
                    style={{ 
                      width: '32px', 
                      height: '32px', 
                      borderRadius: '50%', 
                      background: '#F3F4F6', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}
                    onClick={() => changeMonth(1)}
                  >
                    <ChevronRight size={18} color="#6B7280" />
                  </View>
                </View>

                {/* 星期头 */}
                <View className="flex flex-row mb-2">
                  {weekDays.map(day => (
                    <View key={day} className="flex-1 text-center">
                      <Text className="text-xs text-gray-500 text-center">{day}</Text>
                    </View>
                  ))}
                </View>

                {/* 日历网格 */}
                <View className="flex flex-row flex-wrap">
                  {calendarDays.map((day, idx) => (
                    <View
                      key={idx}
                      style={{ 
                        width: '14.28%', 
                        aspectRatio: '1', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        opacity: day.isCurrentMonth ? 1 : 0.3 
                      }}
                      onClick={() => handleDateSelect(day)}
                    >
                      <View
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: day.isToday ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' : day.hasEvent ? 'rgba(59,130,246,0.15)' : 'transparent'
                        }}
                      >
                        <Text
                          className="text-sm"
                          style={{ color: day.isToday ? '#fff' : day.hasEvent ? '#3B82F6' : '#6B7280', fontWeight: day.isToday || day.hasEvent ? '600' : '400' }}
                        >
                          {day.day}
                        </Text>
                      </View>
                      {day.hasEvent && (
                        <View style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#3B82F6', marginTop: '2px' }} />
                      )}
                    </View>
                  ))}
                </View>
              </View>
            </View>

            {/* 当天招聘会 */}
            {selectedDate && (
              <View className="flex flex-col gap-3">
                <Text className="text-sm text-gray-600 font-medium">
                  {selectedDate} 招聘会
                </Text>
                {calendarDays
                  .find(d => d.date === selectedDate)
                  ?.events.map(jobFair => {
                    const typeInfo = getTypeBadge(jobFair.type);
                    const statusInfo = getStatusBadge(jobFair.status);
                    return (
                      <View
                        key={jobFair.id}
                        style={{ 
                          borderRadius: '16px', 
                          background: '#FFFFFF',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}
                        onClick={() => handleDetail(jobFair.id)}
                      >
                        <View className="p-4">
                          <View className="flex flex-row items-center gap-2 mb-2">
                            <View style={{ padding: '4px 10px', borderRadius: '12px', background: statusInfo.gradient }}>
                              <Text className="text-xs text-white">{statusInfo.label}</Text>
                            </View>
                            <View style={{ padding: '4px 10px', borderRadius: '12px', background: typeInfo.gradient }}>
                              <Text className="text-xs text-white">{typeInfo.label}</Text>
                            </View>
                          </View>
                          <Text className="text-base font-semibold text-gray-800 mb-2">
                            {jobFair.name}
                          </Text>
                          <View className="flex flex-row items-center gap-2">
                            <Clock size={14} color="#9CA3AF" />
                            <Text className="text-sm text-gray-500">{jobFair.time}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
              </View>
            )}
          </View>
        ) : (
          /* 列表视图 */
          <View className="flex flex-col gap-4 pb-6">
            {/* 状态筛选 */}
            <View className="flex flex-row gap-2">
              {statusTabs.map(tab => (
                <View
                  key={tab.key}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '12px',
                    background: activeStatus === tab.key 
                      ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                      : '#FFFFFF',
                    boxShadow: activeStatus === tab.key ? '0 2px 8px rgba(59,130,246,0.3)' : '0 1px 3px rgba(0,0,0,0.05)'
                  }}
                  onClick={() => setActiveStatus(tab.key)}
                >
                  <Text className="text-sm font-medium" style={{ color: activeStatus === tab.key ? '#fff' : '#6B7280' }}>
                    {tab.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* 招聘会列表 */}
            {loading ? (
              <View className="flex flex-col gap-3">
                {[1, 2, 3].map(i => (
                  <View 
                    key={i} 
                    style={{ 
                      borderRadius: '16px', 
                      background: '#FFFFFF',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)' 
                    }}
                  >
                    <View className="p-4">
                      <Skeleton className="h-4 w-1/3 mb-3" />
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-3 w-1/2 mb-2" />
                      <Skeleton className="h-3 w-1/2" />
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View className="flex flex-col gap-3">
                {filteredJobFairs.map(jobFair => {
                  const typeInfo = getTypeBadge(jobFair.type);
                  const statusInfo = getStatusBadge(jobFair.status);

                  return (
                    <View
                      key={jobFair.id}
                      style={{
                        borderRadius: '16px',
                        background: '#FFFFFF',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                        overflow: 'hidden'
                      }}
                      onClick={() => handleDetail(jobFair.id)}
                    >
                      {/* 封面图片 */}
                      <View>
                        {jobFair.coverImage ? (
                          <Image
                            src={jobFair.coverImage}
                            style={{ width: '100%', height: '120px', objectFit: 'cover' }}
                            mode="aspectFill"
                          />
                        ) : (
                          <View
                            style={{
                              width: '100%',
                              height: '120px',
                              background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)'
                            }}
                          />
                        )}
                      </View>

                      {/* 卡片内容 */}
                      <View className="p-4">
                        {/* 标签 */}
                        <View className="flex flex-row items-center gap-2 mb-2">
                          <View style={{ padding: '4px 10px', borderRadius: '10px', background: typeInfo.gradient }}>
                            <Text className="text-xs text-white">{typeInfo.label}</Text>
                          </View>
                          <View style={{ padding: '4px 10px', borderRadius: '10px', background: statusInfo.gradient }}>
                            <Text className="text-xs text-white">{statusInfo.label}</Text>
                          </View>
                          {jobFair.registered && (
                            <View style={{ padding: '4px 10px', borderRadius: '10px', background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }}>
                              <Text className="text-xs text-white">已报名</Text>
                            </View>
                          )}
                        </View>

                        {/* 标题 */}
                        <Text className="text-base font-semibold text-gray-800 mb-2">
                          {jobFair.name}
                        </Text>

                        {/* 信息 */}
                        <View className="flex flex-col gap-2 mb-3">
                          <View className="flex flex-row items-center gap-2">
                            <Calendar size={14} color="#9CA3AF" />
                            <Text className="text-sm text-gray-500">{jobFair.date} {jobFair.time}</Text>
                          </View>
                          <View className="flex flex-row items-center gap-2">
                            <MapPin size={14} color="#9CA3AF" />
                            <Text className="text-sm text-gray-500">{jobFair.location}</Text>
                          </View>
                        </View>

                        {/* 底部统计 */}
                        <View className="flex flex-row items-center justify-between pt-3" style={{ borderTop: '1px solid #F3F4F6' }}>
                          <View className="flex flex-row items-center gap-4">
                            <View className="flex flex-row items-center gap-1">
                              <Building2 size={14} color="#3B82F6" />
                              <Text className="text-xs text-gray-500">{jobFair.enterprise_count}家企业</Text>
                            </View>
                            <View className="flex flex-row items-center gap-1">
                              <Users size={14} color="#10B981" />
                              <Text className="text-xs text-gray-500">{jobFair.student_count}人报名</Text>
                            </View>
                          </View>
                          <ChevronRight size={18} color="#9CA3AF" />
                        </View>
                      </View>
                    </View>
                  );
                })}

                {/* 空状态 */}
                {filteredJobFairs.length === 0 && (
                  <View className="flex flex-col items-center justify-center py-20">
                    <View style={{ padding: '16px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', marginBottom: '16px' }}>
                      <CalendarCheck size={40} color="#3B82F6" />
                    </View>
                    <Text className="text-base font-medium text-gray-700 mb-2">暂无招聘会</Text>
                    <Text className="text-sm text-gray-500">稍后会有更多招聘会发布</Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default JobFairListPage;
