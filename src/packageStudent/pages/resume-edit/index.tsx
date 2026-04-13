import { View, Text, ScrollView, Textarea, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  User,
  GraduationCap,
  Target,
  Briefcase,
  Award,
  Plus,
  ChevronRight,
  Save,
  Eye,
  Cpu
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 简历编辑页面 - 浅蓝色清爽风格
 * 支持编辑基本信息、教育背景、求职意向、经历等
 */

// 简历数据类型
interface ResumeData {
  id?: number;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  gender: string;
  birthDate: string;
  education: {
    school: string;
    major: string;
    degree: string;
    startDate: string;
    endDate: string;
    gpa?: string;
    honors?: string[];
  }[];
  intention: {
    position: string;
    city: string;
    salary: string;
    type: string; // 全职/实习
  };
  experiences: {
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  skills: string[];
  certificates: string[];
  selfIntroduction: string;
}

const ResumeEditPage = () => {
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('basic');
  const [resume, setResume] = useState<ResumeData>({
    name: '',
    phone: '',
    email: '',
    avatar: '',
    gender: '男',
    birthDate: '2000-01-01',
    education: [{
      school: '',
      major: '',
      degree: '本科',
      startDate: '2020-09',
      endDate: '2024-06',
      gpa: '',
      honors: []
    }],
    intention: {
      position: '',
      city: '',
      salary: '',
      type: '全职'
    },
    experiences: [],
    skills: [],
    certificates: [],
    selfIntroduction: ''
  });

  // 性别选择
  const genderOptions = ['男', '女'];

  // 学历选择
  const degreeOptions = ['大专', '本科', '硕士', '博士'];

  // 求职类型选择
  const jobTypeOptions = ['全职', '实习', '兼职'];

  // 获取简历数据
  const fetchResume = async () => {
    try {
      const res = await Network.request({
        url: '/api/student/resume',
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        setResume(res.data.data);
      }
    } catch (error) {
      console.error('获取简历失败:', error);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  // 验证手机号格式
  const validatePhone = (phone: string): boolean => {
    return /^1[3-9]\d{9}$/.test(phone);
  };

  // 验证邮箱格式
  const validateEmail = (email: string): boolean => {
    if (!email) return true; // 邮箱非必填
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
  };

  // 保存简历
  const handleSave = async () => {
    // 验证必填字段
    if (!resume.name.trim()) {
      Taro.showToast({ title: '请填写姓名', icon: 'none' });
      return;
    }
    if (!resume.phone.trim()) {
      Taro.showToast({ title: '请填写手机号', icon: 'none' });
      return;
    }
    if (!validatePhone(resume.phone)) {
      Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }
    if (resume.email && !validateEmail(resume.email)) {
      Taro.showToast({ title: '请输入正确的邮箱格式', icon: 'none' });
      return;
    }

    setSaving(true);
    try {
      const res = await Network.request({
        url: '/api/student/resume',
        method: 'POST',
        data: resume
      });


      if (res.data.code === 200 && res.data.data?.success) {
        Taro.showToast({ title: '保存成功', icon: 'success' });
        // 重新获取简历数据
        fetchResume();
      } else {
        Taro.showToast({ title: res.data.data?.message || res.data.msg || '保存失败', icon: 'none' });
      }
    } catch (error) {
      console.error('保存简历失败:', error);
      Taro.showToast({ title: '网络错误', icon: 'none' });
    } finally {
      setSaving(false);
    }
  };

  // 预览简历
  const handlePreview = () => {
    Taro.navigateTo({
      url: '../resume-preview/index'
    });
  };

  // 添加教育经历
  const addEducation = () => {
    setResume({
      ...resume,
      education: [
        ...resume.education,
        {
          school: '',
          major: '',
          degree: '本科',
          startDate: '',
          endDate: '',
          gpa: '',
          honors: []
        }
      ]
    });
  };

  // 添加实习/项目经历
  const addExperience = () => {
    setResume({
      ...resume,
      experiences: [
        ...resume.experiences,
        {
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          description: ''
        }
      ]
    });
  };

  // 渲染区块标题 - 浅蓝色清爽风格
  const renderSectionHeader = (
    icon: React.ReactNode,
    title: string,
    isActive: boolean,
    onClick: () => void
  ) => (
    <View
      className="flex flex-row items-center justify-between p-4"
      style={{ 
        background: isActive ? '#EFF6FF' : '#FFFFFF'
      }}
      onClick={onClick}
    >
      <View className="flex flex-row items-center gap-2">
        <View 
          className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ 
            background: isActive ? '#3B82F6' : '#DBEAFE'
          }}
        >
          {icon}
        </View>
        <Text 
          className="text-base font-medium"
          style={{ 
            color: isActive ? '#3B82F6' : '#6B7280'
          }}
        >
          {title}
        </Text>
        {isActive && (
          <View 
            className="px-2 py-1 rounded-full"
            style={{ background: '#3B82F6' }}
          >
            <Text className="text-xs text-white">编辑中</Text>
          </View>
        )}
      </View>
      <ChevronRight
        size={20}
        color="#3B82F6"
        style={{ transform: isActive ? 'rotate(90deg)' : 'rotate(0deg)' }}
      />
    </View>
  );

  // 渲染输入框 - 浅蓝色清爽风格
  const renderInput = (
    label: string,
    value: string,
    placeholder: string,
    onChange: (value: string) => void,
    required?: boolean,
    type?: string,
    maxlength?: number
  ) => (
    <View className="mb-4">
      <View className="flex flex-row items-center gap-1 mb-2">
        <View 
          className="w-1 h-4 rounded-full"
          style={{ background: '#3B82F6' }}
        />
        <Text className="text-sm text-gray-700">{label}</Text>
        {required && <Text className="text-sm text-red-500">*</Text>}
      </View>
      <View 
        className="rounded-xl px-3 py-2"
        style={{ 
          background: '#F9FAFB',
          border: '1px solid #E5E7EB'
        }}
      >
        <Input
          className="w-full bg-transparent text-sm text-gray-900"
          placeholder={placeholder}
          placeholderStyle="color: #9CA3AF"
          value={value}
          onInput={(e) => onChange(e.detail.value)}
          type={type as 'text' | 'number' | 'idcard' | 'digit' | undefined}
          maxlength={maxlength}
        />
      </View>
    </View>
  );

  // 渲染选择器 - 浅蓝色清爽风格
  const renderPicker = (
    label: string,
    value: string,
    options: string[],
    onChange: (index: number) => void
  ) => (
    <View className="mb-4">
      <View className="flex flex-row items-center gap-1 mb-2">
        <View 
          className="w-1 h-4 rounded-full"
          style={{ background: '#3B82F6' }}
        />
        <Text className="text-sm text-gray-700">{label}</Text>
      </View>
      <Picker
        mode="selector"
        range={options}
        value={options.indexOf(value)}
        onChange={(e) => onChange(Number(e.detail.value))}
      >
        <View 
          className="rounded-xl px-3 py-2 flex flex-row justify-between items-center"
          style={{ 
            background: '#F9FAFB',
            border: '1px solid #E5E7EB'
          }}
        >
          <Text className="text-sm text-gray-900">{value}</Text>
          <ChevronRight size={16} color="#6B7280" />
        </View>
      </Picker>
    </View>
  );

  return (
    <View className="min-h-screen flex flex-col bg-gray-50">
      {/* 页面标题栏 */}
      <View 
        className="px-4 py-3"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="flex flex-row items-center gap-2">
          <View 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: '#DBEAFE' }}
          >
            <Cpu size={20} color="#3B82F6" />
          </View>
          <View>
            <Text className="text-gray-900 text-lg font-bold">编辑简历</Text>
            <Text className="text-gray-600 text-xs">完善简历信息，提升求职竞争力</Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="pb-24" style={{ height: 'calc(100vh - 60px)' }}>
        {/* 基本信息 */}
        <View 
          className="mx-4 mt-4 rounded-2xl overflow-hidden"
          style={{ 
            background: '#FFFFFF',
            border: '1px solid #E5E7EB'
          }}
        >
          {renderSectionHeader(
            <User size={18} color={activeSection === 'basic' ? '#FFFFFF' : '#3B82F6'} />,
            '基本信息',
            activeSection === 'basic',
            () => setActiveSection(activeSection === 'basic' ? '' : 'basic')
          )}
          {activeSection === 'basic' && (
            <View className="px-4 pb-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              <View className="mt-4">
                {renderInput('姓名', resume.name, '请输入姓名', (v) => setResume({ ...resume, name: v }), true, 'text', 20)}
                {renderPicker('性别', resume.gender, genderOptions, (idx) => {
                  setResume({ ...resume, gender: genderOptions[idx] });
                })}
                {renderInput('手机号', resume.phone, '请输入11位手机号', (v) => setResume({ ...resume, phone: v }), true, 'number', 11)}
                {renderInput('邮箱', resume.email, '请输入邮箱（选填）', (v) => setResume({ ...resume, email: v }), false, 'text', 50)}
              </View>
            </View>
          )}
        </View>

        {/* 教育背景 */}
        <View 
          className="mx-4 mt-3 rounded-2xl overflow-hidden"
          style={{ 
            background: '#FFFFFF',
            border: '1px solid #E5E7EB'
          }}
        >
          {renderSectionHeader(
            <GraduationCap size={18} color={activeSection === 'education' ? '#FFFFFF' : '#3B82F6'} />,
            '教育背景',
            activeSection === 'education',
            () => setActiveSection(activeSection === 'education' ? '' : 'education')
          )}
          {activeSection === 'education' && (
            <View className="px-4 pb-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              {resume.education.map((edu, idx) => (
                <View key={idx} className="mt-4">
                  {resume.education.length > 1 && (
                    <View 
                      className="px-3 py-1 rounded-lg mb-3 self-start"
                      style={{ background: '#EFF6FF' }}
                    >
                      <Text className="text-xs text-blue-600">教育经历 {idx + 1}</Text>
                    </View>
                  )}
                  {renderInput('学校', edu.school, '请输入学校名称', (v) => {
                    const newEdu = [...resume.education];
                    newEdu[idx].school = v;
                    setResume({ ...resume, education: newEdu });
                  })}
                  {renderInput('专业', edu.major, '请输入专业名称', (v) => {
                    const newEdu = [...resume.education];
                    newEdu[idx].major = v;
                    setResume({ ...resume, education: newEdu });
                  })}
                  {renderPicker('学历', edu.degree, degreeOptions, (index) => {
                    const newEdu = [...resume.education];
                    newEdu[idx].degree = degreeOptions[index];
                    setResume({ ...resume, education: newEdu });
                  })}
                </View>
              ))}

              {/* 添加教育经历按钮 */}
              <View className="mt-4">
                <Button 
                  variant="outline" 
                  className="w-full rounded-xl h-11"
                  style={{ 
                    borderColor: '#3B82F6',
                    background: '#EFF6FF'
                  }}
                  onClick={addEducation}
                >
                  <View className="flex flex-row items-center gap-2">
                    <Plus size={16} color="#3B82F6" />
                    <Text className="text-blue-600 text-sm">添加教育经历</Text>
                  </View>
                </Button>
              </View>
            </View>
          )}
        </View>

        {/* 求职意向 */}
        <View 
          className="mx-4 mt-3 rounded-2xl overflow-hidden"
          style={{ 
            background: '#FFFFFF',
            border: '1px solid #E5E7EB'
          }}
        >
          {renderSectionHeader(
            <Target size={18} color={activeSection === 'intention' ? '#FFFFFF' : '#3B82F6'} />,
            '求职意向',
            activeSection === 'intention',
            () => setActiveSection(activeSection === 'intention' ? '' : 'intention')
          )}
          {activeSection === 'intention' && (
            <View className="px-4 pb-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              <View className="mt-4">
                {renderInput('期望职位', resume.intention.position, '如：前端开发工程师', (v) =>
                  setResume({ ...resume, intention: { ...resume.intention, position: v } })
                )}
                {renderInput('期望城市', resume.intention.city, '如：北京、上海', (v) =>
                  setResume({ ...resume, intention: { ...resume.intention, city: v } })
                )}
                {renderInput('期望薪资', resume.intention.salary, '如：15-25K', (v) =>
                  setResume({ ...resume, intention: { ...resume.intention, salary: v } })
                )}
                {renderPicker('求职类型', resume.intention.type, jobTypeOptions, (index) => {
                  setResume({ ...resume, intention: { ...resume.intention, type: jobTypeOptions[index] } });
                })}
              </View>
            </View>
          )}
        </View>

        {/* 实习/项目经历 */}
        <View 
          className="mx-4 mt-3 rounded-2xl overflow-hidden"
          style={{ 
            background: '#FFFFFF',
            border: '1px solid #E5E7EB'
          }}
        >
          {renderSectionHeader(
            <Briefcase size={18} color={activeSection === 'experience' ? '#FFFFFF' : '#3B82F6'} />,
            '实习/项目经历',
            activeSection === 'experience',
            () => setActiveSection(activeSection === 'experience' ? '' : 'experience')
          )}
          {activeSection === 'experience' && (
            <View className="px-4 pb-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              {resume.experiences.length === 0 ? (
                <View className="mt-4 py-8 flex flex-col items-center">
                  <View 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: '#DBEAFE' }}
                  >
                    <Briefcase size={32} color="#3B82F6" />
                  </View>
                  <Text className="text-sm text-gray-600">暂无经历，点击下方按钮添加</Text>
                  <Text className="text-xs text-gray-400 mt-1">丰富经历可提升简历竞争力</Text>
                </View>
              ) : (
                resume.experiences.map((exp, idx) => (
                  <View key={idx} className="mt-4">
                    <View 
                      className="px-3 py-1 rounded-lg mb-3 self-start"
                      style={{ background: '#EFF6FF' }}
                    >
                      <Text className="text-xs text-blue-600">经历 {idx + 1}</Text>
                    </View>
                    {renderInput('公司/项目', exp.company, '请输入公司或项目名称', (v) => {
                      const newExp = [...resume.experiences];
                      newExp[idx].company = v;
                      setResume({ ...resume, experiences: newExp });
                    })}
                    {renderInput('职位/角色', exp.position, '请输入职位或角色', (v) => {
                      const newExp = [...resume.experiences];
                      newExp[idx].position = v;
                      setResume({ ...resume, experiences: newExp });
                    })}
                    <View className="mb-4">
                      <View className="flex flex-row items-center gap-1 mb-2">
                        <View 
                          className="w-1 h-4 rounded-full"
                          style={{ background: '#3B82F6' }}
                        />
                        <Text className="text-sm text-gray-700">工作内容</Text>
                      </View>
                      <View 
                        className="rounded-xl px-3 py-2"
                        style={{ 
                          background: '#F9FAFB',
                          border: '1px solid #E5E7EB'
                        }}
                      >
                        <Textarea
                          className="w-full bg-transparent text-sm text-gray-900"
                          placeholder="请描述工作内容、项目成果等"
                          placeholderStyle="color: #9CA3AF"
                          value={exp.description}
                          onInput={(e) => {
                            const newExp = [...resume.experiences];
                            newExp[idx].description = e.detail.value;
                            setResume({ ...resume, experiences: newExp });
                          }}
                          style={{ minHeight: '80px' }}
                        />
                      </View>
                    </View>
                  </View>
                ))
              )}

              <View className="mt-4">
                <Button 
                  variant="outline" 
                  className="w-full rounded-xl h-11"
                  style={{ 
                    borderColor: '#3B82F6',
                    background: '#EFF6FF'
                  }}
                  onClick={addExperience}
                >
                  <View className="flex flex-row items-center gap-2">
                    <Plus size={16} color="#3B82F6" />
                    <Text className="text-blue-600 text-sm">添加经历</Text>
                  </View>
                </Button>
              </View>
            </View>
          )}
        </View>

        {/* 自我介绍 */}
        <View 
          className="mx-4 mt-3 mb-4 rounded-2xl overflow-hidden"
          style={{ 
            background: '#FFFFFF',
            border: '1px solid #E5E7EB'
          }}
        >
          {renderSectionHeader(
            <Award size={18} color={activeSection === 'intro' ? '#FFFFFF' : '#3B82F6'} />,
            '自我介绍',
            activeSection === 'intro',
            () => setActiveSection(activeSection === 'intro' ? '' : 'intro')
          )}
          {activeSection === 'intro' && (
            <View className="px-4 pb-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              <View className="mt-4">
                <View className="flex flex-row items-center gap-1 mb-2">
                  <View 
                    className="w-1 h-4 rounded-full"
                    style={{ background: '#3B82F6' }}
                  />
                  <Text className="text-sm text-gray-700">个人简介</Text>
                </View>
                <View 
                  className="rounded-xl px-3 py-2"
                  style={{ 
                    background: '#F9FAFB',
                    border: '1px solid #E5E7EB'
                  }}
                >
                  <Textarea
                    className="w-full bg-transparent text-sm text-gray-900"
                    placeholder="请简要介绍自己的优势、特长、职业规划等（200字以内）"
                    placeholderStyle="color: #9CA3AF"
                    value={resume.selfIntroduction}
                    onInput={(e) =>
                      setResume({ ...resume, selfIntroduction: e.detail.value })
                    }
                    maxlength={200}
                    style={{ minHeight: '100px' }}
                  />
                </View>
                <View className="flex flex-row justify-between items-center mt-2">
                  <Text className="text-xs text-gray-400">
                    <Text className="text-blue-500">提示：</Text>突出个人优势和职业规划
                  </Text>
                  <Text 
                    className="text-xs"
                    style={{ color: resume.selfIntroduction.length >= 180 ? '#F59E0B' : '#9CA3AF' }}
                  >
                    {resume.selfIntroduction.length}/200
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'row',
          gap: '12px',
          padding: '12px 16px',
          background: '#FFFFFF',
          borderTop: '1px solid #E5E7EB',
          zIndex: 100
        }}
      >
        <Button 
          variant="outline" 
          className="flex-1 rounded-xl h-11"
          style={{ 
            borderColor: '#3B82F6',
            background: '#EFF6FF'
          }}
          onClick={handlePreview}
        >
          <View className="flex flex-row items-center gap-2">
            <Eye size={18} color="#3B82F6" />
            <Text className="text-blue-600">预览</Text>
          </View>
        </Button>
        <Button 
          className="flex-1 rounded-xl h-11"
          style={{ background: '#3B82F6' }}
          onClick={handleSave} 
          disabled={saving}
        >
          <View className="flex flex-row items-center gap-2">
            <Save size={18} color="#FFFFFF" />
            <Text className="text-white font-medium">{saving ? '保存中...' : '保存简历'}</Text>
          </View>
        </Button>
      </View>
    </View>
  );
};

export default ResumeEditPage;
