import { z } from 'zod'

export const UpdateProfileSchema = z.object({
  name: z.string().min(1, 'Name must not be empty').max(100).optional(),
  image: z.string().url('Must be a valid URL').optional(),
  linuxExperience: z
    .enum(['none', 'beginner', 'intermediate', 'advanced'], {
      message: 'Invalid linux experience level',
    })
    .optional(),
  primaryGoal: z.string().min(1).max(500).optional(),
})

export type UpdateProfile = z.infer<typeof UpdateProfileSchema>
