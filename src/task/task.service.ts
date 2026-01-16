import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PrismaService } from '../prisma/prisma.service';
import { TodoistService } from './todoist';

@Injectable()
export class TaskService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly externalTodoService: TodoistService,
  ) {}
  async create(createTaskDto: CreateTaskDto) {
    const rawTask = {
      ...createTaskDto,
      createdAt: new Date(),
      lastSyncAt: new Date(),
    };

    await this.externalTodoService.create(rawTask);
    const task = await this.prismaService.task.create({ data: rawTask });
    return task;
  }

  findAll() {
    return this.prismaService.task.findMany();
  }

  async findOne(id: string) {
    let dbRecord = await this.prismaService.task.findFirst({ where: { id } });

    if (dbRecord && dbRecord?.lastSyncAt != dbRecord?.updatedAt) {
      dbRecord = await this.syncRecord(id);
    }

    return dbRecord;
  }

  update(id: string, updateTaskDto: UpdateTaskDto) {
    return this.prismaService.task.update({
      where: { id },
      data: updateTaskDto,
    });
  }

  async remove(id: string) {
    const task = await this.prismaService.task.delete({ where: { id } });
    await this.externalTodoService.delete(id);
    return task;
  }

  async syncRecord(id: string) {
    const local = await this.prismaService.task.findFirst({ where: { id } });
    const remote = await this.externalTodoService.fetchTask(id);

    if (!local && remote) {
      await this.create({
        title: remote.content,
        description: remote?.description,
      });
    }

    if (local && !remote) {
      await this.externalTodoService.create({
        title: local.title,
        description: local.description ?? undefined,
      });
    }

    const remoteUpdatedAt = remote?.updatedAt
      ? new Date(remote.updatedAt)
      : null;
    const localUpdatedAt = local?.updatedAt ? new Date(local.updatedAt) : null;

    // assuming latest updated data is the correct record
    if (
      !remoteUpdatedAt ||
      (localUpdatedAt && localUpdatedAt >= remoteUpdatedAt)
    ) {
      await this.externalTodoService.update(id, {
        title: local?.title,
        description: local?.description ?? undefined,
      });
    } else {
      await this.prismaService.task.update({
        where: { id },
        data: {
          title: remote?.content,
          description: remote?.description,
          lastSyncAt: new Date(),
        },
      });
    }
    return await this.prismaService.task.findFirst({ where: { id } });
  }

  async syncLocalRecords() {
    try {
      const ids = await this.prismaService.$queryRaw<
        { id: string }[]
      >`SELECT id FROM "Task" WHERE "updatedAt" IS DISTINCT FROM "lastSyncedAt"`;

      const validIds = ids.map((id) => id?.id);
      for (const id of validIds) {
        await this.syncRecord(id);
      }

      // update last sync date in local records
      await this.prismaService.task.updateMany({
        data: { lastSyncAt: new Date() },
        where: { id: { in: validIds } },
      });
    } catch (e) {
      console.log('error occured', e);
    }
  }
}
