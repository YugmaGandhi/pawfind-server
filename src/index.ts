import app from './app';
import env from './config/env';
import prisma from './config/prisma';

const PORT = env.PORT;

async function startServer() {
    try {
        // Test database connection
        await prisma.$connect();
        console.log('✅ Database connection established.');

        const server = app.listen(PORT, () => {
            console.log('');
            console.log('🐾 Pet Adoption Management System API');
            console.log('━'.repeat(45));
            console.log(`  Environment: ${env.NODE_ENV}`);
            console.log(`  Server:      http://localhost:${PORT}`);
            console.log(`  API Docs:    http://localhost:${PORT}/api/docs`);
            console.log(`  Health:      http://localhost:${PORT}/health`);
            console.log('━'.repeat(45));
            console.log('');
        });

        // Graceful shutdown
        const shutdown = async (signal: string) => {
            console.log(`\n⚠️  Received ${signal}. Shutting down gracefully...`);
            server.close(async () => {
                await prisma.$disconnect();
                console.log('🔌 Database disconnected. Server closed.');
                process.exit(0);
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

startServer();
