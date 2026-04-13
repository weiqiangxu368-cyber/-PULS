import { View, Text, Input, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState } from 'react';
import { ArrowLeft, GraduationCap, Building2, Shield, UserPlus } from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 注册页面 - 浅蓝色清爽风格
 * 支持学生、企业、招就处三种角色注册
 */

interface FormErrors {
  [key: string]: string;
}

const RegisterPage = () => {
  const router = useRouter();
  const role = (router.params.role as 'student' | 'enterprise' | 'education') || 'student';

  const [loading, setLoading] = useState(false);

  // 学生注册表单
  const [studentForm, setStudentForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    student_no: '',
    name: '',
    gender: 'male',
    college_id: 1,
    major: '',
    grade: '',
    education_level: 'bachelor',
    graduation_year: 2025,
  });

  // 企业注册表单
  const [enterpriseForm, setEnterpriseForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    company_name: '',
    credit_code: '',
    company_type: 'private',
    industry: '',
    scale: '50-150',
    address: '',
    province: '',
    city: '',
    contact_person: '',
    contact_phone: '',
    contact_email: '',
    business_license: '',
    description: '',
  });

  // 招就处注册表单
  const [educationForm, setEducationForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    admin_name: '',
    province: '',
    invite_code: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
  };

  // 切换角色
  const handleRoleChange = (newRole: 'student' | 'enterprise' | 'education') => {
    Taro.redirectTo({
      url: `/pages/register/index?role=${newRole}`,
    });
  };

  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (role === 'student') {
      if (!studentForm.username) newErrors.username = '请输入用户名';
      else if (studentForm.username.length < 3) newErrors.username = '用户名至少3个字符';

      if (!studentForm.password) newErrors.password = '请输入密码';
      else if (studentForm.password.length < 6) newErrors.password = '密码至少6个字符';

      if (studentForm.password !== studentForm.confirmPassword) {
        newErrors.confirmPassword = '两次密码输入不一致';
      }

      if (!studentForm.email) newErrors.email = '请输入邮箱';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentForm.email)) {
        newErrors.email = '请输入有效的邮箱地址';
      }

      if (!studentForm.student_no) newErrors.student_no = '请输入学号';
      if (!studentForm.name) newErrors.name = '请输入姓名';
      if (!studentForm.major) newErrors.major = '请输入专业';
      if (!studentForm.grade) newErrors.grade = '请输入年级';
    } else if (role === 'enterprise') {
      if (!enterpriseForm.username) newErrors.username = '请输入用户名';
      else if (enterpriseForm.username.length < 3) newErrors.username = '用户名至少3个字符';

      if (!enterpriseForm.password) newErrors.password = '请输入密码';
      else if (enterpriseForm.password.length < 6) newErrors.password = '密码至少6个字符';

      if (enterpriseForm.password !== enterpriseForm.confirmPassword) {
        newErrors.confirmPassword = '两次密码输入不一致';
      }

      if (!enterpriseForm.email) newErrors.email = '请输入邮箱';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enterpriseForm.email)) {
        newErrors.email = '请输入有效的邮箱地址';
      }

      if (!enterpriseForm.company_name) newErrors.company_name = '请输入公司名称';
      if (!enterpriseForm.credit_code) newErrors.credit_code = '请输入统一社会信用代码';
      if (!enterpriseForm.industry) newErrors.industry = '请输入所属行业';
      if (!enterpriseForm.address) newErrors.address = '请输入公司地址';
      if (!enterpriseForm.province) newErrors.province = '请输入省份';
      if (!enterpriseForm.city) newErrors.city = '请输入城市';
      if (!enterpriseForm.contact_person) newErrors.contact_person = '请输入联系人';
      if (!enterpriseForm.contact_phone) newErrors.contact_phone = '请输入联系电话';
      if (!enterpriseForm.business_license) newErrors.business_license = '请输入营业执照';
    } else if (role === 'education') {
      if (!educationForm.username) newErrors.username = '请输入用户名';
      else if (educationForm.username.length < 3) newErrors.username = '用户名至少3个字符';

      if (!educationForm.password) newErrors.password = '请输入密码';
      else if (educationForm.password.length < 6) newErrors.password = '密码至少6个字符';

      if (educationForm.password !== educationForm.confirmPassword) {
        newErrors.confirmPassword = '两次密码输入不一致';
      }

      if (!educationForm.email) newErrors.email = '请输入邮箱';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(educationForm.email)) {
        newErrors.email = '请输入有效的邮箱地址';
      }

      if (!educationForm.admin_name) newErrors.admin_name = '请输入姓名';
      if (!educationForm.province) newErrors.province = '请输入省份';
      if (!educationForm.invite_code) newErrors.invite_code = '请输入邀请码';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交注册
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      let endpoint = '';
      let data: any = {};

      if (role === 'student') {
        endpoint = '/api/auth/register/student';
        data = {
          username: studentForm.username,
          password: studentForm.password,
          email: studentForm.email,
          student_no: studentForm.student_no,
          name: studentForm.name,
          gender: studentForm.gender,
          college_id: studentForm.college_id,
          major: studentForm.major,
          grade: studentForm.grade,
          education_level: studentForm.education_level,
          graduation_year: studentForm.graduation_year,
        };
      } else if (role === 'enterprise') {
        endpoint = '/api/auth/register/enterprise';
        data = {
          username: enterpriseForm.username,
          password: enterpriseForm.password,
          email: enterpriseForm.email,
          company_name: enterpriseForm.company_name,
          credit_code: enterpriseForm.credit_code,
          company_type: enterpriseForm.company_type,
          industry: enterpriseForm.industry,
          scale: enterpriseForm.scale,
          address: enterpriseForm.address,
          province: enterpriseForm.province,
          city: enterpriseForm.city,
          contact_person: enterpriseForm.contact_person,
          contact_phone: enterpriseForm.contact_phone,
          contact_email: enterpriseForm.contact_email,
          business_license: enterpriseForm.business_license,
          description: enterpriseForm.description,
        };
      } else if (role === 'education') {
        endpoint = '/api/auth/register/education';
        data = {
          username: educationForm.username,
          password: educationForm.password,
          email: educationForm.email,
          admin_name: educationForm.admin_name,
          province: educationForm.province,
          invite_code: educationForm.invite_code,
        };
      }

      const res = await Network.request({
        url: endpoint,
        method: 'POST',
        data,
      });

      console.log('注册响应:', res.data);

      if (res.data.code === 200) {
        // 保存 token 和用户信息
        Taro.setStorageSync('token', res.data.data.token);
        Taro.setStorageSync('userInfo', res.data.data.user);

        Taro.showToast({
          title: '注册成功',
          icon: 'success',
          duration: 2000,
        });

        // 延迟跳转到角色选择页
        setTimeout(() => {
          Taro.redirectTo({
            url: '/pages/role/index',
          });
        }, 1500);
      } else {
        Taro.showToast({
          title: res.data.message || '注册失败',
          icon: 'none',
        });
      }
    } catch (error) {
      console.error('注册失败:', error);
      Taro.showToast({
        title: '注册失败，请重试',
        icon: 'none',
      });
    } finally {
      setLoading(false);
    }
  };

  // 角色配置
  const roles = [
    {
      key: 'student',
      label: '学生',
      icon: <GraduationCap size={20} color="#3B82F6" />,
      desc: '学生注册',
    },
    {
      key: 'enterprise',
      label: '企业',
      icon: <Building2 size={20} color="#10B981" />,
      desc: '企业注册',
    },
    {
      key: 'education',
      label: '招就处',
      icon: <Shield size={20} color="#8B5CF6" />,
      desc: '招就处注册',
    },
  ];

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部导航栏 */}
      <View
        className="px-4 pt-4 pb-4 flex-shrink-0 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 40%, #BFDBFE 70%, #93C5FD 100%)',
        }}
      >
        <View className="flex flex-row items-center relative z-10">
          <View className="w-16" onClick={handleBack}>
            <ArrowLeft size={24} color="#1E40AF" />
          </View>
          <View className="flex-1 text-center">
            <Text className="block text-xl font-bold text-blue-900">
              {role === 'student' ? '学生注册' : role === 'enterprise' ? '企业注册' : '招就处注册'}
            </Text>
          </View>
          <View className="w-16"></View>
        </View>
      </View>

      {/* 角色选择 */}
      <View className="px-4 py-4">
        <View className="bg-white rounded-xl p-4 shadow-sm">
          <Text className="block text-sm font-semibold text-gray-700 mb-3">选择角色</Text>
          <View className="flex flex-row gap-3">
            {roles.map((r) => (
              <View
                key={r.key}
                className={`flex-1 py-3 px-4 rounded-xl flex flex-col items-center gap-2 cursor-pointer ${
                  role === r.key ? 'ring-2 ring-blue-500' : 'bg-gray-50'
                }`}
                style={{
                  background: role === r.key ? 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' : '#F9FAFB',
                }}
                onClick={() => handleRoleChange(r.key as any)}
              >
                {r.icon}
                <Text className="text-xs font-medium text-gray-700">{r.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 注册表单 */}
      <ScrollView scrollY className="flex-1 px-4 pb-4">
        <View className="bg-white rounded-xl p-4 shadow-sm">
          {/* 通用信息 */}
          <View className="mb-4">
            <Text className="block text-sm font-semibold text-gray-700 mb-3">基本信息</Text>

            <View className="space-y-3">
              {/* 用户名 */}
              <View>
                <Text className="block text-xs text-gray-600 mb-1">用户名 *</Text>
                <View className={`rounded-lg px-3 py-2 border ${errors.username ? 'border-red-500' : 'border-gray-200'}`}>
                  <Input
                    value={role === 'student' ? studentForm.username : role === 'enterprise' ? enterpriseForm.username : educationForm.username}
                    onInput={(e) => {
                      const value = e.detail.value;
                      if (role === 'student') setStudentForm({ ...studentForm, username: value });
                      else if (role === 'enterprise') setEnterpriseForm({ ...enterpriseForm, username: value });
                      else setEducationForm({ ...educationForm, username: value });
                    }}
                    placeholder="请输入用户名（3-50个字符）"
                    className="w-full text-sm"
                  />
                </View>
                {errors.username && <Text className="text-xs text-red-500 mt-1">{errors.username}</Text>}
              </View>

              {/* 密码 */}
              <View>
                <Text className="block text-xs text-gray-600 mb-1">密码 *</Text>
                <View className={`rounded-lg px-3 py-2 border ${errors.password ? 'border-red-500' : 'border-gray-200'}`}>
                  <Input
                    password
                    value={role === 'student' ? studentForm.password : role === 'enterprise' ? enterpriseForm.password : educationForm.password}
                    onInput={(e) => {
                      const value = e.detail.value;
                      if (role === 'student') setStudentForm({ ...studentForm, password: value });
                      else if (role === 'enterprise') setEnterpriseForm({ ...enterpriseForm, password: value });
                      else setEducationForm({ ...educationForm, password: value });
                    }}
                    placeholder="请输入密码（至少6个字符）"
                    className="w-full text-sm"
                  />
                </View>
                {errors.password && <Text className="text-xs text-red-500 mt-1">{errors.password}</Text>}
              </View>

              {/* 确认密码 */}
              <View>
                <Text className="block text-xs text-gray-600 mb-1">确认密码 *</Text>
                <View className={`rounded-lg px-3 py-2 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-200'}`}>
                  <Input
                    password
                    value={role === 'student' ? studentForm.confirmPassword : role === 'enterprise' ? enterpriseForm.confirmPassword : educationForm.confirmPassword}
                    onInput={(e) => {
                      const value = e.detail.value;
                      if (role === 'student') setStudentForm({ ...studentForm, confirmPassword: value });
                      else if (role === 'enterprise') setEnterpriseForm({ ...enterpriseForm, confirmPassword: value });
                      else setEducationForm({ ...educationForm, confirmPassword: value });
                    }}
                    placeholder="请再次输入密码"
                    className="w-full text-sm"
                  />
                </View>
                {errors.confirmPassword && <Text className="text-xs text-red-500 mt-1">{errors.confirmPassword}</Text>}
              </View>

              {/* 邮箱 */}
              <View>
                <Text className="block text-xs text-gray-600 mb-1">邮箱 *</Text>
                <View className={`rounded-lg px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-200'}`}>
                  <Input
                    value={role === 'student' ? studentForm.email : role === 'enterprise' ? enterpriseForm.email : educationForm.email}
                    onInput={(e) => {
                      const value = e.detail.value;
                      if (role === 'student') setStudentForm({ ...studentForm, email: value });
                      else if (role === 'enterprise') setEnterpriseForm({ ...enterpriseForm, email: value });
                      else setEducationForm({ ...educationForm, email: value });
                    }}
                    placeholder="请输入邮箱地址"
                    className="w-full text-sm"
                  />
                </View>
                {errors.email && <Text className="text-xs text-red-500 mt-1">{errors.email}</Text>}
              </View>
            </View>
          </View>

          {/* 角色特定信息 */}
          {role === 'student' && (
            <View className="mb-4">
              <Text className="block text-sm font-semibold text-gray-700 mb-3">学生信息</Text>
              <View className="space-y-3">
                <View>
                  <Text className="block text-xs text-gray-600 mb-1">姓名 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.name ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={studentForm.name}
                      onInput={(e) => setStudentForm({ ...studentForm, name: e.detail.value })}
                      placeholder="请输入真实姓名"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.name && <Text className="text-xs text-red-500 mt-1">{errors.name}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">学号 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.student_no ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={studentForm.student_no}
                      onInput={(e) => setStudentForm({ ...studentForm, student_no: e.detail.value })}
                      placeholder="请输入学号"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.student_no && <Text className="text-xs text-red-500 mt-1">{errors.student_no}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">专业 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.major ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={studentForm.major}
                      onInput={(e) => setStudentForm({ ...studentForm, major: e.detail.value })}
                      placeholder="请输入专业"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.major && <Text className="text-xs text-red-500 mt-1">{errors.major}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">年级 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.grade ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={studentForm.grade}
                      onInput={(e) => setStudentForm({ ...studentForm, grade: e.detail.value })}
                      placeholder="请输入年级（如：2024级）"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.grade && <Text className="text-xs text-red-500 mt-1">{errors.grade}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">毕业年份 *</Text>
                  <Input
                    type="number"
                    value={studentForm.graduation_year.toString()}
                    onInput={(e) => setStudentForm({ ...studentForm, graduation_year: parseInt(e.detail.value) || 2025 })}
                    placeholder="请输入毕业年份"
                    className="w-full text-sm rounded-lg px-3 py-2 border border-gray-200"
                  />
                </View>
              </View>
            </View>
          )}

          {role === 'enterprise' && (
            <View className="mb-4">
              <Text className="block text-sm font-semibold text-gray-700 mb-3">企业信息</Text>
              <View className="space-y-3">
                <View>
                  <Text className="block text-xs text-gray-600 mb-1">公司名称 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.company_name ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.company_name}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, company_name: e.detail.value })}
                      placeholder="请输入公司名称"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.company_name && <Text className="text-xs text-red-500 mt-1">{errors.company_name}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">统一社会信用代码 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.credit_code ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.credit_code}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, credit_code: e.detail.value })}
                      placeholder="请输入统一社会信用代码"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.credit_code && <Text className="text-xs text-red-500 mt-1">{errors.credit_code}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">所属行业 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.industry ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.industry}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, industry: e.detail.value })}
                      placeholder="请输入所属行业"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.industry && <Text className="text-xs text-red-500 mt-1">{errors.industry}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">公司地址 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.address ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.address}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, address: e.detail.value })}
                      placeholder="请输入公司地址"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.address && <Text className="text-xs text-red-500 mt-1">{errors.address}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">省份 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.province ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.province}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, province: e.detail.value })}
                      placeholder="请输入省份"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.province && <Text className="text-xs text-red-500 mt-1">{errors.province}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">城市 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.city ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.city}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, city: e.detail.value })}
                      placeholder="请输入城市"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.city && <Text className="text-xs text-red-500 mt-1">{errors.city}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">联系人 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.contact_person ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.contact_person}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, contact_person: e.detail.value })}
                      placeholder="请输入联系人姓名"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.contact_person && <Text className="text-xs text-red-500 mt-1">{errors.contact_person}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">联系电话 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.contact_phone ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.contact_phone}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, contact_phone: e.detail.value })}
                      placeholder="请输入联系电话"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.contact_phone && <Text className="text-xs text-red-500 mt-1">{errors.contact_phone}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">营业执照 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.business_license ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={enterpriseForm.business_license}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, business_license: e.detail.value })}
                      placeholder="请输入营业执照文件地址"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.business_license && <Text className="text-xs text-red-500 mt-1">{errors.business_license}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">公司介绍</Text>
                  <View className="rounded-lg px-3 py-2 border border-gray-200">
                    <Input
                      value={enterpriseForm.description}
                      onInput={(e) => setEnterpriseForm({ ...enterpriseForm, description: e.detail.value })}
                      placeholder="请输入公司介绍（选填）"
                      className="w-full text-sm"
                    />
                  </View>
                </View>
              </View>
            </View>
          )}

          {role === 'education' && (
            <View className="mb-4">
              <Text className="block text-sm font-semibold text-gray-700 mb-3">招就处信息</Text>
              <View className="space-y-3">
                <View>
                  <Text className="block text-xs text-gray-600 mb-1">姓名 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.admin_name ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={educationForm.admin_name}
                      onInput={(e) => setEducationForm({ ...educationForm, admin_name: e.detail.value })}
                      placeholder="请输入真实姓名"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.admin_name && <Text className="text-xs text-red-500 mt-1">{errors.admin_name}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">省份 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.province ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={educationForm.province}
                      onInput={(e) => setEducationForm({ ...educationForm, province: e.detail.value })}
                      placeholder="请输入所在省份"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.province && <Text className="text-xs text-red-500 mt-1">{errors.province}</Text>}
                </View>

                <View>
                  <Text className="block text-xs text-gray-600 mb-1">邀请码 *</Text>
                  <View className={`rounded-lg px-3 py-2 border ${errors.invite_code ? 'border-red-500' : 'border-gray-200'}`}>
                    <Input
                      value={educationForm.invite_code}
                      onInput={(e) => setEducationForm({ ...educationForm, invite_code: e.detail.value })}
                      placeholder="请输入邀请码"
                      className="w-full text-sm"
                    />
                  </View>
                  {errors.invite_code && <Text className="text-xs text-red-500 mt-1">{errors.invite_code}</Text>}
                  <Text className="text-xs text-gray-400 mt-1">测试邀请码：EDU2024TEST</Text>
                </View>
              </View>
            </View>
          )}

          {/* 提交按钮 */}
          <View className="mt-6">
            <View
              className="w-full py-3 rounded-xl flex items-center justify-center shadow-md"
              style={{
                background: loading ? 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)' : 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
                boxShadow: loading ? '' : '0 4px 12px rgba(59, 130, 246, 0.35)',
              }}
              onClick={handleSubmit}
            >
              {loading ? (
                <Text className="text-sm font-semibold text-white">注册中...</Text>
              ) : (
                <View className="flex flex-row items-center gap-2">
                  <UserPlus size={18} color="#FFFFFF" />
                  <Text className="text-sm font-semibold text-white">立即注册</Text>
                </View>
              )}
            </View>
          </View>

          {/* 登录提示 */}
          <View className="mt-4 text-center">
            <Text className="text-xs text-gray-500">
              已有账号？
              <Text
                className="text-blue-600 font-medium ml-1"
                onClick={() => Taro.navigateTo({ url: '/pages/login/index' })}
              >
                立即登录
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default RegisterPage;
