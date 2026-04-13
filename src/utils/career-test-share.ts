/**
 * 职业测评结果分享工具
 * 支持生成图片保存和二维码分享
 */

import Taro from '@tarojs/taro'

/**
 * AI分析结果接口
 */
export interface AIAnalysisData {
  summary: string
  personality_analysis?: {
    strengths: string[]
    challenges: string[]
    work_style: string
  }
  career_suggestions?: Array<{
    field: string
    positions: string[]
    match_score: number
    reason: string
  }>
  development_path?: {
    short_term: string
    mid_term: string
    long_term: string
  }
  skill_recommendations?: Array<{
    skill: string
    importance: string
    how_to_learn: string
  }>
  action_items?: Array<{
    action: string
    timeline: string
    resources: string[]
  }>
  raw_content?: string
}

/**
 * 测评结果数据
 */
export interface TestResultData {
  testType: 'holland' | 'mbti'
  resultCode: string
  resultName?: string
  description?: string
  resultDetail?: any
  aiAnalysis?: AIAnalysisData
  createdAt?: string
}

/**
 * 绘制文本（自动换行）
 */
const drawWrappedText = (
  ctx: any,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  fontSize: number,
  color: string = '#333333'
) => {
  ctx.fillStyle = color
  ctx.font = `normal ${fontSize}px sans-serif`
  
  let line = ''
  let currentY = y
  
  for (let i = 0; i < text.length; i++) {
    const testLine = line + text[i]
    const metrics = ctx.measureText(testLine)
    
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY)
      line = text[i]
      currentY += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, currentY)
  
  return currentY + lineHeight
}

/**
 * 绘制圆角矩形
 */
const drawRoundRect = (
  ctx: any,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fillColor: string
) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
  ctx.fillStyle = fillColor
  ctx.fill()
}

/**
 * 生成结果分享图片
 */
