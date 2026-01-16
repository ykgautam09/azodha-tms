import { PrismaService } from './prisma.service';
import { ConfigService } from '@nestjs/config';

export const PrismaProvider = {
  provide: PrismaService,
  useFactory: (configService: ConfigService) =>
    new PrismaService(configService),
  inject: [ConfigService],
};
