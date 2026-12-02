import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(12, 'Password must contain at least 12 characters.'),
})

export const emailSchema = loginSchema.shape.email
export const passwordSchema = loginSchema.shape.password
