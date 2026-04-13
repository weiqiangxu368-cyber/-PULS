import { Injectable, Logger } from '@nestjs/common'
import { VideoGenerationClient, Config } from '@/common/ai/coze-sdk-replacement'

/**
 * 数字人视频生成服务
 * 使用豆包视频生成模型创建真实的数字人面试视频
 */

// 数字人形象配置（预设的视频首帧图片）
export const DIGITAL_HUMAN_IMAGES = {
  // 专业女HR - 温和亲切
  professional_female: {
    name: '小薇',
    title: '资深HR面试官',
    firstFrame: 'https://img.alicdn.com/imgextra/i3/O1CN01FqL9Yw1Zd8zMhNKYP_!!6000000003214-2-tps-512-512.png',
    description: '8年互联网招聘经验，擅长行为面试和能力评估',
    voiceId: 'zh_female_vv_uranus_bigtts',
  },
  // 专业男面试官 - 沉稳可靠
  professional_male: {
    name: '李明',
    title: '技术面试专家',
    firstFrame: 'https://img.alicdn.com/imgextra/i1/O1CN01Zd8BvU1Zd8zMiKkNm_!!6000000003214-2-tps-512-512.png',
    description: '10年技术面试经验，专注技术深度考察',
    voiceId: 'zh_male_m191_uranus_bigtts',
  },
  // 知性女顾问
  intellectual_female: {
    name: '王婷',
    title: '职业规划顾问',
    firstFrame: 'https://img.alicdn.com/imgextra/i2/O1CN01FqL9Yw1Zd8zMhNKYP_!!6000000003214-2-tps-512-512.png',
    description: '职业发展专家，善于发掘候选人潜力',
    voiceId: 'zh_female_xiaohe_uranus_bigtts',
  },
  // 阳光男校招
  friendly_male: {
    name: '张阳',
    title: '校园招聘专员',
    firstFrame: 'https://img.alicdn.com/imgextra/i3/O1CN01Zd8BvU1Zd8zMiKkNm_!!6000000003214-2-tps-512-512.png',
    description: '专注校招5年，亲和力强，善于引导',
    voiceId: 'zh_male_dayi_saturn_bigtts',
  },
}

export type DigitalHumanType = keyof typeof DIGITAL_HUMAN_IMAGES

// 视频生成结果
export interface VideoGenerationResult {
  videoUrl: string
  duration: number
  thumbnailUrl?: string
}

@Injectable()
export class DigitalHumanVideoService {
  private readonly logger = new Logger(DigitalHumanVideoService.name)
  private videoClient: VideoGenerationClient

  constructor() {
    this.videoClient = new VideoGenerationClient({ apiKey: process.env.DOUBAO_API_KEY });
  }

  /**
   * 生成数字人说话视频
   * 使用首帧图片 + 文本提示词生成视频
   * 
   * @param text 数字人要说的内容
   * @param avatarType 数字人类型
   * @param options 生成选项
   */
  async generateTalkingVideo(
    text: string,
    avatarType: DigitalHumanType = 'professional_female',
    options?: {
      duration?: number
      generateAudio?: boolean
    }
  ): Promise<VideoGenerationResult> {
    try {
      const avatar = DIGITAL_HUMAN_IMAGES[avatarType]
      
      // 限制文本长度（数字人说话不宜太长）
      const maxLength = 100
      const trimmedText = text.length > maxLength 
        ? text.substring(0, maxLength) + '...' 
        : text

      this.logger.log(`开始生成数字人视频: avatar=${avatarType}, text=${trimmedText.substring(0, 30)}...`)

      // 构建视频生成内容
      const content: any[] = [
        {
          type: 'image_url' as const,
          image_url: {
            url: avatar.firstFrame,
          },
          role: 'first_frame' as const,
        },
        {
          type: 'text' as const,
          text: `一位专业的面试官正在说话，表情自然，神态亲切。她说的是："${trimmedText}"`,
        },
      ]

      // 调用视频生成API
      const response = await this.videoClient.videoGeneration(content, {
        model: 'doubao-seedance-1-5-pro-251215',
        duration: options?.duration || 5,
        ratio: '9:16', // 竖屏，适合手机观看
        resolution: '720p',
        generateAudio: options?.generateAudio ?? true, // 自动生成语音
        watermark: false,
      })

      if (!response.videoUrl) {
        throw new Error('视频生成失败：未返回视频URL')
      }

      this.logger.log(`数字人视频生成成功: ${response.videoUrl}`)

      return {
        videoUrl: response.videoUrl,
        duration: response.response?.duration || 5,
        thumbnailUrl: response.lastFrameUrl,
      }
    } catch (error) {
      this.logger.error('生成数字人视频失败:', error)
      throw new Error('数字人视频生成失败，请稍后重试')
    }
  }

  /**
   * 批量预生成数字人视频（开场、提问、鼓励、结束等）
   * 用于提升面试体验，减少等待时间
   */
  async preGenerateVideos(
    avatarType: DigitalHumanType,
    position: string,
    questionCount: number
  ): Promise<{
    opening: VideoGenerationResult
    encouragements: VideoGenerationResult[]
    closing: VideoGenerationResult
  }> {
    this.logger.log(`开始预生成数字人视频: avatar=${avatarType}, questions=${questionCount}`)

    // 生成开场视频
    const opening = await this.generateTalkingVideo(
      `你好，我是${DIGITAL_HUMAN_IMAGES[avatarType].name}，今天将为你进行${position}岗位的面试。准备好了吗？让我们开始吧！`,
      avatarType,
      { duration: 8 }
    )

    // 生成鼓励视频（随机选择2-3个）
    const encouragementTexts = [
      '回答得不错，继续加油！',
      '很好，下一个问题。',
      '嗯，这个角度很新颖。',
      '我理解你的想法，请继续。',
    ]
    
    const encouragements: VideoGenerationResult[] = []
    for (let i = 0; i < Math.min(3, questionCount); i++) {
      const enc = await this.generateTalkingVideo(
        encouragementTexts[i % encouragementTexts.length],
        avatarType,
        { duration: 4 }
      )
      encouragements.push(enc)
    }

    // 生成结束视频
    const closing = await this.generateTalkingVideo(
      '面试到此结束，感谢你的参与。我们会尽快给出评估结果，祝你求职顺利！',
      avatarType,
      { duration: 6 }
    )

    return {
      opening,
      encouragements,
      closing,
    }
  }

  /**
   * 获取数字人形象列表
   */
  getAvatarList() {
    return Object.entries(DIGITAL_HUMAN_IMAGES).map(([key, value]) => ({
      id: key,
      name: value.name,
      title: value.title,
      avatar: value.firstFrame,
      description: value.description,
    }))
  }

  /**
   * 获取数字人形象详情
   */
  getAvatar(avatarId: DigitalHumanType) {
    const avatar = DIGITAL_HUMAN_IMAGES[avatarId]
    if (!avatar) {
      return DIGITAL_HUMAN_IMAGES.professional_female
    }
    return {
      id: avatarId,
      ...avatar,
    }
  }
}
