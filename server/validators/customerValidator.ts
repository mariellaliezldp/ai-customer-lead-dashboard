import { z } from 'zod';

export const customerStatusEnum = z.enum([
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Won',
  'Lost',
]);

export const createCustomerSchema = z.object({
  firstName: z
    .string({ message: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty')
    .max(100, 'First name cannot exceed 100 characters'),
  lastName: z
    .string({ message: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty')
    .max(100, 'Last name cannot exceed 100 characters'),
  email: z
    .string({ message: 'Email is required' })
    .trim()
    .email('Please enter a valid email address')
    .max(255, 'Email cannot exceed 255 characters'),
  phone: z
    .string()
    .trim()
    .max(50, 'Phone number cannot exceed 50 characters')
    .optional()
    .default(''),
  company: z
    .string({ message: 'Company name is required' })
    .trim()
    .min(1, 'Company cannot be empty')
    .max(150, 'Company name cannot exceed 150 characters'),
  status: customerStatusEnum.default('New'),
  notes: z
    .string()
    .max(4000, 'Notes cannot exceed 4000 characters')
    .optional()
    .default(''),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export type CreateCustomerDTO = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerDTO = z.infer<typeof updateCustomerSchema>;
