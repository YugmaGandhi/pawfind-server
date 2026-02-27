import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';

/**
 * Generic validation middleware using Zod schemas.
 */
export const validate =
    (schema: ZodSchema) =>
        (req: Request, res: Response, next: NextFunction): void => {
            try {
                schema.parse(req.body);
                next();
            } catch (error) {
                if (error instanceof ZodError) {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const errors = error.issues.map((e: any) => ({
                        field: e.path.join('.'),
                        message: e.message,
                    }));
                    res.status(400).json({
                        success: false,
                        message: 'Validation failed',
                        errors,
                    });
                    return;
                }
                next(error);
            }
        };
