import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Video,
  Building,
  CircleCheck,
  X,
  Timer,
  MoveHorizontal
} from 'lucide-react-taro';

/**
 * 企业端面试日程页面
 */

// 面试状态
type InterviewStatus = 'pending' | 'ongoing' | 'completed' | 'cancelled';

// 面试类型
type InterviewType = 'online' | 'offline';

// 面试记录
interface Interview {
  id: number;
  candidateName: string;
  candidateAvatar: string;
  jobTitle: string;
  date: string;
  time: string;
  duration: number;
  type: InterviewType;
  location: string;
  status: InterviewStatus;
  interviewerNames: string[];
}

// 日期项
interface DateItem {
  date: Date;
  day: number;
  weekDay: string;
  isToday: boolean;
  isSelected: boolean;
  hasInterview: boolean;
}

// 状态显示配置
const statusConfig: Record<InterviewStatus, { label: string; className: string; icon: typeof Timer }> = {
  pending: { label: '待进行', className: 'bg-yellow-50 text-yellow-600', icon: Timer },
  ongoing: { label: '进行中', className: 'bg-green-50 text-green-600', icon: Clock },
  completed: { label: '已完成', className: 'bg-blue-50 text-blue-600', icon: CircleCheck },
  cancelled: { label: '已取消', className: 'bg-gray-50 text-gray-500', icon: X }
};

// 模拟面试数据
const mockInterviews: Interview[] = [
  {
    id: 1,
    candidateName: '张三',
    candidateAvatar: '',
    jobTitle: '前端开发工程师',
    date: '2024-12-20',
    time: '09:00',
    duration: 60,
    type: 'offline',
    location: '科技园A座3楼会议室',
    status: 'completed',
    interviewerNames: ['王经理', '李工程师']
  },
  {
    id: 2,
    candidateName: '李四',
    candidateAvatar: '',
    jobTitle: '后端开发工程师',
    date: '2024-12-20',
    time: '10:30',
    duration: 45,
    type: 'online',
    location: 'https://meeting.example.com/room/123',
    status: 'completed',
    interviewerNames: ['张工程师']
  },
  {
    id: 3,
    candidateName: '王五',
    candidateAvatar: '',
    jobTitle: '产品经理',
    date: '2024-12-20',
    time: '14:00',
    duration: 60,
    type: 'offline',
    location: '科技园B座5楼产品部',
    status: 'ongoing',
    interviewerNames: ['刘总监', '王产品']
  },
  {
    id: 4,
    candidateName: '赵六',
    candidateAvatar: '',
    jobTitle: 'UI设计师',
    date: '2024-12-20',
    time: '16:00',
    duration: 30,
    type: 'online',
    location: 'https://meeting.example.com/room/456',
    status: 'pending',
    interviewerNames: ['陈设计师']
  },
  {
    id: 5,
    candidateName: '孙七',
    candidateAvatar: '',
    jobTitle: '数据分析工程师',
    date: '2024-12-21',
    time: '10:00',
    duration: 60,
    type: 'offline',
    location: '科技园A座3楼会议室',
    status: 'pending',
    interviewerNames: ['周工程师']
  },
  {
    id: 6,
    candidateName: '周八',
    candidateAvatar: '',
    jobTitle: '前端开发工程师',
    date: '2024-12-22',
    time: '14:30',
    duration: 45,
    type: 'online',
    location: 'https://meeting.example.com/room/789',
    status: 'pending',
    interviewerNames: ['王经理']
  }
];

