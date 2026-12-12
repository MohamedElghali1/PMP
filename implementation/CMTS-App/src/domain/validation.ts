import { z } from 'zod'
import { dayNumber } from './rules'

export const required = z.string().trim().min(1, 'This field is required.')
export const day = z.string().refine((value) => Number.isFinite(dayNumber(value)), 'Enter a valid date.')
export const email = z.email('Enter a valid email address.')
export const quantity = z.number().finite().nonnegative('Enter zero or a positive number.').max(1_000_000_000)
export const cost = quantity.refine((amount) => Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-5, 'Use up to two decimal places.')
export const projectFields = z.object({
  name: required.max(100), code: required.max(20), location: required.max(100),
  description: required.max(500), managerId: required, departmentIds: z.array(required).min(1, 'Select at least one department.'),
})