export const generateResultImage = async (
  data: TestResultData,
  canvasId: string = 'shareCanvas'
): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const { testType, resultCode, resultName, description, aiAnalysis } = data
      const primaryColor = testType === 'holland' ? '#2563EB' : '#8B5CF6'
      
      // 创建离屏 Canvas（Taro 3.x 推荐方式）
      const query = Taro.createSelectorQuery()
      query.select(`#${canvasId}`)
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0] || !res[0].node) {
            // 降级：使用传统 Canvas API
            generateWithCanvas2D(data, (tempFilePath) => {
              resolve(tempFilePath)
            }, reject)
            return
          }
          
          const canvas = res[0].node
          const ctx = canvas.getContext('2d')
          const dpr = Taro.getSystemInfoSync().pixelRatio || 2
          
          // 设置画布尺寸
          const canvasWidth = 375
          const canvasHeight = 1200
          canvas.width = canvasWidth * dpr
          canvas.height = canvasHeight * dpr
          ctx.scale(dpr, dpr)
          
          // 绘制背景
          ctx.fillStyle = '#F9FAFB'
          ctx.fillRect(0, 0, canvasWidth, canvasHeight)
          
          // 绘制顶部渐变区域
          const gradient = ctx.createLinearGradient(0, 0, canvasWidth, 200)
          gradient.addColorStop(0, primaryColor)
          gradient.addColorStop(1, testType === 'holland' ? '#1D4ED8' : '#7C3AED')
          ctx.fillStyle = gradient
          ctx.fillRect(0, 0, canvasWidth, 200)
          
          // 绘制标题
          ctx.fillStyle = '#FFFFFF'
          ctx.font = 'bold 18px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(
            testType === 'holland' ? '霍兰德职业兴趣测试' : 'MBTI性格测试',
            canvasWidth / 2,
            40
          )
          
          // 绘制结果代码
          ctx.font = 'bold 36px sans-serif'
          ctx.fillText(resultCode, canvasWidth / 2, 90)
          
          if (resultName) {
            ctx.font = 'normal 16px sans-serif'
            ctx.fillText(resultName, canvasWidth / 2, 120)
          }
          
          if (description) {
            ctx.font = 'normal 14px sans-serif'
            ctx.fillText(description.slice(0, 30), canvasWidth / 2, 150)
          }
          
          ctx.textAlign = 'left'
          
          // 绘制AI分析结果卡片
          let currentY = 220
          
          if (aiAnalysis) {
            // 整体评价
            drawRoundRect(ctx, 20, currentY, canvasWidth - 40, 100, 12, '#FFFFFF')
            ctx.fillStyle = '#1F2937'
            ctx.font = 'bold 16px sans-serif'
            ctx.fillText('AI职业建议', 35, currentY + 30)
            
            const summaryText = aiAnalysis.summary.slice(0, 80) + '...'
            drawWrappedText(ctx, summaryText, 35, currentY + 55, canvasWidth - 70, 20, 12, '#6B7280')
            currentY += 120
            
            // 性格优势
            if (aiAnalysis.personality_analysis?.strengths?.length) {
              drawRoundRect(ctx, 20, currentY, canvasWidth - 40, 120, 12, '#FFFFFF')
              ctx.fillStyle = '#1F2937'
              ctx.font = 'bold 14px sans-serif'
              ctx.fillText('核心优势', 35, currentY + 25)
              
              const strengths = aiAnalysis.personality_analysis.strengths.slice(0, 3)
              strengths.forEach((s, idx) => {
                ctx.fillStyle = '#10B981'
                ctx.fillText('•', 35, currentY + 50 + idx * 22)
                ctx.fillStyle = '#374151'
                ctx.font = 'normal 12px sans-serif'
                ctx.fillText(s.slice(0, 25), 50, currentY + 50 + idx * 22)
              })
              currentY += 140
            }
            
            // 推荐职业
            if (aiAnalysis.career_suggestions?.length) {
              drawRoundRect(ctx, 20, currentY, canvasWidth - 40, 150, 12, '#FFFFFF')
              ctx.fillStyle = '#1F2937'
              ctx.font = 'bold 14px sans-serif'
              ctx.fillText('推荐职业方向', 35, currentY + 25)
              
              aiAnalysis.career_suggestions.slice(0, 3).forEach((career, idx) => {
                ctx.fillStyle = primaryColor
                ctx.font = 'bold 12px sans-serif'
                ctx.fillText(`${idx + 1}. ${career.field}`, 35, currentY + 55 + idx * 35)
                ctx.fillStyle = '#6B7280'
                ctx.font = 'normal 11px sans-serif'
                if (career.positions?.length) {
                  ctx.fillText(career.positions.slice(0, 3).join(' / '), 35, currentY + 72 + idx * 35)
                }
              })
              currentY += 170
            }
            
            // 发展路径
            if (aiAnalysis.development_path) {
              drawRoundRect(ctx, 20, currentY, canvasWidth - 40, 130, 12, '#FFFFFF')
              ctx.fillStyle = '#1F2937'
              ctx.font = 'bold 14px sans-serif'
              ctx.fillText('职业发展路径', 35, currentY + 25)
              
              const paths = [
                { label: '短期', text: aiAnalysis.development_path.short_term },
                { label: '中期', text: aiAnalysis.development_path.mid_term },
                { label: '长期', text: aiAnalysis.development_path.long_term }
              ]
              
              paths.forEach((p, idx) => {
                ctx.fillStyle = '#2563EB'
                ctx.font = 'bold 11px sans-serif'
                ctx.fillText(p.label + '：', 35, currentY + 50 + idx * 28)
                ctx.fillStyle = '#6B7280'
                ctx.font = 'normal 11px sans-serif'
                const shortText = p.text.slice(0, 20) + '...'
                ctx.fillText(shortText, 70, currentY + 50 + idx * 28)
              })
              currentY += 150
            }
          }
          
          // 绘制底部
          ctx.fillStyle = '#9CA3AF'
          ctx.font = 'normal 11px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('高校就业服务平台', canvasWidth / 2, canvasHeight - 30)
          ctx.fillText(new Date().toLocaleDateString('zh-CN'), canvasWidth / 2, canvasHeight - 12)
          
          // 生成图片
          Taro.canvasToTempFilePath({
            canvas,
            canvasId,
            success: (result) => resolve(result.tempFilePath),
            fail: (err) => reject(err)
          })
        })
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 使用 Canvas 2D 传统方式生成图片（降级方案）
 */