const InterviewSchedulePage = memo(() => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setInterviews(mockInterviews);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 格式化日期为 YYYY-MM-DD
  const formatDate = useCallback((date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // 生成日历数据
  const calendarDates = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    const days: DateItem[] = [];

    // 填充上月日期
    for (let i = startDay - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({
        date,
        day: date.getDate(),
        weekDay: '',
        isToday: false,
        isSelected: false,
        hasInterview: false
      });
    }

    // 填充本月日期
    const today = new Date();
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      const dateStr = formatDate(date);
      const hasInterview = interviews.some(interview => interview.date === dateStr);
      days.push({
        date,
        day: i,
        weekDay: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()],
        isToday: date.toDateString() === today.toDateString(),
        isSelected: date.toDateString() === selectedDate.toDateString(),
        hasInterview
      });
    }

    // 填充下月日期
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        day: i,
        weekDay: '',
        isToday: false,
        isSelected: false,
        hasInterview: false
      });
    }

    return days;
  }, [currentMonth, selectedDate, interviews, formatDate]);

  // 选中日期的面试列表
  const selectedDateInterviews = useMemo(() => {
    const dateStr = formatDate(selectedDate);
    return interviews.filter(interview => interview.date === dateStr);
  }, [selectedDate, interviews, formatDate]);

  // 今日面试数量
  const todayInterviewCount = useMemo(() => {
    const today = formatDate(new Date());
    return interviews.filter(i => i.date === today && i.status !== 'cancelled').length;
  }, [interviews, formatDate]);

  // 待进行面试数量
  const pendingInterviewCount = useMemo(() => {
    return interviews.filter(i => i.status === 'pending').length;
  }, [interviews]);

  // 切换月份
  const changeMonth = useCallback((delta: number) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(newMonth.getMonth() + delta);
      return newMonth;
    });
  }, []);

  // 选择日期
  const handleSelectDate = useCallback((dateItem: DateItem) => {
    setSelectedDate(dateItem.date);
  }, []);

  // 查看面试详情
  const handleViewInterview = useCallback(() => {
    Taro.showToast({ title: '查看面试详情', icon: 'none' });
  }, []);

  // 跳转到简历
  const handleViewResume = useCallback(() => {
    Taro.showToast({ title: '查看简历', icon: 'none' });
  }, []);

  // 评价面试
  const handleEvaluate = useCallback(() => {
    Taro.showToast({ title: '评价面试', icon: 'none' });
  }, []);

  // 月份标题
  const monthTitle = useMemo(() => {
    return `${currentMonth.getFullYear()}年${currentMonth.getMonth() + 1}月`;
  }, [currentMonth]);

  // 选中的日期标题
  const selectedDateTitle = useMemo(() => {
    const today = new Date();
    if (selectedDate.toDateString() === today.toDateString()) {
      return '今日面试';
    }
    return `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`;
  }, [selectedDate]);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        {/* 顶部导航 - 浅蓝色渐变风格 */}
        <View 
          className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
          style={{ 
            background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
            borderBottomLeftRadius: '20px',
            borderBottomRightRadius: '20px'
          }}
        >
          {/* 返回按钮 */}
          <View className="relative flex flex-row items-center justify-between">
            <View 
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={handleBack}
            >
              <ArrowLeft size={18} color="#3B82F6" />
            </View>
          </View>
          
          {/* 标题区域 */}
          <View className="relative flex flex-row items-center gap-3 mt-3">
            <View 
              className="flex items-center justify-center rounded-2xl"
              style={{ 
                width: '48px', 
                height: '48px',
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
              }}
            >
              <Calendar size={26} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-xl font-bold text-gray-800">面试日程</Text>
              <Text className="text-gray-600 text-xs mt-1">日程管理 · 面试安排 · 高效协调</Text>
            </View>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 返回按钮和统计信息 */}
        <View className="relative flex flex-row items-center justify-between">
          <View 
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={handleBack}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-2">
            <View 
              className="px-3 py-1 rounded-full"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            >
              <Text className="text-blue-600 text-xs font-medium">今日 {todayInterviewCount} 场</Text>
            </View>
            <View 
              className="px-3 py-1 rounded-full"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            >
              <Text className="text-blue-600 text-xs font-medium">待进行 {pendingInterviewCount}</Text>
            </View>
          </View>
        </View>
        
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mt-3">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <Calendar size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">面试日程</Text>
            <Text className="text-gray-600 text-xs mt-1">日程管理 · 面试安排 · 高效协调</Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-32">
          {/* 日历 */}
          <View className="bg-white">
            {/* 月份导航 */}
            <View className="flex flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
              <View
                className="p-2"
                onClick={() => changeMonth(-1)}
              >
                <ChevronLeft size={20} color="#6B7280" />
              </View>
              <Text className="text-base font-semibold text-gray-900">{monthTitle}</Text>
              <View
                className="p-2"
                onClick={() => changeMonth(1)}
              >
                <ChevronRight size={20} color="#6B7280" />
              </View>
            </View>

            {/* 星期标题 */}
            <View className="flex flex-row border-b border-gray-100">
              {['日', '一', '二', '三', '四', '五', '六'].map(day => (
                <View key={day} className="flex-1 py-2 text-center">
                  <Text className="text-xs text-gray-500">{day}</Text>
                </View>
              ))}
            </View>

            {/* 日期网格 */}
            <View className="flex flex-row flex-wrap">
              {calendarDates.map((item, index) => (
                <View
                  key={index}
                  className="w-[14.28%] aspect-square flex items-center justify-center relative"
                  onClick={() => handleSelectDate(item)}
                >
                  <View
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      item.isSelected ? 'bg-blue-500' : item.isToday ? 'bg-blue-100' : ''
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        item.isSelected
                          ? 'text-white'
                          : item.isToday
                            ? 'text-blue-600 font-semibold'
                            : 'text-gray-900'
                      }`}
                    >
                      {item.day}
                    </Text>
                  </View>
                  {item.hasInterview && (
                    <View className="absolute bottom-1 w-1 h-1 rounded-full bg-blue-500" />
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* 选中日期的面试列表 */}
          <View className="p-4">
            <Text className="text-base font-semibold text-gray-900 mb-3">{selectedDateTitle}</Text>

            {selectedDateInterviews.length === 0 ? (
              <Card className="shadow-sm rounded-2xl">
                <CardContent className="p-8 flex flex-col items-center justify-center">
                  <Calendar size={48} color="#E5E7EB" />
                  <Text className="text-gray-400 text-sm mt-2">暂无面试安排</Text>
                </CardContent>
              </Card>
            ) : (
              <View className="flex flex-col gap-3">
                {selectedDateInterviews.map(interview => {
                  const StatusComp = statusConfig[interview.status];
                  return (
                    <Card key={interview.id} className="shadow-sm rounded-2xl">
                      <CardContent className="p-4">
                        {/* 头部：时间和状态 */}
                        <View className="flex flex-row items-center justify-between mb-3">
                          <View className="flex flex-row items-center gap-2">
                            <Clock size={14} color="#6B7280" />
                            <Text className="text-sm text-gray-900">
                              {interview.time}
                            </Text>
                            <Text className="text-xs text-gray-500">
                              {interview.duration}分钟
                            </Text>
                          </View>
                          <Badge className={StatusComp.className}>
                            {StatusComp.label}
                          </Badge>
                        </View>

                        {/* 候选人信息 */}
                        <View
                          className="flex flex-row items-center gap-3 mb-3"
                          onClick={handleViewInterview}
                        >
                          <View className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <User size={20} color="#6B7280" />
                          </View>
                          <View className="flex-1">
                            <Text className="text-sm font-medium text-gray-900">
                              {interview.candidateName}
                            </Text>
                            <Text className="text-xs text-gray-500">
                              {interview.jobTitle}
                            </Text>
                          </View>
                          <MoveHorizontal size={16} color="#9CA3AF" />
                        </View>

                        {/* 面试信息 */}
                        <View className="bg-gray-50 rounded-xl p-3 mb-3">
                          <View className="flex flex-row items-center gap-2 mb-2">
                            {interview.type === 'online' ? (
                              <Video size={14} color="#6B7280" />
                            ) : (
                              <Building size={14} color="#6B7280" />
                            )}
                            <Text className="text-xs text-gray-600">
                              {interview.type === 'online' ? '视频面试' : '现场面试'}
                            </Text>
                          </View>
                          <View className="flex flex-row items-center gap-2">
                            <MapPin size={14} color="#6B7280" />
                            <Text className="text-xs text-gray-600 flex-1" numberOfLines={1}>
                              {interview.location}
                            </Text>
                          </View>
                          {interview.interviewerNames.length > 0 && (
                            <View className="flex flex-row items-center gap-2 mt-2">
                              <User size={14} color="#6B7280" />
                              <Text className="text-xs text-gray-600">
                                {interview.interviewerNames.join('、')}
                              </Text>
                            </View>
                          )}
                        </View>

                        {/* 操作按钮 */}
                        <View className="flex flex-row gap-2">
                          {interview.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={handleViewResume}
                              >
                                查看简历
                              </Button>
                              <Button
                                size="sm"
                                className="flex-1"
                              >
                                进入面试
                              </Button>
                            </>
                          )}
                          {interview.status === 'ongoing' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={handleViewResume}
                              >
                                查看简历
                              </Button>
                              <Button
                                size="sm"
                                className="flex-1"
                              >
                                进入面试
                              </Button>
                            </>
                          )}
                          {interview.status === 'completed' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={handleViewResume}
                              >
                                查看简历
                              </Button>
                              <Button
                                size="sm"
                                className="flex-1"
                                onClick={handleEvaluate}
                              >
                                填写评价
                              </Button>
                            </>
                          )}
                          {interview.status === 'cancelled' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={handleViewResume}
                            >
                              查看简历
                            </Button>
                          )}
                        </View>
                      </CardContent>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

InterviewSchedulePage.displayName = 'InterviewSchedulePage';

export default InterviewSchedulePage;
