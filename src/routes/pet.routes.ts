import { Router } from 'express';
import {
    getPets,
    getPetById,
    createPet,
    updatePet,
    deletePet,
} from '../controllers/pet.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createPetSchema, updatePetSchema } from '../schemas';

const router = Router();

/**
 * @swagger
 * /api/pets:
 *   get:
 *     summary: Get all pets (with search, filter, pagination)
 *     tags: [Pets]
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
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or breed
 *       - in: query
 *         name: species
 *         schema:
 *           type: string
 *       - in: query
 *         name: breed
 *         schema:
 *           type: string
 *       - in: query
 *         name: age
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of pets with pagination metadata
 */
router.get('/', getPets);

/**
 * @swagger
 * /api/pets/{id}:
 *   get:
 *     summary: Get a single pet by ID
 *     tags: [Pets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pet details
 *       404:
 *         description: Pet not found
 */
router.get('/:id', getPetById);

/**
 * @swagger
 * /api/pets:
 *   post:
 *     summary: Create a new pet (Admin only)
 *     tags: [Pets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, species, breed, age, description]
 *             properties:
 *               name:
 *                 type: string
 *               species:
 *                 type: string
 *               breed:
 *                 type: string
 *               age:
 *                 type: integer
 *               description:
 *                 type: string
 *               photoUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       201:
 *         description: Pet created successfully
 *       403:
 *         description: Admin access required
 */
router.post('/', authenticate, authorize('ADMIN'), validate(createPetSchema), createPet);

/**
 * @swagger
 * /api/pets/{id}:
 *   put:
 *     summary: Update a pet (Admin only)
 *     tags: [Pets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pet updated successfully
 *       404:
 *         description: Pet not found
 */
router.put('/:id', authenticate, authorize('ADMIN'), validate(updatePetSchema), updatePet);

/**
 * @swagger
 * /api/pets/{id}:
 *   delete:
 *     summary: Delete a pet (Admin only)
 *     tags: [Pets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pet deleted successfully
 *       404:
 *         description: Pet not found
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deletePet);

export default router;
