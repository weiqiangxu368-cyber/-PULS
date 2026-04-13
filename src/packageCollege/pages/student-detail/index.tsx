import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Building2,
  Briefcase,
  Clock,
  Calendar,
  FileText,
  Star,
  MapPin,
  Banknote,
  SquarePen
} from 'lucide-react-taro';

/**
 * 学院端学生详情页面
 * 功能：查看学生详细信息、就业状态、操作记录
 * 考虑后期数据交互：预留接口调用位置
 */

// 学生详情
interface StudentDetail {
  id: number;
  studentId: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  birthDate: string;
  grade: string;
  major: string;
  class: string;
  phone: string;
  email: string;
  idCard: string;
  politicalStatus: string;
  address: string;
  status: 'employed' | 'seeking' | 'internship' | 'unemployed' | 'further_study';
  employment: {
    company: string;
    position: string;
    salary: string;
    location: string;
    startDate: string;
    contractPeriod: string;
  } | null;
  education: {
    gpa: number;
    rank: string;
    awards: string[];
    skills: string[];
  };
  internship: {
    company: string;
    position: string;
    duration: string;
  } | null;
  materials: {
    id: number;
    name: string;
    status: 'pending' | 'approved' | 'rejected';
    submitTime: string;
  }[];
  logs: {
    time: string;
    action: string;
    operator: string;
  }[];
}

// 模拟数据
const mockStudentDetail: StudentDetail = {
  id: 1,
  studentId: '202401000001',
  name: '张三',
  avatar: '',
  gender: 'male',
  birthDate: '2002-05-15',
  grade: '2024级',
  major: '计算机科学与技术',
  class: '1班',
  phone: '13800138001',
  email: 'zhangsan@example.com',
  idCard: '110101200205150001',
  politicalStatus: '共青团员',
  address: '北京市海淀区',
  status: 'employed',
  employment: {
    company: '某科技有限公司',
    position: '前端开发工程师',
    salary: '15-20K',
    location: '北京',
    startDate: '2024-07-01',
    contractPeriod: '3年'
  },
  education: {
    gpa: 3.8,
    rank: '前10%',
    awards: ['校级三好学生', '优秀毕业生'],
    skills: ['React', 'Vue', 'TypeScript', 'Node.js']
  },
  internship: {
    company: '某互联网公司',
    position: '前端实习生',
    duration: '2023.07 - 2023.09'
  },
  materials: [
    { id: 1, name: '就业协议书', status: 'approved', submitTime: '2024-03-10' },
    { id: 2, name: '毕业证复印件', status: 'approved', submitTime: '2024-03-10' }
  ],
  logs: [
    { time: '2024-03-15 10:30', action: '更新就业状态为已就业', operator: '辅导员李老师' },
    { time: '2024-03-10 14:20', action: '审核通过就业协议书', operator: '系统' }
  ]
};

// 状态配置
const statusConfig = {
  employed: { label: '已就业', className: 'bg-green-50 text-green-600' },
  seeking: { label: '求职中', className: 'bg-yellow-50 text-yellow-600' },
  internship: { label: '实习中', className: 'bg-blue-50 text-blue-600' },
  unemployed: { label: '未就业', className: 'bg-gray-50 text-gray-600' },
  further_study: { label: '深造', className: 'bg-purple-50 text-purple-600' }
};

