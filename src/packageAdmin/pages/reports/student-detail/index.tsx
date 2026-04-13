import { View, Text, ScrollView, Picker, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Download,
  Search,
  ListFilter,
  Users,
  ChevronRight,
  Briefcase,
  Building2,
  GraduationCap,
  MapPin,
  DollarSign
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 学生就业明细报表
 * 功能：学生就业信息查询、筛选、导出
 */

// 就业状态
type EmploymentStatus = 'employed' | 'pending' | 'further_study' | 'abroad' | 'other';

// 学生就业信息
interface StudentEmployment {
  id: number;
  studentId: string;
  name: string;
  gender: 'male' | 'female';
  college: string;
  major: string;
  class: string;
  status: EmploymentStatus;
  companyName?: string;
  position?: string;
  salary?: number;
  location?: string;
  agreementStatus?: 'signed' | 'pending' | 'not_signed';
  furtherSchool?: string;
  abroadCountry?: string;
}

// 筛选条件
interface FilterCondition {
  college: string;
  major: string;
  status: EmploymentStatus | 'all';
  keyword: string;
}

// 状态配置
const statusConfig = {
  employed: { label: '已就业', color: 'text-green-600', bg: 'bg-green-50' },
  pending: { label: '待就业', color: 'text-amber-600', bg: 'bg-amber-50' },
  further_study: { label: '升学', color: 'text-purple-600', bg: 'bg-purple-50' },
  abroad: { label: '出国', color: 'text-blue-600', bg: 'bg-blue-50' },
  other: { label: '其他', color: 'text-gray-600', bg: 'bg-gray-50' }
};

// 三方协议状态
const agreementConfig = {
  signed: { label: '已签', color: 'text-green-600', bg: 'bg-green-100' },
  pending: { label: '待签', color: 'text-amber-600', bg: 'bg-amber-100' },
  not_signed: { label: '未签', color: 'text-gray-600', bg: 'bg-gray-100' }
};

// 学院选项
const collegeOptions = ['全部学院', '计算机学院', '软件学院', '经济学院', '机械工程学院', '外国语学院', '电子工程学院', '管理学院'];

// 专业选项（按学院）
const majorOptionsByCollege: Record<string, string[]> = {
  '全部学院': ['全部专业'],
  '计算机学院': ['全部专业', '计算机科学与技术', '软件工程', '网络工程'],
  '软件学院': ['全部专业', '软件工程', '数字媒体技术'],
  '经济学院': ['全部专业', '经济学', '金融学', '国际经济与贸易'],
  '机械工程学院': ['全部专业', '机械设计制造及其自动化', '车辆工程'],
  '外国语学院': ['全部专业', '英语', '日语'],
  '电子工程学院': ['全部专业', '电子信息工程', '通信工程'],
  '管理学院': ['全部专业', '工商管理', '会计学', '市场营销']
};

// 生成模拟数据
const generateMockStudents = (): StudentEmployment[] => {
  const students: StudentEmployment[] = [];
  const names = ['张伟', '李娜', '王芳', '刘洋', '陈晨', '杨帆', '赵敏', '周杰', '吴昊', '郑雨', 
                 '孙悦', '钱进', '冯雪', '褚峰', '卫青', '蒋涛', '沈静', '韩冰', '曹阳', '许晴'];
  const companies = ['阿里巴巴', '腾讯', '百度', '字节跳动', '华为', '小米', '美团', '京东', '网易', '滴滴'];
  const positions = ['前端工程师', '后端工程师', '产品经理', '数据分析师', 'UI设计师', '运营专员', '市场营销', '人力资源'];
  const schools = ['清华大学', '北京大学', '浙江大学', '复旦大学', '上海交通大学', '南京大学'];
  const countries = ['美国', '英国', '澳大利亚', '加拿大', '新加坡', '日本'];

  for (let i = 1; i <= 50; i++) {
    const college = collegeOptions[Math.floor(Math.random() * (collegeOptions.length - 1)) + 1];
    const major = majorOptionsByCollege[college][Math.floor(Math.random() * (majorOptionsByCollege[college].length - 1)) + 1];
    const statusRand = Math.random();
    let status: EmploymentStatus;
    let companyName, position, salary, location, furtherSchool, abroadCountry, agreementStatus;

    if (statusRand < 0.65) {
      status = 'employed';
      companyName = companies[Math.floor(Math.random() * companies.length)];
      position = positions[Math.floor(Math.random() * positions.length)];
      salary = 6000 + Math.floor(Math.random() * 12000);
      location = ['北京', '上海', '深圳', '杭州', '广州'][Math.floor(Math.random() * 5)];
      agreementStatus = Math.random() > 0.2 ? 'signed' : 'pending';
    } else if (statusRand < 0.75) {
      status = 'further_study';
      furtherSchool = schools[Math.floor(Math.random() * schools.length)];
      agreementStatus = 'not_signed';
    } else if (statusRand < 0.82) {
      status = 'abroad';
      abroadCountry = countries[Math.floor(Math.random() * countries.length)];
      agreementStatus = 'not_signed';
    } else if (statusRand < 0.92) {
      status = 'pending';
      agreementStatus = 'not_signed';
    } else {
      status = 'other';
      agreementStatus = 'not_signed';
    }

    students.push({
      id: i,
      studentId: `2024${String(i).padStart(4, '0')}`,
      name: names[i % names.length],
      gender: Math.random() > 0.5 ? 'male' : 'female',
      college,
      major,
      class: `${major}1班`,
      status,
      companyName,
      position,
      salary,
      location,
      agreementStatus,
      furtherSchool,
      abroadCountry
    });
  }

  return students;
};

const StudentDetailReport = memo(() => {
  const [students, setStudents] = useState<StudentEmployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterCondition>({
    college: '全部学院',
    major: '全部专业',
    status: 'all',
    keyword: ''
  });
  const [showFilter, setShowFilter] = useState(false);

  // 加载数据
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setStudents(generateMockStudents());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 当前专业选项
  const currentMajorOptions = useMemo(() => {
    return majorOptionsByCollege[filter.college] || ['全部专业'];
  }, [filter.college]);

  // 统计数据
  const statistics = useMemo(() => {
    return {
      total: students.length,
      employed: students.filter(s => s.status === 'employed').length,
      pending: students.filter(s => s.status === 'pending').length,
      furtherStudy: students.filter(s => s.status === 'further_study').length,
      abroad: students.filter(s => s.status === 'abroad').length,
      other: students.filter(s => s.status === 'other').length,
      agreementSigned: students.filter(s => s.agreementStatus === 'signed').length,
      agreementPending: students.filter(s => s.agreementStatus === 'pending').length
    };
  }, [students]);

  // 筛选后的学生列表
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      if (filter.college !== '全部学院' && student.college !== filter.college) return false;
      if (filter.major !== '全部专业' && student.major !== filter.major) return false;
      if (filter.status !== 'all' && student.status !== filter.status) return false;
      if (filter.keyword && !student.name.includes(filter.keyword) && !student.studentId.includes(filter.keyword)) return false;
      return true;
    });
  }, [students, filter]);

  // 导出报表
  const handleExport = useCallback(() => {
    Taro.showLoading({ title: '导出中...' });
    setTimeout(() => {
      Taro.hideLoading();
      Taro.showToast({ title: `成功导出 ${filteredStudents.length} 条数据`, icon: 'success' });
    }, 1500);
  }, [filteredStudents.length]);

  // 返回
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/reports/index' });
    }
  }, []);

  // 查看学生详情
  const handleViewStudent = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/admin/student-detail/index?id=${id}` });
  }, []);

  // 重置筛选
  const handleResetFilter = useCallback(() => {
    setFilter({
      college: '全部学院',
      major: '全部专业',
      status: 'all',
      keyword: ''
    });
  }, []);

  // 快速筛选状态
  const handleQuickFilter = useCallback((status: EmploymentStatus | 'all') => {
    setFilter(prev => ({ ...prev, status }));
  }, []);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">学生就业明细</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View 
            className={`p-2 rounded-lg ${showFilter ? 'bg-blue-100' : 'bg-gray-100'}`}
            onClick={() => setShowFilter(!showFilter)}
          >
            <ListFilter size={18} color={showFilter ? '#2563EB' : '#6B7280'} />
          </View>
          <View className="p-2 bg-blue-600 rounded-lg" onClick={handleExport}>
            <Download size={18} color="#FFFFFF" />
          </View>
        </View>
      </View>

      {/* 搜索栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
          <Search size={18} color="#9CA3AF" />
          <Input
            className="flex-1 bg-transparent text-sm"
            placeholder="搜索学生姓名/学号"
            placeholderClass="text-gray-400"
            value={filter.keyword}
            onInput={(e) => setFilter(prev => ({ ...prev, keyword: e.detail.value }))}
          />
        </View>
      </View>

      {/* 筛选面板 */}
      {showFilter && (
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
          <View className="flex flex-row items-center gap-3 mb-3">
            <Picker mode="selector" range={collegeOptions} value={collegeOptions.indexOf(filter.college)} onChange={(e) => {
              const college = collegeOptions[Number(e.detail.value)];
              setFilter(prev => ({ ...prev, college, major: '全部专业' }));
            }}
            >
              <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg flex-1">
                <Text className="text-sm text-gray-700">{filter.college}</Text>
                <ChevronRight size={14} color="#9CA3AF" />
              </View>
            </Picker>
            <Picker mode="selector" range={currentMajorOptions} value={currentMajorOptions.indexOf(filter.major)} onChange={(e) => {
              const major = currentMajorOptions[Number(e.detail.value)];
              setFilter(prev => ({ ...prev, major }));
            }}
            >
              <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg flex-1">
                <Text className="text-sm text-gray-700">{filter.major}</Text>
                <ChevronRight size={14} color="#9CA3AF" />
              </View>
            </Picker>
          </View>
          <View className="flex flex-row items-center justify-between">
            <Text className="text-xs text-gray-500">找到 {filteredStudents.length} 条记录</Text>
            <View className="flex flex-row items-center gap-2">
              <View className="px-3 py-1 bg-gray-100 rounded-lg" onClick={handleResetFilter}>
                <Text className="text-sm text-gray-600">重置</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* 统计卡片 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-4">
            <View 
              className={`px-3 py-2 rounded-lg ${filter.status === 'all' ? 'bg-blue-600' : 'bg-gray-100'}`}
              onClick={() => handleQuickFilter('all')}
            >
              <Text className={`text-sm ${filter.status === 'all' ? 'text-white' : 'text-gray-600'}`}>
                全部 {statistics.total}
              </Text>
            </View>
            <View 
              className={`px-3 py-2 rounded-lg ${filter.status === 'employed' ? 'bg-green-600' : 'bg-green-50'}`}
              onClick={() => handleQuickFilter('employed')}
            >
              <Text className={`text-sm ${filter.status === 'employed' ? 'text-white' : 'text-green-600'}`}>
                已就业 {statistics.employed}
              </Text>
            </View>
            <View 
              className={`px-3 py-2 rounded-lg ${filter.status === 'pending' ? 'bg-amber-600' : 'bg-amber-50'}`}
              onClick={() => handleQuickFilter('pending')}
            >
              <Text className={`text-sm ${filter.status === 'pending' ? 'text-white' : 'text-amber-600'}`}>
                待就业 {statistics.pending}
              </Text>
            </View>
            <View 
              className={`px-3 py-2 rounded-lg ${filter.status === 'further_study' ? 'bg-purple-600' : 'bg-purple-50'}`}
              onClick={() => handleQuickFilter('further_study')}
            >
              <Text className={`text-sm ${filter.status === 'further_study' ? 'text-white' : 'text-purple-600'}`}>
                升学 {statistics.furtherStudy}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 学生列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {filteredStudents.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-20">
              <Users size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无符合条件的数据</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredStudents.map((student) => {
                const statusInfo = statusConfig[student.status];
                const agreementInfo = student.agreementStatus ? agreementConfig[student.agreementStatus] : null;

                return (
                  <View 
                    key={student.id} 
                    className="bg-white rounded-2xl p-4 shadow-sm"
                    onClick={() => handleViewStudent(student.id)}
                  >
                    {/* 头部信息 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <Text className="text-base font-bold text-blue-600">{student.name.charAt(0)}</Text>
                        </View>
                        <View>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-base font-semibold text-gray-900">{student.name}</Text>
                            <Text className="text-xs text-gray-400">{student.studentId}</Text>
                          </View>
                          <Text className="text-xs text-gray-500">{student.college} · {student.major}</Text>
                        </View>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <Badge className={`${statusInfo.bg} ${statusInfo.color} rounded-full`}>
                          {statusInfo.label}
                        </Badge>
                        <ChevronRight size={18} color="#9CA3AF" />
                      </View>
                    </View>

                    {/* 就业详情 */}
                    {student.status === 'employed' && (
                      <View className="bg-gray-50 rounded-xl p-3">
                        <View className="flex flex-row items-center gap-2 mb-2">
                          <Building2 size={14} color="#6B7280" />
                          <Text className="text-sm text-gray-700">{student.companyName}</Text>
                          <Text className="text-xs text-gray-400">|</Text>
                          <Briefcase size={14} color="#6B7280" />
                          <Text className="text-sm text-gray-700">{student.position}</Text>
                        </View>
                        <View className="flex flex-row items-center justify-between">
                          <View className="flex flex-row items-center gap-2">
                            <MapPin size={14} color="#9CA3AF" />
                            <Text className="text-xs text-gray-500">{student.location}</Text>
                            <DollarSign size={14} color="#22C55E" />
                            <Text className="text-xs text-green-600 font-medium">{student.salary?.toLocaleString()}元/月</Text>
                          </View>
                          {agreementInfo && (
                            <Badge className={`${agreementInfo.bg} ${agreementInfo.color} rounded-full text-xs`}>
                              三方{agreementInfo.label}
                            </Badge>
                          )}
                        </View>
                      </View>
                    )}

                    {/* 升学详情 */}
                    {student.status === 'further_study' && student.furtherSchool && (
                      <View className="bg-purple-50 rounded-xl p-3">
                        <View className="flex flex-row items-center gap-2">
                          <GraduationCap size={14} color="#8B5CF6" />
                          <Text className="text-sm text-purple-700">升学至 {student.furtherSchool}</Text>
                        </View>
                      </View>
                    )}

                    {/* 出国详情 */}
                    {student.status === 'abroad' && student.abroadCountry && (
                      <View className="bg-blue-50 rounded-xl p-3">
                        <View className="flex flex-row items-center gap-2">
                          <MapPin size={14} color="#3B82F6" />
                          <Text className="text-sm text-blue-700">前往 {student.abroadCountry} 深造</Text>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

StudentDetailReport.displayName = 'StudentDetailReport';

export default StudentDetailReport;
