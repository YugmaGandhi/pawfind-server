import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import env from '../config/env';
import prisma from '../config/prisma';
import { Role } from '@prisma/client';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: Role;
    };
}

interface JwtPayload {
    userId: string;
    email: string;
    role: Role;
}

/**
 * Middleware to verify JWT and attach user to request.
 */
export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.',
        });
        return;
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

        // Verify user still exists in the database
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, email: true, role: true },
        });

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Token is invalid: user no longer exists.',
            });
            return;
        }

        req.user = { id: user.id, email: user.email, role: user.role };
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Token is invalid or has expired.',
        });
    }
};

/**
 * Middleware factory to authorize specific roles.
 */
export const authorize = (...roles: Role[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated.',
            });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Insufficient permissions.',
            });
            return;
        }

        next();
    };
};
