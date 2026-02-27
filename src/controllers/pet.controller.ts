import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';

// Inlined type for Prisma where clause (Prisma v5 compatible)
type PetWhereInput = {
    OR?: Array<{
        name?: { contains: string; mode: 'insensitive' };
        breed?: { contains: string; mode: 'insensitive' };
    }>;
    species?: { equals: string; mode: 'insensitive' };
    breed?: { equals: string; mode: 'insensitive' };
    age?: number;
};

/**
 * @route   GET /api/pets
 * @access  Public
 */
export const getPets = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            page = '1',
            limit = '10',
            search,
            species,
            breed,
            age,
        } = req.query as Record<string, string>;

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
        const skip = (pageNum - 1) * limitNum;

        // Build Prisma where clause
        const where: PetWhereInput = {};

        // Search by name or breed (case-insensitive)
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { breed: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Filter conditions
        if (species) where.species = { equals: species, mode: 'insensitive' };
        if (breed && !search) where.breed = { equals: breed, mode: 'insensitive' };
        if (age) {
            const parsedAge = parseInt(age, 10);
            if (!isNaN(parsedAge)) where.age = parsedAge;
        }

        const [pets, total] = await prisma.$transaction([
            prisma.pet.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.pet.count({ where }),
        ]);

        const totalPages = Math.ceil(total / limitNum);

        res.status(200).json({
            success: true,
            data: pets,
            pagination: {
                currentPage: pageNum,
                totalPages,
                totalItems: total,
                itemsPerPage: limitNum,
                hasNextPage: pageNum < totalPages,
                hasPreviousPage: pageNum > 1,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/pets/:id
 * @access  Public
 */
export const getPetById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params['id']);

        const pet = await prisma.pet.findUnique({ where: { id } });

        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet not found.' });
            return;
        }

        res.status(200).json({ success: true, data: pet });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/pets
 * @access  Admin
 */
export const createPet = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { name, species, breed, age, description, photoUrl } = req.body;

        const pet = await prisma.pet.create({
            data: { name, species, breed, age, description, photoUrl },
        });

        res.status(201).json({
            success: true,
            message: 'Pet created successfully.',
            data: pet,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/pets/:id
 * @access  Admin
 */
export const updatePet = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params['id']);

        const existingPet = await prisma.pet.findUnique({ where: { id } });
        if (!existingPet) {
            res.status(404).json({ success: false, message: 'Pet not found.' });
            return;
        }

        const pet = await prisma.pet.update({
            where: { id },
            data: req.body,
        });

        res.status(200).json({
            success: true,
            message: 'Pet updated successfully.',
            data: pet,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   DELETE /api/pets/:id
 * @access  Admin
 */
export const deletePet = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params['id']);

        const existingPet = await prisma.pet.findUnique({ where: { id } });
        if (!existingPet) {
            res.status(404).json({ success: false, message: 'Pet not found.' });
            return;
        }

        await prisma.pet.delete({ where: { id } });

        res.status(200).json({
            success: true,
            message: 'Pet deleted successfully.',
        });
    } catch (error) {
        next(error);
    }
};
