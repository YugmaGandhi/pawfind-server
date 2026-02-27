import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // ─── Create Admin User ─────────────────────────────────────────────────────
    const adminPassword = await bcrypt.hash('Admin@1234', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@petadoption.com' },
        update: {},
        create: {
            name: 'System Admin',
            email: 'admin@petadoption.com',
            password: adminPassword,
            role: 'ADMIN',
        },
    });
    console.log(`✅ Admin user seeded: ${admin.email}`);

    // ─── Create Sample Pets ────────────────────────────────────────────────────
    const pets = [
        {
            name: 'Buddy',
            species: 'Dog',
            breed: 'Golden Retriever',
            age: 3,
            description:
                'Buddy is a friendly and energetic Golden Retriever who loves to play fetch and cuddle on the couch. Great with kids and other dogs!',
            photoUrl: 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400',
            status: 'AVAILABLE' as const,
        },
        {
            name: 'Luna',
            species: 'Cat',
            breed: 'Siamese',
            age: 2,
            description:
                'Luna is a graceful Siamese cat with striking blue eyes. She loves exploring and is very vocal about her opinions!',
            photoUrl: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=400',
            status: 'AVAILABLE' as const,
        },
        {
            name: 'Max',
            species: 'Dog',
            breed: 'German Shepherd',
            age: 5,
            description:
                'Max is a loyal and intelligent German Shepherd. He is well-trained, protective, and thrives with an active family.',
            photoUrl: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400',
            status: 'AVAILABLE' as const,
        },
        {
            name: 'Cleo',
            species: 'Cat',
            breed: 'Persian',
            age: 4,
            description:
                'Cleo is a regal Persian cat who expects the finest in life. She enjoys quiet environments and long grooming sessions.',
            photoUrl: 'https://images.unsplash.com/photo-1568152950566-c1bf43f4ab28?w=400',
            status: 'AVAILABLE' as const,
        },
        {
            name: 'Rocky',
            species: 'Dog',
            breed: 'Beagle',
            age: 1,
            description:
                'Rocky is a curious and energetic Beagle puppy. He follows his nose everywhere and loves meeting new friends!',
            photoUrl: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=400',
            status: 'AVAILABLE' as const,
        },
    ];

    for (const petData of pets) {
        const pet = await prisma.pet.upsert({
            where: {
                // Use a workaround since name is not unique; check by name+species+breed
                id: `seed-${petData.name.toLowerCase()}`,
            },
            update: {},
            create: {
                id: `seed-${petData.name.toLowerCase()}`,
                ...petData,
            },
        });
        console.log(`✅ Pet seeded: ${pet.name} (${pet.species} - ${pet.breed})`);
    }

    console.log('');
    console.log('🎉 Seed completed successfully!');
    console.log('');
    console.log('Admin credentials:');
    console.log('  Email:    admin@petadoption.com');
    console.log('  Password: Admin@1234');
}

main()
    .catch((error) => {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
