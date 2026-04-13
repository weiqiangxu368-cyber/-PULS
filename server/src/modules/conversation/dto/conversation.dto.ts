import { z } from 'zod'

// 创建会话DTO
export const createConversationDto = z.object({
  enterprise_id: z.string(),
  job_id: z.string().optional(),
})

// 获取会话列表DTO
export const getConversationsDto = z.object({
  status: z.enum(['active', 'archived']).optional(),
  keyword: z.string().optional(),
})

// 会话操作DTO
export const pinConversationDto = z.object({
  pinned: z.boolean(),
})

export const muteConversationDto = z.object({
  muted: z.boolean(),
})

export const archiveConversationDto = z.object({
  archived: z.boolean(),
})

export type CreateConversationDto = z.infer<typeof createConversationDto>
export type GetConversationsDto = z.infer<typeof getConversationsDto>
export type PinConversationDto = z.infer<typeof pinConversationDto>
export type MuteConversationDto = z.infer<typeof muteConversationDto>
export type ArchiveConversationDto = z.infer<typeof archiveConversationDto>
