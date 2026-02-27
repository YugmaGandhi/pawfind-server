import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export const createPetSchema = z.object({
    name: z.string().min(1, 'Name is required').max(100),
    species: z.string().min(1, 'Species is required').max(50),
    breed: z.string().min(1, 'Breed is required').max(100),
    age: z.number().int().min(0, 'Age must be a non-negative integer').max(50),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    photoUrl: z.url('Invalid URL').optional().nullable(),
});

export const updatePetSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    species: z.string().min(1).max(50).optional(),
    breed: z.string().min(1).max(100).optional(),
    age: z.number().int().min(0).max(50).optional(),
    description: z.string().min(10).optional(),
    photoUrl: z.string().url('Invalid URL').optional().nullable(),
    status: z.enum(['AVAILABLE', 'PENDING', 'ADOPTED'] as const).optional(),
});

export const createApplicationSchema = z.object({
    petId: z.string().min(1, 'Pet ID is required'),
});

export const updateApplicationSchema = z.object({
    status: z.enum(['APPROVED', 'REJECTED'] as const, {
        message: 'Status must be APPROVED or REJECTED',
    }),
});
