import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh, useReachBottom } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Search,
  Users,
  Phone,
  Mail,
  GraduationCap,
  Building2,
  Briefcase,
  ArrowLeft,
  ListFilter
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 学生数据页面
 * 功能：全校学生查询、筛选、就业状态管理
 */

// 就业状态
type EmploymentStatus = 'employed' | 'seeking' | 'further_study' | 'unemployed';

// 学生信息
interface Student {
  id: number;
  name: string;
  studentId: string;
  gender: '男' | '女';
  college: string;
  major: string;
  class: string;
  phone: string;
  email: string;
  status: EmploymentStatus;
  company?: string;
  position?: string;
  salary?: string;
  agreementSigned: boolean;
  updateTime: string;
}

// 状态配置
const statusConfig: Record<EmploymentStatus, { label: string; className: string }> = {
  employed: { label: '已就业', className: 'bg-green-50 text-green-600' },
  seeking: { label: '求职中', className: 'bg-amber-50 text-amber-600' },
  further_study: { label: '升学', className: 'bg-blue-50 text-blue-600' },
  unemployed: { label: '未就业', className: 'bg-gray-50 text-gray-600' }
};

// 学院列表
const collegeOptions = ['全部学院', '计算机学院', '软件学院', '经济学院', '机械工程学院', '外国语学院', '电子工程学院', '管理学院', '材料学院'];

// 状态筛选列表
const statusOptions = ['全部状态', '已就业', '求职中', '升学', '未就业'];

// 模拟数据
const generateMockStudents = (): Student[] => [
  { id: 1, name: '张三', studentId: '2020001', gender: '男', college: '计算机学院', major: '计算机科学与技术', class: '计科2001', phone: '13800138001', email: 'zhangsan@edu.cn', status: 'employed', company: '阿里巴巴', position: '前端工程师', salary: '25K', agreementSigned: true, updateTime: '2024-03-15' },
  { id: 2, name: '李四', studentId: '2020002', gender: '女', college: '计算机学院', major: '软件工程', class: '软工2001', phone: '13800138002', email: 'lisi@edu.cn', status: 'employed', company: '腾讯科技', position: '后端开发', salary: '28K', agreementSigned: true, updateTime: '2024-03-14' },
  { id: 3, name: '王五', studentId: '2020003', gender: '男', college: '软件学院', major: '软件工程', class: '软工2002', phone: '13800138003', email: 'wangwu@edu.cn', status: 'seeking', agreementSigned: false, updateTime: '2024-03-13' },
  { id: 4, name: '赵六', studentId: '2020004', gender: '女', college: '经济学院', major: '金融学', class: '金融2001', phone: '13800138004', email: 'zhaoliu@edu.cn', status: 'further_study', agreementSigned: false, updateTime: '2024-03-12' },
  { id: 5, name: '钱七', studentId: '2020005', gender: '男', college: '机械工程学院', major: '机械设计制造及其自动化', class: '机械2001', phone: '13800138005', email: 'qianqi@edu.cn', status: 'unemployed', agreementSigned: false, updateTime: '2024-03-11' },
  { id: 6, name: '孙八', studentId: '2020006', gender: '女', college: '外国语学院', major: '英语', class: '英语2001', phone: '13800138006', email: 'sunba@edu.cn', status: 'employed', company: '字节跳动', position: '产品运营', salary: '20K', agreementSigned: true, updateTime: '2024-03-10' },
  { id: 7, name: '周九', studentId: '2020007', gender: '男', college: '电子工程学院', major: '电子信息工程', class: '电信2001', phone: '13800138007', email: 'zhoujiu@edu.cn', status: 'seeking', agreementSigned: false, updateTime: '2024-03-09' },
  { id: 8, name: '吴十', studentId: '2020008', gender: '女', college: '管理学院', major: '会计学', class: '会计2001', phone: '13800138008', email: 'wushi@edu.cn', status: 'employed', company: '华为技术有限公司', position: '财务专员', salary: '18K', agreementSigned: true, updateTime: '2024-03-08' },
  { id: 9, name: '郑十一', studentId: '2020009', gender: '男', college: '材料学院', major: '材料科学与工程', class: '材料2001', phone: '13800138009', email: 'zheng11@edu.cn', status: 'further_study', agreementSigned: false, updateTime: '2024-03-07' },
  { id: 10, name: '王十二', studentId: '2020010', gender: '女', college: '计算机学院', major: '网络工程', class: '网工2001', phone: '13800138010', email: 'wang12@edu.cn', status: 'employed', company: '美团点评', position: '测试工程师', salary: '16K', agreementSigned: true, updateTime: '2024-03-06' }
];

