import { Router } from 'express';
import {
    createApplication,
    getMyApplications,
    getAllApplications,
    updateApplicationStatus,
} from '../controllers/application.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createApplicationSchema, updateApplicationSchema } from '../schemas';

const router = Router();

/**
 * @swagger
 * /api/applications:
 *   post:
 *     summary: Submit an adoption application (authenticated users only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [petId]
 *             properties:
 *               petId:
 *                 type: string
 *                 description: The ID of the pet to apply for
 *     responses:
 *       201:
 *         description: Application submitted successfully
 *       400:
 *         description: Pet is not available for adoption
 *       409:
 *         description: Application already exists for this pet
 */
router.post(
    '/',
    authenticate,
    authorize('USER', 'ADMIN'),
    validate(createApplicationSchema),
    createApplication
);

/**
 * @swagger
 * /api/applications/my-applications:
 *   get:
 *     summary: Get current user's applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's applications with pet details
 */
router.get('/my-applications', authenticate, authorize('USER', 'ADMIN'), getMyApplications);

/**
 * @swagger
 * /api/applications:
 *   get:
 *     summary: Get all applications (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED]
 *     responses:
 *       200:
 *         description: Paginated list of all applications
 *       403:
 *         description: Admin access required
 */
router.get('/', authenticate, authorize('ADMIN'), getAllApplications);

/**
 * @swagger
 * /api/applications/{id}:
 *   put:
 *     summary: Approve or reject an application (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [APPROVED, REJECTED]
 *     responses:
 *       200:
 *         description: Application status updated. If APPROVED, pet status is automatically set to ADOPTED.
 *       400:
 *         description: Application already processed
 *       404:
 *         description: Application not found
 */
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateApplicationSchema), updateApplicationStatus);

export default router;
