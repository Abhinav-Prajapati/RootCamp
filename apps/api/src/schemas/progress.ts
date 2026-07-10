import { z } from 'zod'

export const CompleteTaskSchema = z.object({
  status: z.enum(['passed', 'failed']).optional().default('passed'),
})

export type CompleteTask = z.infer<typeof CompleteTaskSchema>