const StudentsPage = memo(() => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('全部学院');
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [showFilter, setShowFilter] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setStudents(generateMockStudents());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 下拉刷新
  usePullDownRefresh(() => {
    setHasMore(true);
    setTimeout(() => {
      setStudents(generateMockStudents());
      Taro.stopPullDownRefresh();
    }, 500);
  });

  // 上拉加载
  useReachBottom(() => {
    if (hasMore && !loading) {
      setHasMore(false);
    }
  });

  // 查看详情
  const handleViewDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/admin/student-detail/index?id=${id}` });
  }, []);

  // 返回首页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 筛选后的学生列表
  const filteredStudents = useMemo(() => {
    let result = students;
    if (searchKeyword) {
      result = result.filter(s =>
        s.name.includes(searchKeyword) ||
        s.studentId.includes(searchKeyword) ||
        s.company?.includes(searchKeyword)
      );
    }
    if (collegeFilter !== '全部学院') {
      result = result.filter(s => s.college === collegeFilter);
    }
    if (statusFilter !== '全部状态') {
      const statusMap: Record<string, EmploymentStatus> = {
        '已就业': 'employed',
        '求职中': 'seeking',
        '升学': 'further_study',
        '未就业': 'unemployed'
      };
      result = result.filter(s => s.status === statusMap[statusFilter]);
    }
    return result;
  }, [students, searchKeyword, collegeFilter, statusFilter]);

  // 统计数据
  const stats = useMemo(() => ({
    total: students.length,
    employed: students.filter(s => s.status === 'employed').length,
    seeking: students.filter(s => s.status === 'seeking').length,
    furtherStudy: students.filter(s => s.status === 'further_study').length,
    unemployed: students.filter(s => s.status === 'unemployed').length,
    agreementSigned: students.filter(s => s.agreementSigned).length
  }), [students]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">学生数据</Text>
        </View>
        <View
          className="p-2 rounded-full bg-gray-100"
          onClick={() => setShowFilter(!showFilter)}
        >
          <ListFilter size={18} color={showFilter ? '#2563EB' : '#6B7280'} />
        </View>
      </View>

      {/* 统计概览 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row justify-between items-center">
          <View className="flex flex-col items-center flex-1">
            <Text className="text-xl font-bold text-gray-900">{stats.total}</Text>
            <Text className="text-xs text-gray-500">总人数</Text>
          </View>
          <View className="w-px h-8 bg-gray-200" />
          <View className="flex flex-col items-center flex-1">
            <Text className="text-xl font-bold text-green-500">{stats.employed}</Text>
            <Text className="text-xs text-gray-500">已就业</Text>
          </View>
          <View className="w-px h-8 bg-gray-200" />
          <View className="flex flex-col items-center flex-1">
            <Text className="text-xl font-bold text-amber-500">{stats.seeking}</Text>
            <Text className="text-xs text-gray-500">求职中</Text>
          </View>
          <View className="w-px h-8 bg-gray-200" />
          <View className="flex flex-col items-center flex-1">
            <Text className="text-xl font-bold text-red-500">{stats.unemployed}</Text>
            <Text className="text-xs text-gray-500">未就业</Text>
          </View>
        </View>
      </View>

      {/* 搜索栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
          <Search size={16} color="#9CA3AF" />
          <View className="flex-1">
            <Input
              className="bg-transparent border-0 p-0 h-auto"
              placeholder="搜索姓名、学号、企业..."
              value={searchKeyword}
              onInput={(e) => setSearchKeyword(e.detail.value)}
            />
          </View>
        </View>

        {/* 筛选面板 */}
        {showFilter && (
          <View className="mt-3 pt-3 border-t border-gray-100">
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-sm text-gray-600">学院筛选</Text>
            </View>
            <View className="flex flex-row flex-wrap gap-2 mb-3">
              {collegeOptions.map(college => (
                <Badge
                  key={college}
                  className={`rounded-full ${collegeFilter === college ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
                  onClick={() => setCollegeFilter(college)}
                >
                  {college}
                </Badge>
              ))}
            </View>
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-sm text-gray-600">状态筛选</Text>
            </View>
            <View className="flex flex-row flex-wrap gap-2">
              {statusOptions.map(status => (
                <Badge
                  key={status}
                  className={`rounded-full ${statusFilter === status ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </Badge>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* 学生列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredStudents.length === 0 ? (
            <View className="shadow-sm rounded-2xl bg-white p-8 flex flex-col items-center justify-center">
              <Users size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无学生数据</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredStudents.map(student => {
                const statusInfo = statusConfig[student.status];
                return (
                  <View key={student.id} className="shadow-sm rounded-2xl bg-white p-4">
                    {/* 头部信息 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <Text className="text-blue-600 font-medium">{student.name.slice(0, 1)}</Text>
                        </View>
                        <View>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-base font-semibold text-gray-900">{student.name}</Text>
                            <Text className="text-xs text-gray-400">{student.gender}</Text>
                          </View>
                          <Text className="text-xs text-gray-500">{student.studentId}</Text>
                        </View>
                      </View>
                      <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                    </View>

                    {/* 基本信息 */}
                    <View className="flex flex-col gap-2 mb-3 pb-3 border-b border-gray-100">
                      <View className="flex flex-row items-center gap-2">
                        <GraduationCap size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{student.college} · {student.major}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <Building2 size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{student.class}</Text>
                      </View>
                      {student.company && (
                        <View className="flex flex-row items-center gap-2">
                          <Briefcase size={14} color="#9CA3AF" />
                          <Text className="text-sm text-gray-600">{student.company} · {student.position}</Text>
                        </View>
                      )}
                    </View>

                    {/* 联系方式 */}
                    <View className="flex flex-col gap-2 mb-3 pb-3 border-b border-gray-100">
                      <View className="flex flex-row items-center gap-2">
                        <Phone size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{student.phone}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <Mail size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{student.email}</Text>
                      </View>
                    </View>

                    {/* 操作按钮 */}
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row items-center gap-2">
                        {student.agreementSigned && (
                          <Badge className="bg-green-50 text-green-600 rounded-full">已签三方</Badge>
                        )}
                        <Text className="text-xs text-gray-400">更新于 {student.updateTime}</Text>
                      </View>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetail(student.id)}
                      >
                        查看详情
                      </Button>
                    </View>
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

StudentsPage.displayName = 'StudentsPage';

export default StudentsPage;