const generateWithCanvas2D = (
  data: TestResultData,
  onSuccess: (path: string) => void,
  onFail: (error: any) => void
) => {
  const { testType, resultCode, resultName, aiAnalysis } = data
  const primaryColor = testType === 'holland' ? '#2563EB' : '#8B5CF6'
  
  try {
    // H5 端使用原生 Canvas
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas') as HTMLCanvasElement
      const dpr = window.devicePixelRatio || 2
      const canvasWidth = 750
      const canvasHeight = 1600
      
      canvas.width = canvasWidth * dpr
      canvas.height = canvasHeight * dpr
      canvas.style.width = canvasWidth + 'px'
      canvas.style.height = canvasHeight + 'px'
      
      const ctx = canvas.getContext('2d')
      
      if (!ctx) {
        onFail(new Error('无法创建画布'))
        return
      }
      
      ctx.scale(dpr, dpr)
      
      // 绘制背景
      ctx.fillStyle = '#F9FAFB'
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)
      
      // 顶部渐变区域
      const gradient = ctx.createLinearGradient(0, 0, canvasWidth, 300)
      gradient.addColorStop(0, primaryColor)
      gradient.addColorStop(1, testType === 'holland' ? '#1D4ED8' : '#7C3AED')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvasWidth, 300)
      
      // 标题
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 32px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(
        testType === 'holland' ? '霍兰德职业兴趣测试' : 'MBTI性格测试',
        canvasWidth / 2,
        60
      )
      
      // 结果代码
      ctx.font = 'bold 80px Arial, sans-serif'
      ctx.fillText(resultCode, canvasWidth / 2, 180)
      
      // 结果名称
      if (resultName) {
        ctx.font = 'normal 36px Arial, sans-serif'
        ctx.fillText(resultName, canvasWidth / 2, 240)
      }
      
      // 内容区域 - 白色卡片
      ctx.fillStyle = '#FFFFFF'
      roundRect(ctx, 30, 330, canvasWidth - 60, 1200, 20, '#FFFFFF', true)
      
      // AI 分析标题
      ctx.fillStyle = '#1F2937'
      ctx.font = 'bold 36px Arial, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('AI 职业分析报告', 60, 400)
      
      let yPosition = 480
      const lineHeight = 50
      const maxWidth = canvasWidth - 120
      
      // 绘制 AI 分析摘要
      if (aiAnalysis?.summary) {
        ctx.fillStyle = '#4B5563'
        ctx.font = 'normal 28px Arial, sans-serif'
        const lines = wrapText(ctx, aiAnalysis.summary, 60, yPosition, maxWidth, lineHeight)
        yPosition += lines * lineHeight + 40
      }
      
      // 绘制性格分析
      if (aiAnalysis?.personality_analysis) {
        yPosition += 20
        ctx.fillStyle = '#1F2937'
        ctx.font = 'bold 32px Arial, sans-serif'
        ctx.fillText('性格特点', 60, yPosition)
        yPosition += 50
        
        ctx.fillStyle = '#4B5563'
        ctx.font = 'normal 26px Arial, sans-serif'
        
        if (aiAnalysis.personality_analysis.strengths?.length > 0) {
          ctx.fillText('优势：' + aiAnalysis.personality_analysis.strengths.slice(0, 3).join('、'), 60, yPosition)
          yPosition += 40
        }
        
        if (aiAnalysis.personality_analysis.work_style) {
          const lines = wrapText(ctx, '工作风格：' + aiAnalysis.personality_analysis.work_style, 60, yPosition, maxWidth, lineHeight)
          yPosition += lines * lineHeight + 20
        }
      }
      
      // 绘制职业建议
      if (aiAnalysis?.career_suggestions && aiAnalysis.career_suggestions.length > 0) {
        yPosition += 30
        ctx.fillStyle = '#1F2937'
        ctx.font = 'bold 32px Arial, sans-serif'
        ctx.fillText('推荐职业方向', 60, yPosition)
        yPosition += 50
        
        ctx.fillStyle = '#4B5563'
        ctx.font = 'normal 26px Arial, sans-serif'
        
        aiAnalysis.career_suggestions.slice(0, 3).forEach((suggestion, index) => {
          if (yPosition < canvasHeight - 200) {
            ctx.fillText(`${index + 1}. ${suggestion.field}`, 60, yPosition)
            yPosition += 40
            if (suggestion.positions?.length > 0) {
              ctx.fillStyle = '#6B7280'
              ctx.font = 'normal 24px Arial, sans-serif'
              ctx.fillText(`   岗位：${suggestion.positions.slice(0, 3).join('、')}`, 60, yPosition)
              yPosition += 40
              ctx.fillStyle = '#4B5563'
              ctx.font = 'normal 26px Arial, sans-serif'
            }
          }
        })
      }
      
      // 绘制行动建议
      if (aiAnalysis?.action_items && aiAnalysis.action_items.length > 0) {
        yPosition += 30
        ctx.fillStyle = '#1F2937'
        ctx.font = 'bold 32px Arial, sans-serif'
        ctx.fillText('下一步行动', 60, yPosition)
        yPosition += 50
        
        ctx.fillStyle = '#4B5563'
        ctx.font = 'normal 26px Arial, sans-serif'
        
        aiAnalysis.action_items.slice(0, 2).forEach((item, index) => {
          if (yPosition < canvasHeight - 150) {
            const lines = wrapText(ctx, `${index + 1}. ${item.action}`, 60, yPosition, maxWidth, lineHeight)
            yPosition += lines * lineHeight + 20
          }
        })
      }
      
      // 底部
      ctx.fillStyle = primaryColor
      ctx.fillRect(0, canvasHeight - 100, canvasWidth, 100)
      
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.font = 'normal 28px Arial, sans-serif'
      ctx.fillText('高校就业服务平台', canvasWidth / 2, canvasHeight - 50)
      
      // 导出图片
      const dataUrl = canvas.toDataURL('image/png')
      
      // H5 端直接下载
      const link = document.createElement('a')
      link.download = `career-result-${testType}-${Date.now()}.png`
      link.href = dataUrl
      link.click()
      
      onSuccess(dataUrl)
      return
    }
    
    // 小程序端：使用文件系统生成简单的文本文件作为占位
    onFail(new Error('小程序端暂不支持此功能，请在 H5 端使用'))
  } catch (error) {
    console.error('[generateWithCanvas2D] error:', error)
    onFail(error)
  }
}

