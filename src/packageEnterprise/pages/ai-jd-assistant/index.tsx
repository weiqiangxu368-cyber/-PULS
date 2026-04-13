import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Sparkles,
  Briefcase,
  RefreshCw,
  Copy,
  Check,
  FileText,
  WandSparkles
} from 'lucide-react-taro';

/**
 * 企业端AI JD助手页面
 */

// JD模板
interface JDTemplate {
  id: number;
  name: string;
  category: string;
  description: string;
}

// 生成的JD
interface GeneratedJD {
  title: string;
  description: string;
  requirements: string;
  benefits: string[];
}

// JD模板列表
const jdTemplates: JDTemplate[] = [
  { id: 1, name: '前端开发工程师', category: '技术', description: 'React/Vue前端开发岗位' },
  { id: 2, name: '后端开发工程师', category: '技术', description: 'Java/Go/Node后端开发' },
  { id: 3, name: '产品经理', category: '产品', description: '互联网产品经理岗位' },
  { id: 4, name: 'UI设计师', category: '设计', description: 'UI/视觉设计师岗位' },
  { id: 5, name: '运营专员', category: '运营', description: '用户运营/内容运营岗位' },
  { id: 6, name: '数据分析师', category: '数据', description: '数据分析岗位' }
];

const AIJDAssistantPage = memo(() => {
  const [jobTitle, setJobTitle] = useState('');
  const [keyPoints, setKeyPoints] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedJD, setGeneratedJD] = useState<GeneratedJD | null>(null);
  const [copied, setCopied] = useState(false);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 选择模板
  const handleSelectTemplate = useCallback((template: JDTemplate) => {
    setJobTitle(template.name);
  }, []);

  // AI生成JD
  const handleGenerate = useCallback(() => {
    if (!jobTitle.trim()) {
      Taro.showToast({ title: '请输入职位名称', icon: 'none' });
      return;
    }

    setGenerating(true);
    
    // 模拟AI生成
    setTimeout(() => {
      setGeneratedJD({
        title: jobTitle,
        description: `我们正在寻找一位优秀的${jobTitle}加入我们的团队。你将负责核心业务模块的开发和维护工作，参与技术方案设计，持续优化系统性能和用户体验。`,
        requirements: `1. 计算机或相关专业本科及以上学历
2. 3年以上相关工作经验
3. 精通主流开发框架和工具
4. 熟悉数据库设计和优化
5. 具备良好的代码习惯和团队协作能力
6. 有大型项目经验者优先`,
        benefits: ['五险一金', '年终奖金', '带薪年假', '弹性工作', '定期体检', '培训机会']
      });
      setGenerating(false);
    }, 2000);
  }, [jobTitle]);

  // 重新生成
  const handleRegenerate = useCallback(() => {
    setGeneratedJD(null);
    handleGenerate();
  }, [handleGenerate]);

  // 复制JD
  const handleCopy = useCallback(() => {
    if (!generatedJD) return;
    
    const jdText = `【${generatedJD.title}】

岗位职责：
${generatedJD.description}

任职要求：
${generatedJD.requirements}

福利待遇：
${generatedJD.benefits.join('｜')}`;
    
    Taro.setClipboardData({
      data: jdText,
      success: () => {
        setCopied(true);
        Taro.showToast({ title: '复制成功', icon: 'success' });
        setTimeout(() => setCopied(false), 2000);
      }
    });
  }, [generatedJD]);

  // 使用JD发布职位
  const handleUseJD = useCallback(() => {
    Taro.navigateTo({ url: '/packageEnterprise/pages/job-create/index' });
  }, []);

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
            <Sparkles size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">AI JD助手</Text>
            <Text className="text-gray-600 text-xs mt-1">智能生成 · 专业规范 · 一键发布</Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* AI助手介绍 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-3 mb-3">
                <View className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <Sparkles size={24} color="#FFFFFF" />
                </View>
                <View>
                  <Text className="text-base font-semibold text-gray-900">智能职位描述助手</Text>
                  <Text className="text-xs text-gray-500">AI帮你快速生成专业的职位描述</Text>
                </View>
              </View>
              <Text className="text-sm text-gray-600 leading-6">
                只需输入职位名称和关键要求，AI将为你生成包含岗位职责、任职要求、福利待遇等完整内容的职位描述。
              </Text>
            </CardContent>
          </Card>

          {/* 快速模板 */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-900 mb-2">快速模板</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {jdTemplates.map(template => (
                <Badge
                  key={template.id}
                  className={`rounded-full ${
                    jobTitle === template.name 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'bg-gray-50 text-gray-600'
                  }`}
                  onClick={() => handleSelectTemplate(template)}
                >
                  {template.name}
                </Badge>
              ))}
            </View>
          </View>

          {/* 输入区域 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Briefcase size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">职位信息</Text>
              </View>

              {/* 职位名称 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">职位名称 <Text className="text-red-500">*</Text></Text>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder="例如：前端开发工程师"
                    value={jobTitle}
                    onInput={(e) => setJobTitle(e.detail.value)}
                  />
                </View>
              </View>

              {/* 关键要求 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">关键要求（选填）</Text>
                <View className="bg-gray-50 rounded-xl p-3">
                  <Textarea
                    className="bg-transparent border-0 p-0 h-24"
                    placeholder="输入关键技能、经验要求等，帮助AI生成更精准的JD&#10;例如：&#10;- 3年以上React开发经验&#10;- 熟悉小程序开发&#10;- 有电商项目经验优先"
                    value={keyPoints}
                    onInput={(e) => setKeyPoints(e.detail.value)}
                    maxlength={500}
                  />
                </View>
              </View>

              {/* 生成按钮 */}
              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={generating || !jobTitle.trim()}
              >
                {generating ? (
                  <>
                    <RefreshCw size={16} color="#FFFFFF" className="mr-2 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <WandSparkles size={16} color="#FFFFFF" className="mr-2" />
                    AI生成JD
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* 生成的JD */}
          {generatedJD && (
            <View className="flex flex-col gap-4">
              {/* JD预览 */}
              <Card className="shadow-sm rounded-2xl">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between mb-4">
                    <View className="flex flex-row items-center gap-2">
                      <FileText size={18} color="#2563EB" />
                      <Text className="text-base font-semibold text-gray-900">生成结果</Text>
                    </View>
                    <View className="flex flex-row gap-2">
                      <Button size="sm" variant="outline" onClick={handleCopy}>
                        {copied ? (
                          <>
                            <Check size={14} color="#6B7280" className="mr-1" />
                            已复制
                          </>
                        ) : (
                          <>
                            <Copy size={14} color="#6B7280" className="mr-1" />
                            复制
                          </>
                        )}
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleRegenerate}>
                        <RefreshCw size={14} color="#6B7280" className="mr-1" />
                        重新生成
                      </Button>
                    </View>
                  </View>

                  {/* 职位名称 */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">职位名称</Text>
                    <Text className="text-base font-semibold text-gray-900">{generatedJD.title}</Text>
                  </View>

                  {/* 岗位职责 */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">岗位职责</Text>
                    <Text className="text-sm text-gray-600 leading-6 whitespace-pre-line">
                      {generatedJD.description}
                    </Text>
                  </View>

                  {/* 任职要求 */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">任职要求</Text>
                    <Text className="text-sm text-gray-600 leading-6 whitespace-pre-line">
                      {generatedJD.requirements}
                    </Text>
                  </View>

                  {/* 福利待遇 */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">福利待遇</Text>
                    <View className="flex flex-row flex-wrap gap-2">
                      {generatedJD.benefits.map(benefit => (
                        <Badge key={benefit} className="bg-blue-50 text-blue-600 rounded-full">
                          {benefit}
                        </Badge>
                      ))}
                    </View>
                  </View>
                </CardContent>
              </Card>

              {/* 使用按钮 */}
              <Button className="w-full" onClick={handleUseJD}>
                使用此JD发布职位
              </Button>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

AIJDAssistantPage.displayName = 'AIJDAssistantPage';

export default AIJDAssistantPage;
