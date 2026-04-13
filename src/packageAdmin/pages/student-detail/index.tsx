import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  GraduationCap,
  Building2,
  Briefcase,
  Calendar,
  Clock,
  CheckLine,
  TriangleAlert
} from 'lucide-react-taro';

/**
 * 招就处 - 学生详情页面
 * 功能：学生就业信息详情查看、三方协议状态
 */

// 就业状态
type EmploymentStatus = 'employed' | 'seeking' | 'further_study' | 'unemployed';

// 学生详情
interface StudentDetail {
  id: number;
  name: string;
  studentId: string;
  gender: '男' | '女';
  birthDate: string;
  idCard: string;
  college: string;
  major: string;
  class: string;
  phone: string;
  email: string;
  address: string;
  status: EmploymentStatus;
  company?: string;
  position?: string;
  salary?: string;
  industry?: string;
  workCity?: string;
  agreementSigned: boolean;
  agreementTime?: string;
  agreementFile?: string;
  employmentTime?: string;
  furtherSchool?: string;
  furtherMajor?: string;
  updateTime: string;
  createTime: string;
  notes: string[];
}

// 状态配置
const statusConfig: Record<EmploymentStatus, { label: string; className: string }> = {
  employed: { label: '已就业', className: 'bg-green-50 text-green-600' },
  seeking: { label: '求职中', className: 'bg-amber-50 text-amber-600' },
  further_study: { label: '升学深造', className: 'bg-blue-50 text-blue-600' },
  unemployed: { label: '未就业', className: 'bg-gray-50 text-gray-600' }
};

// 模拟数据
const getMockStudentDetail = (id: number): StudentDetail => ({
  id,
  name: '张三',
  studentId: '2020001',
  gender: '男',
  birthDate: '2001-05-15',
  idCard: '310***********1234',
  college: '计算机学院',
  major: '计算机科学与技术',
  class: '计科2001',
  phone: '13800138001',
  email: 'zhangsan@edu.cn',
  address: '上海市浦东新区XXX路XXX号',
  status: 'employed',
  company: '阿里巴巴集团',
  position: '前端工程师',
  salary: '25K',
  industry: '互联网/电子商务',
  workCity: '杭州',
  agreementSigned: true,
  agreementTime: '2024-03-10',
  agreementFile: '三方协议_张三.pdf',
  employmentTime: '2024-03-15',
  updateTime: '2024-03-15 10:30',
  createTime: '2024-01-01 09:00',
  notes: [
    '2024-03-15：完成入职手续',
    '2024-03-10：签署三方协议',
    '2024-02-20：收到offer',
    '2024-01-15：参加阿里巴巴面试'
  ]
});

