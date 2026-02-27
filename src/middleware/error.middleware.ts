import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
    public statusCode: number;
    public isOperational: boolean;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (err instanceof AppError && err.isOperational) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }

    // Prisma-specific errors
    if (err.constructor.name === 'PrismaClientKnownRequestError') {
        const prismaErr = err as { code?: string; meta?: { target?: string[] } };
        if (prismaErr.code === 'P2002') {
            res.status(409).json({
                success: false,
                message: `A record with this ${prismaErr.meta?.target?.join(', ')} already exists.`,
            });
            return;
        }
        if (prismaErr.code === 'P2025') {
            res.status(404).json({
                success: false,
                message: 'Record not found.',
            });
            return;
        }
    }

    // Unexpected errors
    console.error('Unexpected error:', err);
    res.status(500).json({
        success: false,
        message: 'An internal server error occurred.',
    });
};
