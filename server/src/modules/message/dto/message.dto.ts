import { z } from 'zod'

// 发送消息DTO
export const sendMessageDto = z.object({
  message_type: z.enum(['text', 'image', 'resume_card', 'interview_card', 'job_card', 'system']),
  content: z.any(), // JSON对象，根据message_type不同而不同
  quick_action: z.object({
    type: z.string(),
    data: z.any(),
  }).optional(),
})

// 标记已读DTO
export const markAsReadDto = z.object({
  message_id: z.string(),
})

export type SendMessageDto = z.infer<typeof sendMessageDto>
export type MarkAsReadDto = z.infer<typeof markAsReadDto>
