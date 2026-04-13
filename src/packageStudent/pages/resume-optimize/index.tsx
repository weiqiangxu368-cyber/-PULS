/**
 * 简历优化页面 - 基于 LangGraph 工作流引擎
 * 
 * 工作流程：
 * 1. 解析用户简历并转为 JSON Resume 格式
 * 2. 提供多套精美模板供选择
 * 3. 根据选择渲染生成 PDF 简历
 * 4. 支持在线预览和下载
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import Taro from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { 
  Sparkles, 
  Clock, 
  Check, 
  FileText,
  Briefcase,
  Code,
  RefreshCw,
  FileDown,
  BookOpen,
  Award,
  User,
  Columns2,
  Brain,
  Upload
} from 'lucide-react-taro'
import { Network } from '@/network'

// 新的简历模板定义
interface ResumeTemplate {
  id: string
  name: string
  description: string
  style: 'single-column' | 'two-column' | 'compact' | 'creative'
  color: string
  preview: string
}

// 新模板列表
const NEW_TEMPLATES: ResumeTemplate[] = [
  {
    id: 'even',
    name: 'Even 简约',
    description: '极简现代风格，适合互联网和科技行业',
    style: 'single-column',
    color: '#2c3e50',
    preview: '简洁、专业、易读',
  },
  {
    id: 'macchiato',
    name: 'Macchiato 双栏',
    description: '双栏布局，信息丰富',
    style: 'two-column',
    color: '#8e44ad',
    preview: '现代感、视觉冲击',
  },
  {
    id: 'spacious',
    name: 'Spacious 商务',
    description: '宽松商务风格，适合传统行业',
    style: 'single-column',
    color: '#34495e',
    preview: '大气、稳重、专业',
  },
  {
    id: 'paper',
    name: 'Paper 学术',
    description: '学术论文风格，适合研究生',
    style: 'single-column',
    color: '#1a1a1a',
    preview: '学术、严谨',
  },
  {
    id: 'stackoverflow',
    name: 'StackOverflow 技术',
    description: '技术栈突出展示，适合程序员',
    style: 'single-column',
    color: '#f48024',
    preview: '技术导向、清晰明了',
  },
  {
    id: 'elegant',
    name: 'Elegant 优雅',
    description: '优雅商务风格，适合管理岗',
    style: 'compact',
    color: '#2c3e50',
    preview: '优雅、精致',
  },
]

// 解析后的简历数据
interface ParsedResume {
  basicInfo: {
    name: string
    phone?: string
    email?: string
    location?: string
    age?: number
    summary?: string
  }
  education: Array<{
    school: string
    degree: string
    major: string
    startDate: string
    endDate: string
  }>
  workExperience: Array<{
    company: string
    position: string
    startDate: string
    endDate: string
    achievements: string[]
  }>
  projectExperience: Array<{
    name: string
    role: string
    startDate: string
    endDate: string
    description: string
  }>
  skills: Array<{
    category: string
    items: string[]
  }>
}

// 工作流步骤
type WorkflowStep = 'input' | 'parsing' | 'template_selection' | 'generating' | 'completed'

export default function ResumeOptimizePage() {
  // 输入相关状态
  const [originalContent, setOriginalContent] = useState('')
  const [uploadedFileName, setUploadedFileName] = useState<string>('')
  
  // 工作流状态
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('input')
  const [loading, setLoading] = useState(false)
  
  // 解析结果
  const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  
  // 生成结果
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  
  // 计时器
  const [elapsedTime, setElapsedTime] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  
  const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP

  // 清理计时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // 开始计时
  const startTimer = () => {
    setElapsedTime(0)
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1)
    }, 1000)
  }

  // 停止计时
  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // 格式化时间
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // 获取模板图标
  const getTemplateIcon = (templateId: string, color: string) => {
    switch (templateId) {
      case 'even': return <FileText size={24} color={color} />
      case 'macchiato': return <Columns2 size={24} color={color} />
      case 'spacious': return <Briefcase size={24} color={color} />
      case 'paper': return <BookOpen size={24} color={color} />
      case 'stackoverflow': return <Code size={24} color={color} />
      case 'elegant': return <Award size={24} color={color} />
      default: return <FileText size={24} color={color} />
    }
  }

  /**
   * 步骤1：解析简历并获取模板列表
   */
  const parseResume = useCallback(async (content: string) => {
    if (!content.trim()) {
      Taro.showToast({ title: '请输入简历内容', icon: 'none' })
      return
    }

    setLoading(true)
    setCurrentStep('parsing')
    startTimer()
    

    try {
      const res = await Network.request({
        url: '/api/student/ai-assist/resume-parse-templates',
        method: 'POST',
        data: { content },
        timeout: 180000 // AI解析需要较长时间，设置3分钟超时
      })

      stopTimer()

      if (res.data.code === 200 && res.data.data) {
        setParsedResume(res.data.data.parsedResume)
        setSelectedTemplate(res.data.data.recommendedTemplate)
        setCurrentStep('template_selection')
        Taro.showToast({ title: '解析完成', icon: 'success' })
      } else {
        Taro.showToast({ title: res.data.message || '解析失败', icon: 'none' })
        setCurrentStep('input')
      }
    } catch (error: any) {
      stopTimer()
      console.error('[Workflow] 解析失败:', error)
      Taro.showToast({ title: '解析失败，请重试', icon: 'none' })
      setCurrentStep('input')
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * 步骤2：根据选择的模板生成 PDF
   */
  const generateResume = useCallback(async () => {
    if (!parsedResume || !selectedTemplate) {
      Taro.showToast({ title: '请选择模板', icon: 'none' })
      return
    }

    setLoading(true)
    setCurrentStep('generating')
    startTimer()
    

    try {
      const res = await Network.request({
        url: '/api/student/ai-assist/resume-workflow-generate',
        method: 'POST',
        data: {
          parsedResume,
          selectedTemplate,
          outputFormat: 'pdf'
        },
        timeout: 180000 // AI生成需要较长时间，设置3分钟超时
      })

      stopTimer()

      if (res.data.code === 200 && res.data.data) {
        setOutputUrl(res.data.data.outputUrl)
        setCurrentStep('completed')
        Taro.showToast({ title: '生成完成', icon: 'success' })
      } else {
        Taro.showToast({ title: res.data.message || '生成失败', icon: 'none' })
        setCurrentStep('template_selection')
      }
    } catch (error: any) {
      stopTimer()
      console.error('[Workflow] 生成失败:', error)
      Taro.showToast({ title: '生成失败，请重试', icon: 'none' })
      setCurrentStep('template_selection')
    } finally {
      setLoading(false)
    }
  }, [parsedResume, selectedTemplate])

  /**
   * 下载/预览 PDF
   */
  const handleExport = useCallback(async () => {
    if (!outputUrl) {
      Taro.showToast({ title: '没有可导出的文件', icon: 'none' })
      return
    }

    try {
      if (isWeapp) {
        // 小程序端：下载并打开文档
        const downloadRes = await Network.downloadFile({ url: outputUrl })
        await Taro.openDocument({
          filePath: downloadRes.tempFilePath,
          fileType: 'pdf',
          showMenu: true
        })
      } else {
        // H5端：新窗口打开 PDF
        window.open(outputUrl, '_blank')
      }
      
      Taro.showToast({ title: '导出成功', icon: 'success' })
    } catch (error) {
      console.error('[导出失败]', error)
      Taro.showToast({ title: '导出失败', icon: 'none' })
    }
  }, [outputUrl, isWeapp])

  /**
   * 重新开始
   */
  const handleReset = useCallback(() => {
    setOriginalContent('')
    setUploadedFileName('')
    setParsedResume(null)
    setSelectedTemplate('')
    setOutputUrl(null)
    setCurrentStep('input')
    setElapsedTime(0)
  }, [])

  // 渲染输入步骤
  const renderInputStep = () => {
    return (
      <View className="space-y-4">
        {/* 粘贴文本区域 */}
        <View className="rounded-2xl overflow-hidden bg-white" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            {/* 标题栏 */}
            <View 
              className="px-4 py-3 flex items-center gap-3"
              style={{ 
                background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                borderBottom: '1px solid #E5E7EB'
              }}
            >
              <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
                <Brain size={16} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="block text-sm font-medium text-gray-800">AI 智能解析</Text>
                <Text className="block text-xs text-gray-500">粘贴简历内容，AI 将自动识别并优化</Text>
              </View>
              
              {/* 上传图标 - 保持不变 */}
              <View
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(59,130,246,0.1)', border: '2px solid #3B82F6' }}
                onClick={() => {
                  
                  if (isWeapp) {
                    // 小程序端
                    Taro.chooseMessageFile({
                      count: 1,
                      type: 'file',
                      extension: ['pdf', 'docx', 'doc', 'txt'],
                      success: async (res) => {
                        if (!res.tempFiles?.length) return
                        const file = res.tempFiles[0]
                        setUploadedFileName(file.name)
                        setLoading(true)
                        setCurrentStep('parsing')
                        startTimer()
                        
                        try {
                          const uploadRes = await Network.uploadFile({
                            url: '/api/student/ai-assist/resume-parse-file-workflow',
                            filePath: file.path,
                            name: 'file',
                            timeout: 180000
                          })
                          
                          const result = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
                          stopTimer()
                          
                          if (result.code === 200 && result.data) {
                            setParsedResume(result.data.parsedResume)
                            setSelectedTemplate(result.data.recommendedTemplate)
                            setCurrentStep('template_selection')
                            Taro.showToast({ title: '解析成功', icon: 'success' })
                          } else {
                            Taro.showToast({ title: result.message || '解析失败', icon: 'none' })
                            setCurrentStep('input')
                          }
                        } catch (error) {
                          stopTimer()
                          Taro.showToast({ title: '上传失败', icon: 'none' })
                          setCurrentStep('input')
                        } finally {
                          setLoading(false)
                        }
                      },
                      fail: () => {
                        Taro.showToast({ title: '取消选择', icon: 'none' })
                      }
                    })
                  } else {
                    // H5端：创建临时input
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.accept = '.pdf,.docx,.doc,.txt'
                    input.onchange = async (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0]
                      if (!file) return
                      
                      setUploadedFileName(file.name)
                      setLoading(true)
                      setCurrentStep('parsing')
                      startTimer()
                      
                      try {
                        const formData = new FormData()
                        formData.append('file', file)
                        
                        const token = Taro.getStorageSync('token')
                        const res = await fetch('/api/student/ai-assist/resume-parse-file-workflow', {
                          method: 'POST',
                          headers: { 'Authorization': `Bearer ${token}` },
                          body: formData
                        })
                        
                        const data = await res.json()
                        stopTimer()
                        
                        if (data.code === 200 && data.data) {
                          setParsedResume(data.data.parsedResume)
                          setSelectedTemplate(data.data.recommendedTemplate)
                          setCurrentStep('template_selection')
                          Taro.showToast({ title: '解析成功', icon: 'success' })
                        } else {
                          Taro.showToast({ title: data.message || '解析失败', icon: 'none' })
                          setCurrentStep('input')
                        }
                      } catch (error) {
                        stopTimer()
                        console.error('[上传图标] 错误:', error)
                        Taro.showToast({ title: '上传失败', icon: 'none' })
                        setCurrentStep('input')
                      } finally {
                        setLoading(false)
                      }
                    }
                    input.click()
                  }
                }}
              >
                <Upload size={20} color="#3B82F6" />
              </View>
            </View>
            
            {/* 文本输入区域 */}
            <View className="p-4">
              {/* 显示已上传文件名 */}
              {uploadedFileName && (
                <View className="mb-3 px-3 py-2 rounded-lg flex items-center gap-2 bg-blue-50">
                  <FileText size={16} color="#3B82F6" />
                  <Text className="text-sm text-blue-600">{uploadedFileName}</Text>
                </View>
              )}
              
              <View 
                className="rounded-xl overflow-hidden"
                style={{ 
                  background: '#F9FAFB',
                  border: '1px solid #E5E7EB'
                }}
              >
                <Textarea
                  style={{ 
                    width: '100%', 
                    minHeight: '200px', 
                    backgroundColor: 'transparent', 
                    color: '#374151', 
                    lineHeight: '24px',
                    fontSize: '14px',
                    padding: '16px'
                  }}
                  value={originalContent}
                  onInput={(e) => setOriginalContent(e.detail.value)}
                  placeholder="请粘贴简历内容..."
                />
              </View>
            </View>
          </View>

      <View
        className="rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', boxShadow: '0 4px 12px rgba(59,130,246,0.3)' }}
      >
        <Button
          className="w-full py-4 border-0"
          disabled={loading || !originalContent.trim()}
          onClick={() => parseResume(originalContent)}
          style={{ background: 'transparent' }}
        >
          <View className="flex items-center justify-center gap-2">
            {loading ? (
              <>
                <RefreshCw size={16} color="#FFFFFF" className="animate-spin" />
                <Text className="text-white">解析中...</Text>
              </>
            ) : (
              <>
                <Brain size={16} color="#FFFFFF" />
                <Text className="text-white">开始解析简历</Text>
              </>
            )}
          </View>
        </Button>
      </View>
    </View>
  )
  }

  // 渲染加载状态
  const renderLoadingStep = () => (
    <View className="text-center py-12 bg-white rounded-2xl" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <View className="animate-spin mx-auto mb-4">
        <RefreshCw size={48} color="#3B82F6" />
      </View>
      <Text className="block text-lg font-medium text-gray-800">正在解析简历...</Text>
      <Text className="block text-sm text-gray-500 mt-2">AI 正在分析您的简历内容</Text>
      <View className="flex items-center justify-center gap-2 mt-4">
        <Clock size={16} color="#9CA3AF" />
        <Text className="text-sm text-gray-500">{formatTime(elapsedTime)}</Text>
      </View>
    </View>
  )

  // 渲染模板选择步骤
  const renderTemplateSelectionStep = () => (
    <View className="space-y-4">
      {/* 解析结果预览 */}
      {parsedResume && (
        <View className="rounded-2xl p-4 bg-white" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <View className="flex items-center gap-3 mb-3">
            <User size={20} color="#3B82F6" />
            <Text className="font-medium text-gray-800">简历解析完成</Text>
            <Badge 
              variant="secondary" 
              className="text-xs bg-blue-50"
            >
              <Text className="text-blue-600 text-xs">{parsedResume.basicInfo?.name || '未知'}</Text>
            </Badge>
          </View>
          <View className="text-sm text-gray-500 space-y-1">
            {parsedResume.workExperience?.length > 0 && (
              <Text>工作经历: {parsedResume.workExperience.length} 段</Text>
            )}
            {parsedResume.education?.length > 0 && (
              <Text>教育背景: {parsedResume.education.length} 段</Text>
            )}
            {parsedResume.skills?.length > 0 && (
              <Text>技能特长: {parsedResume.skills.length} 项</Text>
            )}
          </View>
        </View>
      )}

      {/* 模板选择 */}
      <View>
        <Text className="block text-base font-medium mb-3 text-gray-800">选择简历模板</Text>
        <View className="grid grid-cols-2 gap-3">
          {NEW_TEMPLATES.map((template) => (
            <View
              key={template.id}
              className="cursor-pointer transition-all rounded-2xl overflow-hidden"
              style={selectedTemplate === template.id 
                ? { border: '2px solid #3B82F6', background: '#EFF6FF', boxShadow: '0 2px 8px rgba(59,130,246,0.2)' }
                : { border: '2px solid #E5E7EB', background: '#FFFFFF', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }
              }
              onClick={() => setSelectedTemplate(template.id)}
            >
              <View className="p-3">
                <View className="flex items-start gap-3">
                  <View 
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${template.color}15` }}
                  >
                    {getTemplateIcon(template.id, template.color)}
                  </View>
                  <View className="flex-1 min-w-0">
                    <Text className="block text-sm font-medium truncate text-gray-800">{template.name}</Text>
                    <Text className="block text-xs text-gray-500 line-clamp-2 mt-1">
                      {template.preview}
                    </Text>
                  </View>
                  {selectedTemplate === template.id && (
                    <View 
                      className="w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: template.color }}
                    >
                      <Check size={12} color="#FFFFFF" />
                    </View>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 操作按钮 */}
      <View className="flex gap-3">
        <View 
          className="flex-1 rounded-xl py-3 bg-gray-100"
          onClick={handleReset}
        >
          <Text className="text-sm text-center text-gray-600">重新上传</Text>
        </View>
        <View
          className="flex-1 rounded-xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', boxShadow: '0 4px 12px rgba(59,130,246,0.3)' }}
          onClick={generateResume}
        >
          <View className="py-3 flex items-center justify-center gap-2">
            {loading ? (
              <>
                <RefreshCw size={16} color="#FFFFFF" className="animate-spin" />
                <Text className="text-white text-sm">生成中...</Text>
              </>
            ) : (
              <>
                <Sparkles size={16} color="#FFFFFF" />
                <Text className="text-white text-sm">生成 PDF 简历</Text>
              </>
            )}
          </View>
        </View>
      </View>
    </View>
  )

  // 渲染生成中状态
  const renderGeneratingStep = () => (
    <View className="text-center py-12 bg-white rounded-2xl" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <View className="animate-spin mx-auto mb-4">
        <RefreshCw size={48} color="#3B82F6" />
      </View>
      <Text className="block text-lg font-medium text-gray-800">正在生成 PDF 简历...</Text>
      <Text className="block text-sm text-gray-500 mt-2">AI 正在根据模板生成精美简历</Text>
      <View className="flex items-center justify-center gap-2 mt-4">
        <Clock size={16} color="#9CA3AF" />
        <Text className="text-sm text-gray-500">{formatTime(elapsedTime)}</Text>
      </View>
    </View>
  )

  // 渲染完成步骤
  const renderCompletedStep = () => (
    <View className="space-y-4">
      <View className="rounded-2xl p-4 text-center bg-white" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <View 
          className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ background: 'rgba(16,185,129,0.1)' }}
        >
          <Check size={32} color="#10B981" />
        </View>
        <Text className="block text-lg font-medium text-gray-800">简历生成完成</Text>
        <Text className="block text-sm text-gray-500 mt-1">
          已使用 {NEW_TEMPLATES.find(t => t.id === selectedTemplate)?.name} 模板
        </Text>
        
        <View className="mt-4 flex gap-3">
          <View 
            className="flex-1 rounded-xl py-3 flex items-center justify-center gap-2 bg-gray-100"
            onClick={handleReset}
          >
            <RefreshCw size={16} color="#6B7280" />
            <Text className="text-sm text-gray-600">重新制作</Text>
          </View>
          <View
            className="flex-1 rounded-xl py-3 flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            onClick={handleExport}
          >
            <FileDown size={16} color="#FFFFFF" />
            <Text className="text-sm text-white">打开简历</Text>
          </View>
        </View>
        
        <View className="mt-4 p-3 rounded-lg bg-blue-50">
          <Text className="text-xs text-blue-600">
            提示：打开简历后，按 Ctrl+P (Mac: ⌘+P) 可打印或保存为 PDF 文件
          </Text>
        </View>
      </View>

      {/* HTML 预览（H5 端） */}
      {!isWeapp && outputUrl && (
        <View className="rounded-2xl p-4 bg-white" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <Text className="block text-sm font-medium mb-2 text-gray-800">简历预览</Text>
          <View className="rounded-lg bg-gray-50 p-4" style={{ height: '400px' }}>
            <iframe 
              src={outputUrl} 
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="简历预览"
            />
          </View>
        </View>
      )}
    </View>
  )

  // 根据步骤渲染内容
  const renderContent = () => {
    switch (currentStep) {
      case 'input':
        return renderInputStep()
      case 'parsing':
        return renderLoadingStep()
      case 'template_selection':
        return renderTemplateSelectionStep()
      case 'generating':
        return renderGeneratingStep()
      case 'completed':
        return renderCompletedStep()
      default:
        return renderInputStep()
    }
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部区域 - 浅蓝色渐变 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 标题区域 */}
        <View className="flex flex-row items-center gap-3 mb-4">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '44px', 
              height: '44px', 
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <Sparkles size={24} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">AI 简历优化</Text>
            <Text className="text-gray-600 text-xs mt-1">智能解析 · 精美模板 · 一键生成</Text>
          </View>
        </View>

        {/* 进度指示器 */}
        <View className="bg-white rounded-xl p-3" style={{ opacity: 0.9 }}>
          <View className="flex items-center justify-between">
            {['解析简历', '选择模板', '生成简历'].map((step, index) => {
              const stepMap: Record<number, WorkflowStep[]> = {
                0: ['input', 'parsing'],
                1: ['template_selection'],
                2: ['generating', 'completed'],
              }
              const isActive = stepMap[index].includes(currentStep)
              const isCompleted = index < Object.keys(stepMap).findIndex(
                key => stepMap[parseInt(key)].includes(currentStep)
              )
              
              return (
                <View key={step} className="flex items-center">
                  <View 
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={isActive 
                      ? { background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', boxShadow: '0 2px 8px rgba(59,130,246,0.3)' }
                      : isCompleted
                      ? { background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }
                      : { background: '#E5E7EB' }
                    }
                  >
                    {isCompleted ? (
                      <Check size={14} color="#FFFFFF" />
                    ) : (
                      <Text className={`text-xs ${isActive ? 'text-white font-medium' : 'text-gray-500'}`}>
                        {index + 1}
                      </Text>
                    )}
                  </View>
                  <Text className={`ml-2 text-xs ${isActive ? 'text-blue-600 font-medium' : 'text-gray-500'}`}>
                    {step}
                  </Text>
                  {index < 2 && (
                    <View className="w-8 h-px mx-2 bg-gray-200" />
                  )}
                </View>
              )
            })}
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <View className="p-4">
        {renderContent()}
      </View>
    </View>
  )
}
