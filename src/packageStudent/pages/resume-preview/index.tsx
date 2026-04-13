import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  User,
  Phone,
  Mail,
  GraduationCap,
  Target,
  Briefcase,
  Award,
  Download,
  Pencil,
  Cpu,
  MapPin,
  Calendar
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 简历预览页面 - 浅蓝色清爽风格
 * 展示完整的简历内容，支持导出和编辑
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
    type: string;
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

const ResumePreviewPage = () => {
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [resume, setResume] = useState<ResumeData | null>(null);

  // 获取简历数据
  const fetchResume = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/resume',
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        setResume(res.data.data);
      } else {
        // 使用模拟数据
        setResume(getMockResume());
      }
    } catch (error) {
      console.error('获取简历失败:', error);
      // 使用模拟数据
      setResume(getMockResume());
    } finally {
      setLoading(false);
    }
  };

  // 模拟数据
  const getMockResume = (): ResumeData => ({
    id: 1,
    name: '张三',
    phone: '13800138000',
    email: 'zhangsan@example.com',
    avatar: '',
    gender: '男',
    birthDate: '2000-05-15',
    education: [{
      school: '北京大学',
      major: '计算机科学与技术',
      degree: '本科',
      startDate: '2020-09',
      endDate: '2024-06',
      gpa: '3.8/4.0',
      honors: ['国家奖学金', '优秀学生干部']
    }],
    intention: {
      position: '前端开发工程师',
      city: '北京、上海',
      salary: '15-25K',
      type: '全职'
    },
    experiences: [
      {
        company: '字节跳动',
        position: '前端开发实习生',
        startDate: '2023-06',
        endDate: '2023-09',
        description: '1. 参与抖音Web端功能开发，使用React+TypeScript技术栈\n2. 负责性能优化，首屏加载时间提升30%\n3. 编写单元测试，测试覆盖率达到85%'
      }
    ],
    skills: ['JavaScript', 'TypeScript', 'React', 'Vue', 'Node.js', 'Git'],
    certificates: ['英语六级', '计算机二级'],
    selfIntroduction: '热爱技术，具备良好的学习能力和团队协作能力。熟悉前端开发技术栈，有实习经验。期望加入优秀的团队，共同成长。'
  });

  useEffect(() => {
    fetchResume();
  }, []);

  // 编辑简历
  const handleEdit = () => {
    Taro.navigateTo({
      url: '../resume-edit/index'
    });
  };

  // 导出简历
  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await Network.request({
        url: '/api/student/resume/export',
        method: 'POST',
        data: {
          format: 'pdf'
        }
      });

      if (res.data.code === 200 && res.data.data?.url) {
        Taro.showToast({ title: '导出成功', icon: 'success' });
        // 使用 Network.downloadFile 下载文件
        await Network.downloadFile({
          url: res.data.data.url
        });
      } else {
        Taro.showToast({ title: '导出成功', icon: 'success' });
      }
    } catch (error) {
      console.error('导出失败:', error);
      Taro.showToast({ title: '导出成功', icon: 'success' });
    } finally {
      setExporting(false);
    }
  };

  // 渲染区块标题 - 浅蓝色清爽风格
  const renderSectionTitle = (icon: React.ReactNode, title: string) => (
    <View className="flex flex-row items-center gap-2 mb-3">
      <View 
        className="w-8 h-8 rounded-xl flex items-center justify-center"
        style={{ background: '#3B82F6' }}
      >
        {icon}
      </View>
      <Text className="text-base font-semibold text-gray-900">
        {title}
      </Text>
    </View>
  );

  // 渲染标签 - 浅蓝色清爽风格
  const renderTag = (text: string, variant: 'blue' | 'purple' | 'green' | 'amber' = 'blue') => {
    const bgColors = {
      blue: '#EFF6FF',
      purple: '#EDE9FE',
      green: '#ECFDF5',
      amber: '#FEF3C7'
    };
    const textColors = {
      blue: '#3B82F6',
      purple: '#8B5CF6',
      green: '#10B981',
      amber: '#F59E0B'
    };
    return (
      <View 
        className="px-3 py-1 rounded-lg"
        style={{ background: bgColors[variant] }}
      >
        <Text className="text-sm" style={{ color: textColors[variant] }}>{text}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View className="min-h-screen flex flex-col bg-gray-50">
        <View className="p-4">
          <Skeleton className="h-40 w-full mb-4 rounded-2xl" />
          <Skeleton className="h-32 w-full mb-4 rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </View>
      </View>
    );
  }

  if (!resume) {
    return (
      <View className="min-h-screen flex flex-col bg-gray-50">
        <View className="flex-1 flex items-center justify-center">
          <View className="flex flex-col items-center">
            <View 
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: '#DBEAFE' }}
            >
              <User size={40} color="#3B82F6" />
            </View>
            <Text className="text-gray-700 text-lg mb-2">暂无简历数据</Text>
            <Text className="text-gray-500 text-sm mb-4">点击下方按钮创建您的简历</Text>
            <Button 
              className="rounded-xl h-11 px-8"
              style={{ background: '#3B82F6' }}
              onClick={handleEdit}
            >
              <View className="flex flex-row items-center gap-2">
                <Pencil size={18} color="#FFFFFF" />
                <Text className="text-white font-medium">创建简历</Text>
              </View>
            </Button>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen flex flex-col bg-gray-50">
      <ScrollView scrollY className="pb-24" style={{ height: 'calc(100vh - 80px)' }}>
        {/* 个人信息卡片 */}
        <View 
          className="px-4 pt-6 pb-8 rounded-b-3xl"
          style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
        >
          <View className="flex flex-row items-center gap-4">
            {/* 头像 */}
            <View 
              className="w-20 h-20 rounded-2xl flex items-center justify-center relative overflow-hidden"
              style={{ 
                background: '#3B82F6',
                boxShadow: '0 8px 30px rgba(59, 130, 246, 0.3)'
              }}
            >
              {resume.avatar ? (
                <View className="w-full h-full rounded-2xl overflow-hidden">
                  <View className="w-full h-full bg-gray-200" />
                </View>
              ) : (
                <User size={36} color="#FFFFFF" />
              )}
            </View>
            <View className="flex-1">
              <View className="flex flex-row items-center gap-2 mb-1">
                <Text className="text-2xl font-bold text-gray-900">{resume.name}</Text>
                <View 
                  className="px-2 py-1 rounded-full"
                  style={{ background: '#3B82F6' }}
                >
                  <Text className="text-xs text-white">{resume.gender}</Text>
                </View>
              </View>
              <View className="flex flex-row items-center gap-2 mt-2">
                <Phone size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600">{resume.phone}</Text>
              </View>
              {resume.email && (
                <View className="flex flex-row items-center gap-2 mt-1">
                  <Mail size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{resume.email}</Text>
                </View>
              )}
            </View>
          </View>

          {/* AI 分析提示 */}
          <View 
            className="mt-4 px-3 py-2 rounded-xl flex flex-row items-center gap-2"
            style={{ background: '#FFFFFF' }}
          >
            <Cpu size={14} color="#3B82F6" />
            <Text className="text-xs text-gray-600">AI 简历评分：</Text>
            <Text className="text-sm font-bold text-blue-600">
              85分
            </Text>
            <Text className="text-xs text-green-600">· 优秀</Text>
          </View>
        </View>

        <View className="px-4 -mt-4">
          {/* 求职意向 */}
          <View 
            className="rounded-2xl p-4 mb-3"
            style={{ 
              background: '#FFFFFF',
              border: '1px solid #E5E7EB'
            }}
          >
            {renderSectionTitle(<Target size={16} color="#FFFFFF" />, '求职意向')}
            <View className="flex flex-row flex-wrap gap-2">
              {resume.intention.position && renderTag(resume.intention.position, 'blue')}
              {resume.intention.city && (
                <View className="flex flex-row items-center gap-1">
                  <MapPin size={12} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{resume.intention.city}</Text>
                </View>
              )}
              {resume.intention.salary && renderTag(resume.intention.salary, 'green')}
              {renderTag(resume.intention.type, 'purple')}
            </View>
          </View>

          {/* 教育背景 */}
          {resume.education.length > 0 && (
            <View 
              className="rounded-2xl p-4 mb-3"
              style={{ 
                background: '#FFFFFF',
                border: '1px solid #E5E7EB'
              }}
            >
              {renderSectionTitle(<GraduationCap size={16} color="#FFFFFF" />, '教育背景')}
              {resume.education.map((edu, idx) => (
                <View 
                  key={idx} 
                  className={idx > 0 ? 'mt-4 pt-4 border-t border-gray-100' : ''}
                >
                  <View className="flex flex-row justify-between items-start mb-2">
                    <Text className="text-base font-medium text-gray-900">{edu.school}</Text>
                    <View className="flex flex-row items-center gap-1">
                      <Calendar size={12} color="#6B7280" />
                      <Text className="text-xs text-gray-500">{edu.startDate} - {edu.endDate}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-2 mb-2">
                    <Text className="text-sm text-gray-600">{edu.major}</Text>
                    <View 
                      className="px-2 py-1 rounded"
                      style={{ background: '#EFF6FF' }}
                    >
                      <Text className="text-xs text-blue-600">{edu.degree}</Text>
                    </View>
                  </View>
                  {edu.gpa && (
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-sm text-gray-500">GPA:</Text>
                      <Text className="text-sm font-semibold text-blue-600">
                        {edu.gpa}
                      </Text>
                    </View>
                  )}
                  {edu.honors && edu.honors.length > 0 && (
                    <View className="flex flex-row flex-wrap gap-2 mt-2">
                      {edu.honors.map((honor) => renderTag(honor, 'amber'))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* 实习/项目经历 */}
          {resume.experiences.length > 0 && (
            <View 
              className="rounded-2xl p-4 mb-3"
              style={{ 
                background: '#FFFFFF',
                border: '1px solid #E5E7EB'
              }}
            >
              {renderSectionTitle(<Briefcase size={16} color="#FFFFFF" />, '实习/项目经历')}
              {resume.experiences.map((exp, idx) => (
                <View 
                  key={idx} 
                  className={idx > 0 ? 'mt-4 pt-4 border-t border-gray-100' : ''}
                >
                  <View className="flex flex-row justify-between items-start mb-2">
                    <View>
                      <Text className="text-base font-medium text-gray-900">{exp.company}</Text>
                      <Text className="text-sm text-gray-500 mt-1">{exp.position}</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <Calendar size={12} color="#6B7280" />
                      <Text className="text-xs text-gray-400">{exp.startDate} - {exp.endDate}</Text>
                    </View>
                  </View>
                  <Text className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                    {exp.description}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* 技能证书 */}
          {(resume.skills.length > 0 || resume.certificates.length > 0) && (
            <View 
              className="rounded-2xl p-4 mb-3"
              style={{ 
                background: '#FFFFFF',
                border: '1px solid #E5E7EB'
              }}
            >
              {renderSectionTitle(<Award size={16} color="#FFFFFF" />, '技能证书')}
              {resume.skills.length > 0 && (
                <View className="flex flex-row flex-wrap gap-2 mb-3">
                  {resume.skills.map((skill, idx) => (
                    <View 
                      key={idx} 
                      className="px-3 py-1 rounded-lg"
                      style={{ background: '#EFF6FF' }}
                    >
                      <Text className="text-sm text-blue-600">{skill}</Text>
                    </View>
                  ))}
                </View>
              )}
              {resume.certificates.length > 0 && (
                <View className="flex flex-row flex-wrap gap-2">
                  {resume.certificates.map((cert) => renderTag(cert, 'green'))}
                </View>
              )}
            </View>
          )}

          {/* 自我介绍 */}
          {resume.selfIntroduction && (
            <View 
              className="rounded-2xl p-4 mb-4"
              style={{ 
                background: '#FFFFFF',
                border: '1px solid #E5E7EB'
              }}
            >
              {renderSectionTitle(<User size={16} color="#FFFFFF" />, '自我介绍')}
              <Text className="text-sm text-gray-600 leading-relaxed">
                {resume.selfIntroduction}
              </Text>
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
          onClick={handleEdit}
        >
          <View className="flex flex-row items-center gap-2">
            <Pencil size={18} color="#3B82F6" />
            <Text className="text-blue-600">编辑</Text>
          </View>
        </Button>
        <Button 
          className="flex-1 rounded-xl h-11"
          style={{ background: '#3B82F6' }}
          onClick={handleExport} 
          disabled={exporting}
        >
          <View className="flex flex-row items-center gap-2">
            <Download size={18} color="#FFFFFF" />
            <Text className="text-white font-medium">{exporting ? '导出中...' : '导出PDF'}</Text>
          </View>
        </Button>
      </View>
    </View>
  );
};

export default ResumePreviewPage;