const StudentDetailPage = memo(() => {
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // 加载学生详情
  useEffect(() => {
    const timer = setTimeout(() => {
      setStudent(mockStudentDetail);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 拨打电话
  const handleCall = useCallback((phone: string) => {
    Taro.makePhoneCall({ phoneNumber: phone });
  }, []);

  // 发送邮件
  const handleEmail = useCallback((email: string) => {
    Taro.setClipboardData({
      data: email,
      success: () => Taro.showToast({ title: '邮箱已复制', icon: 'success' })
    });
  }, []);

  // 编辑信息
  const handleEdit = useCallback(() => {
    Taro.showToast({ title: '请到学生管理列表编辑', icon: 'none' });
  }, []);

  // 查看材料详情
  const handleViewMaterial = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/college/material-detail/index?id=${id}` });
  }, []);

  if (loading || !student) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-lg font-semibold text-gray-900">学生详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  const statusInfo = statusConfig[student.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">学生详情</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View 
            className="p-2 rounded-full bg-gray-100"
            onClick={handleEdit}
          >
            <SquarePen size={18} color="#6B7280" />
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-20">
          {/* 基本信息 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <View className="flex flex-row items-center gap-4">
              <View className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                <User size={32} color="#2563EB" />
              </View>
              <View className="flex-1">
                <View className="flex flex-row items-center gap-2 mb-1">
                  <Text className="text-xl font-bold text-gray-900">{student.name}</Text>
                  <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                </View>
                <Text className="text-sm text-gray-500">{student.studentId}</Text>
              </View>
            </View>

            <View className="flex flex-row gap-4 mt-4">
              <View 
                className="flex-1 flex flex-row items-center justify-center gap-2 py-2 bg-gray-50 rounded-xl"
                onClick={() => handleCall(student.phone)}
              >
                <Phone size={18} color="#2563EB" />
                <Text className="text-sm text-blue-600">联系学生</Text>
              </View>
              <View 
                className="flex-1 flex flex-row items-center justify-center gap-2 py-2 bg-gray-50 rounded-xl"
                onClick={() => handleEmail(student.email)}
              >
                <Mail size={18} color="#2563EB" />
                <Text className="text-sm text-blue-600">发送邮件</Text>
              </View>
            </View>
          </View>

          {/* 个人信息 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">个人信息</Text>
            <View className="flex flex-col gap-3">
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">性别</Text>
                <Text className="text-sm text-gray-900">{student.gender === 'male' ? '男' : '女'}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">出生日期</Text>
                <Text className="text-sm text-gray-900">{student.birthDate}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">年级</Text>
                <Text className="text-sm text-gray-900">{student.grade}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">专业</Text>
                <Text className="text-sm text-gray-900">{student.major}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">班级</Text>
                <Text className="text-sm text-gray-900">{student.class}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">政治面貌</Text>
                <Text className="text-sm text-gray-900">{student.politicalStatus}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">生源地</Text>
                <Text className="text-sm text-gray-900">{student.address}</Text>
              </View>
            </View>
          </View>

          {/* 学业情况 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">学业情况</Text>
            <View className="flex flex-col gap-3">
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">GPA</Text>
                <Text className="text-sm font-semibold text-gray-900">{student.education.gpa}</Text>
              </View>
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">排名</Text>
                <Text className="text-sm text-gray-900">{student.education.rank}</Text>
              </View>
              <View>
                <Text className="text-sm text-gray-500 mb-2">获奖情况</Text>
                <View className="flex flex-row flex-wrap gap-2">
                  {student.education.awards.map(award => (
                    <Badge key={award} className="bg-yellow-50 text-yellow-600 rounded-full">
                      <Star size={12} color="#EAB308" className="mr-1" />
                      {award}
                    </Badge>
                  ))}
                </View>
              </View>
              <View>
                <Text className="text-sm text-gray-500 mb-2">技能标签</Text>
                <View className="flex flex-row flex-wrap gap-2">
                  {student.education.skills.map(skill => (
                    <Badge key={skill} className="bg-blue-50 text-blue-600 rounded-full">
                      {skill}
                    </Badge>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* 就业信息 */}
          {student.employment && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-3">就业信息</Text>
              <Card className="shadow-sm rounded-xl bg-green-50">
                <CardContent className="p-4">
                  <View className="flex flex-col gap-2">
                    <View className="flex flex-row items-center gap-2">
                      <Building2 size={16} color="#22C55E" />
                      <Text className="text-base font-semibold text-gray-900">{student.employment.company}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Briefcase size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">{student.employment.position}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Banknote size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">{student.employment.salary}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <MapPin size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">{student.employment.location}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Calendar size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-600">入职时间：{student.employment.startDate}</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            </View>
          )}

          {/* 实习经历 */}
          {student.internship && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-3">实习经历</Text>
              <View className="flex flex-col gap-2">
                <View className="flex flex-row items-center gap-2">
                  <Building2 size={16} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">{student.internship.company}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Briefcase size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{student.internship.position}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Clock size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{student.internship.duration}</Text>
                </View>
              </View>
            </View>
          )}

          {/* 提交材料 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">提交材料</Text>
            <View className="flex flex-col gap-2">
              {student.materials.map(material => {
                const statusBadge = {
                  pending: { label: '待审核', className: 'bg-yellow-50 text-yellow-600' },
                  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
                  rejected: { label: '已退回', className: 'bg-red-50 text-red-600' }
                }[material.status];
                
                return (
                  <View 
                    key={material.id}
                    className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                    onClick={() => handleViewMaterial(material.id)}
                  >
                    <View className="flex flex-row items-center gap-2">
                      <FileText size={16} color="#6B7280" />
                      <Text className="text-sm text-gray-900">{material.name}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-2">
                      <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                      <Text className="text-xs text-gray-400">{material.submitTime}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* 操作记录 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">操作记录</Text>
            <View className="flex flex-col gap-3">
              {student.logs.map((log, idx) => (
                <View key={idx} className="flex flex-row items-start gap-3">
                  <View className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <View className="flex-1">
                    <Text className="text-sm text-gray-900">{log.action}</Text>
                    <View className="flex flex-row items-center gap-2 mt-1">
                      <Text className="text-xs text-gray-400">{log.time}</Text>
                      <Text className="text-xs text-gray-400">|</Text>
                      <Text className="text-xs text-gray-400">{log.operator}</Text>
                    </View>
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

StudentDetailPage.displayName = 'StudentDetailPage';

export default StudentDetailPage;