const StudentDetailPage = memo(() => {
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params;
    const id = params?.id ? parseInt(params.id) : 1;
    
    const timer = setTimeout(() => {
      setStudent(getMockStudentDetail(id));
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 返回上一页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/students/index' });
    }
  }, []);

  // 拨打电话
  const handleCall = useCallback(() => {
    if (student?.phone) {
      Taro.makePhoneCall({ phoneNumber: student.phone });
    }
  }, [student?.phone]);

  // 发送邮件
  const handleEmail = useCallback(() => {
    if (student?.email) {
      Taro.setClipboardData({ data: student.email });
      Taro.showToast({ title: '邮箱已复制', icon: 'success' });
    }
  }, [student?.email]);

  if (loading || !student) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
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
        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 基本信息 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-4 mb-4">
                <View className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <Text className="text-2xl text-blue-600 font-bold">{student.name.slice(0, 1)}</Text>
                </View>
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Text className="text-xl font-bold text-gray-900">{student.name}</Text>
                    <Text className="text-sm text-gray-400">{student.gender}</Text>
                  </View>
                  <Text className="text-sm text-gray-500">{student.studentId}</Text>
                </View>
              </View>

              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center gap-3">
                  <GraduationCap size={16} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{student.college}</Text>
                </View>
                <View className="flex flex-row items-center gap-3">
                  <Building2 size={16} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{student.major} · {student.class}</Text>
                </View>
                <View className="flex flex-row items-center gap-3">
                  <Calendar size={16} color="#6B7280" />
                  <Text className="text-sm text-gray-600">出生日期：{student.birthDate}</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 联系方式 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">联系方式</Text>
              <View className="flex flex-col gap-3">
                <View 
                  className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                  onClick={handleCall}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Phone size={18} color="#2563EB" />
                    <Text className="text-sm text-gray-900">{student.phone}</Text>
                  </View>
                  <Text className="text-xs text-blue-600">拨打</Text>
                </View>
                <View 
                  className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                  onClick={handleEmail}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Mail size={18} color="#2563EB" />
                    <Text className="text-sm text-gray-900">{student.email}</Text>
                  </View>
                  <Text className="text-xs text-blue-600">复制</Text>
                </View>
                <View className="flex flex-row items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <User size={18} color="#6B7280" />
                  <Text className="text-sm text-gray-900">{student.address}</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 就业信息 */}
          {student.status === 'employed' && (
            <Card className="mb-4 shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-3">就业信息</Text>
                <View className="flex flex-col gap-3">
                  <View className="flex flex-row items-center justify-between p-3 bg-green-50 rounded-xl">
                    <View className="flex flex-row items-center gap-3">
                      <Briefcase size={18} color="#10B981" />
                      <Text className="text-sm text-gray-900">就业单位</Text>
                    </View>
                    <Text className="text-sm font-medium text-green-600">{student.company}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <Text className="text-sm text-gray-600">岗位</Text>
                    <Text className="text-sm text-gray-900">{student.position}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <Text className="text-sm text-gray-600">薪资</Text>
                    <Text className="text-sm font-medium text-green-600">{student.salary}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <Text className="text-sm text-gray-600">行业</Text>
                    <Text className="text-sm text-gray-900">{student.industry}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <Text className="text-sm text-gray-600">工作城市</Text>
                    <Text className="text-sm text-gray-900">{student.workCity}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <Text className="text-sm text-gray-600">入职时间</Text>
                    <Text className="text-sm text-gray-900">{student.employmentTime}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          )}

          {/* 升学信息 */}
          {student.status === 'further_study' && (
            <Card className="mb-4 shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-3">升学信息</Text>
                <View className="flex flex-col gap-3">
                  <View className="flex flex-row items-center justify-between p-3 bg-blue-50 rounded-xl">
                    <Text className="text-sm text-gray-600">升学院校</Text>
                    <Text className="text-sm font-medium text-blue-600">{student.furtherSchool || '待更新'}</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <Text className="text-sm text-gray-600">专业方向</Text>
                    <Text className="text-sm text-gray-900">{student.furtherMajor || '待更新'}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          )}

          {/* 三方协议 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">三方协议</Text>
              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <Text className="text-sm text-gray-600">签署状态</Text>
                  <View className="flex flex-row items-center gap-2">
                    {student.agreementSigned ? (
                      <>
                        <CheckLine size={16} color="#10B981" />
                        <Text className="text-sm text-green-600">已签署</Text>
                      </>
                    ) : (
                      <>
                        <TriangleAlert size={16} color="#F59E0B" />
                        <Text className="text-sm text-amber-600">未签署</Text>
                      </>
                    )}
                  </View>
                </View>
                {student.agreementSigned && (
                  <>
                    <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <Text className="text-sm text-gray-600">签署时间</Text>
                      <Text className="text-sm text-gray-900">{student.agreementTime}</Text>
                    </View>
                    <View className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <Text className="text-sm text-gray-600">协议文件</Text>
                      <Text className="text-sm text-blue-600">{student.agreementFile}</Text>
                    </View>
                  </>
                )}
              </View>
            </CardContent>
          </Card>

          {/* 备注记录 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">备注记录</Text>
              <View className="flex flex-col gap-2">
                {student.notes.map((note, index) => (
                  <View key={index} className="flex flex-row items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <Clock size={14} color="#9CA3AF" className="flex-shrink-0 mt-1" />
                    <Text className="text-sm text-gray-700">{note}</Text>
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>

          {/* 更新时间 */}
          <View className="flex flex-row items-center justify-center gap-2 py-4">
            <Text className="text-xs text-gray-400">创建于 {student.createTime}</Text>
            <Text className="text-xs text-gray-300">|</Text>
            <Text className="text-xs text-gray-400">更新于 {student.updateTime}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

StudentDetailPage.displayName = 'StudentDetailPage';

export default StudentDetailPage;
