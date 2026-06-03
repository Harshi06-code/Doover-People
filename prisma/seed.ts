import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      permissions: 'ALL',
    },
  });

  const artistRole = await prisma.role.upsert({
    where: { name: 'ARTIST' },
    update: {},
    create: {
      name: 'ARTIST',
      permissions: 'LIMITED',
    },
  });

  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@dooverpeople.com' },
    update: {
      name: 'Studio Admin',
      roleId: adminRole.id,
      password: hashedPassword,
      emailVerified: new Date(),
    },
    create: {
      name: 'Studio Admin',
      email: 'admin@dooverpeople.com',
      password: hashedPassword,
      roleId: adminRole.id,
      emailVerified: new Date(),
    },
  });

  console.log('Seed complete: admin@dooverpeople.com / Admin@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
