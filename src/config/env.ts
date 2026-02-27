import dotenv from 'dotenv';

dotenv.config();

const env = {
    PORT: parseInt(process.env.PORT || '3000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    JWT_SECRET: process.env.JWT_SECRET || 'fallback-secret-change-in-production',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
    DATABASE_URL: process.env.DATABASE_URL,

    // Email (Nodemailer SMTP)
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM_NAME: process.env.SMTP_FROM_NAME || 'Pet Adoption System',
};

if (!env.DATABASE_URL) {
    console.error('FATAL: DATABASE_URL is not defined in environment variables.');
    process.exit(1);
}

if (env.JWT_SECRET === 'fallback-secret-change-in-production' && env.NODE_ENV === 'production') {
    console.error('FATAL: JWT_SECRET must be set in production environment.');
    process.exit(1);
}

// Warn if email is not configured (non-fatal — email errors are caught per-send)
if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.warn(
        '[EMAIL] SMTP credentials not fully configured. Email notifications will fail gracefully. ' +
        'Set SMTP_HOST, SMTP_USER, and SMTP_PASS to enable emails.'
    );
}

export default env;
