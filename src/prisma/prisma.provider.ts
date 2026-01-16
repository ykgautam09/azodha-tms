import { PrismaClient } from '../../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

export const PrismaProvider = {
  provide: PrismaClient,
  useFactory: () => {
    const adapter = new PrismaPg({
      url: process.env.DATABASE_URL!,
    });

    return new PrismaClient({ adapter });
  },
};