/**
 * 绘制圆角矩形
 */
const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fillColor: string,
  fill: boolean = true
) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
  
  if (fill) {
    ctx.fillStyle = fillColor
    ctx.fill()
  }
}

/**
 * 文本自动换行
 */
const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number => {
  let line = ''
  let lineCount = 1
  
  for (let i = 0; i < text.length; i++) {
    const testLine = line + text[i]
    const metrics = ctx.measureText(testLine)
    
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, y)
      line = text[i]
      y += lineHeight
      lineCount++
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, y)
  
  return lineCount
}

/**
 * 保存图片到相册
 */
export const saveImageToAlbum = async (tempFilePath: string): Promise<boolean> => {
  try {
    // 先获取相册权限
    const { authSetting } = await Taro.getSetting()
    
    if (authSetting['scope.writePhotosAlbum'] === false) {
      // 用户之前拒绝过，引导去设置页面
      await Taro.showModal({
        title: '保存失败',
        content: '请授权访问相册权限后再试',
        confirmText: '去设置',
        success: (res) => {
          if (res.confirm) {
            Taro.openSetting()
          }
        }
      })
      return false
    }
    
    await Taro.saveImageToPhotosAlbum({
      filePath: tempFilePath
    })
    
    Taro.showToast({
      title: '已保存到相册',
      icon: 'success'
    })
    
    return true
  } catch (error: any) {
    console.error('保存图片失败:', error)
    
    if (error.errMsg?.includes('auth deny')) {
      Taro.showModal({
        title: '保存失败',
        content: '请授权访问相册权限',
        showCancel: false
      })
    } else {
      Taro.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      })
    }
    
    return false
  }
}

/**
 * 分享给好友（小程序）
 */
export const shareToFriend = (data: TestResultData): any => {
  const { testType, resultCode, resultName } = data
  
  return {
    title: `我的${testType === 'holland' ? '霍兰德' : 'MBTI'}测试结果是${resultCode}${resultName ? '-' + resultName : ''}`,
    path: `/pages/student/career-test/result/index?id=${data.testType === 'holland' ? 'holland' : 'mbti'}`,
    imageUrl: '' // 可以设置分享图片
  }
}

/**
 * 生成分享海报并保存
 */
export const generateAndSavePoster = async (
  data: TestResultData,
  canvasId?: string
): Promise<string | null> => {
  try {
    Taro.showLoading({ title: '生成中...', mask: true })
    
    const tempFilePath = await generateResultImage(data, canvasId)
    
    Taro.hideLoading()
    
    // 显示预览和保存选项
    const { confirm } = await Taro.showModal({
      title: '生成成功',
      content: '图片已生成，是否保存到相册？',
      confirmText: '保存',
      cancelText: '预览'
    })
    
    if (confirm) {
      const saved = await saveImageToAlbum(tempFilePath)
      return saved ? tempFilePath : null
    } else {
      // 预览图片
      Taro.previewImage({
        current: tempFilePath,
        urls: [tempFilePath]
      })
      return tempFilePath
    }
  } catch (error) {
    Taro.hideLoading()
    console.error('生成海报失败:', error)
    Taro.showToast({
      title: '生成失败，请重试',
      icon: 'none'
    })
    return null
  }
}
