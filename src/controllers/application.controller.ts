import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendApplicationStatusNotification } from '../services/notification.service';

type AppStatusFilter = 'PENDING' | 'APPROVED' | 'REJECTED';

/**
 * @route   POST /api/applications
 * @access  User (authenticated)
 */
export const createApplication = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { petId } = req.body;

        // Check pet exists and is AVAILABLE
        const pet = await prisma.pet.findUnique({ where: { id: String(petId) } });
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet not found.' });
            return;
        }
        if (pet.status !== 'AVAILABLE') {
            res.status(400).json({
                success: false,
                message: `This pet is currently ${pet.status.toLowerCase()} and cannot accept new applications.`,
            });
            return;
        }

        // Check if user already has a pending/approved application for this pet
        const existingApplication = await prisma.application.findFirst({
            where: {
                userId,
                petId,
                status: { in: ['PENDING', 'APPROVED'] },
            },
        });
        if (existingApplication) {
            res.status(409).json({
                success: false,
                message: 'You already have an active application for this pet.',
            });
            return;
        }

        const application = await prisma.application.create({
            data: { userId, petId },
            include: {
                pet: { select: { id: true, name: true, species: true, breed: true } },
                user: { select: { id: true, name: true, email: true } },
            },
        });

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully.',
            data: application,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/applications/my-applications
 * @access  User (authenticated)
 */
export const getMyApplications = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = req.user!.id;

        const applications = await prisma.application.findMany({
            where: { userId },
            include: {
                pet: {
                    select: {
                        id: true,
                        name: true,
                        species: true,
                        breed: true,
                        photoUrl: true,
                        status: true,
                    },
                },
            },
            orderBy: { applicationDate: 'desc' },
        });

        res.status(200).json({
            success: true,
            data: applications,
            count: applications.length,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/applications
 * @access  Admin
 */
export const getAllApplications = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { page = '1', limit = '10', status } = req.query as Record<string, string>;

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
        const skip = (pageNum - 1) * limitNum;

        const where = status ? { status: status as AppStatusFilter } : {};

        const [applications, total] = await prisma.$transaction([
            prisma.application.findMany({
                where,
                skip,
                take: limitNum,
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    pet: { select: { id: true, name: true, species: true, breed: true, photoUrl: true } },
                },
                orderBy: { applicationDate: 'desc' },
            }),
            prisma.application.count({ where }),
        ]);

        const totalPages = Math.ceil(total / limitNum);

        res.status(200).json({
            success: true,
            data: applications,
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
 * @route   PUT /api/applications/:id
 * @access  Admin
 *
 * If APPROVED, uses a DB transaction to atomically:
 *   1. Update application status → APPROVED
 *   2. Update pet status → ADOPTED
 *   3. Reject all other PENDING applications for the same pet
 */
export const updateApplicationStatus = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params['id']);
        const { status } = req.body as { status: 'APPROVED' | 'REJECTED' };

        const application = await prisma.application.findUnique({
            where: { id },
            include: {
                user: { select: { id: true, name: true, email: true } },
                pet: { select: { id: true, name: true, status: true } },
            },
        });

        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found.' });
            return;
        }

        if (application.status !== 'PENDING') {
            res.status(400).json({
                success: false,
                message: `Application has already been ${application.status.toLowerCase()}.`,
            });
            return;
        }

        let updatedApplication;

        if (status === 'APPROVED') {
            // Use a transaction to atomically approve application AND mark pet as ADOPTED
            const [updated] = await prisma.$transaction([
                prisma.application.update({
                    where: { id },
                    data: { status: 'APPROVED' },
                    include: {
                        user: { select: { id: true, name: true, email: true } },
                        pet: { select: { id: true, name: true, species: true, status: true } },
                    },
                }),
                // Mark the pet as ADOPTED
                prisma.pet.update({
                    where: { id: application.petId },
                    data: { status: 'ADOPTED' },
                }),
                // Reject all other pending applications for the same pet
                prisma.application.updateMany({
                    where: {
                        petId: application.petId,
                        id: { not: id },
                        status: 'PENDING',
                    },
                    data: { status: 'REJECTED' },
                }),
            ]);
            updatedApplication = updated;
        } else {
            updatedApplication = await prisma.application.update({
                where: { id },
                data: { status: 'REJECTED' },
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    pet: { select: { id: true, name: true, species: true, status: true } },
                },
            });
        }

        // Send email notification (non-blocking — failure is logged, not thrown)
        await sendApplicationStatusNotification({
            to: application.user.email,
            applicantName: application.user.name,
            petName: application.pet.name,
            status,
            applicationId: id,
        });

        res.status(200).json({
            success: true,
            message: `Application has been ${status.toLowerCase()}.`,
            data: updatedApplication,
        });
    } catch (error) {
        next(error);
    }
};
