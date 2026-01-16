import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PrismaService } from '../prisma/prisma.service';
import { TodoistService } from './todoist';
import { Task } from '../../generated/prisma/client';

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
      dbRecord = await this.syncTask(id, dbRecord);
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

  async syncTask(id: string, localRecord: Task) {
    // fetch remote data
    const remoteData = await this.externalTodoService.fetchTask(id);

    const remoteUpdatedAt = remoteData?.updatedAt
      ? new Date(remoteData.updatedAt)
      : null;
    const localUpdatedAt = localRecord?.updatedAt
      ? new Date(localRecord.updatedAt)
      : null;

    // assuming latest updated data is the correct record
    if (
      !remoteUpdatedAt ||
      (localUpdatedAt && localUpdatedAt >= remoteUpdatedAt)
    ) {
      const { completionStatus, lastSyncAt, ...remoteRawData } = localRecord;
      await this.externalTodoService.update(id, {
        ...remoteRawData,
        description: localRecord?.description ?? undefined,
      });
    } else {
      await this.prismaService.task.update({
        where: { id },
        data: {
          title: remoteData?.content,
          description: remoteData?.description,
          lastSyncAt: new Date(),
        },
      });
    }

    return await this.prismaService.task.findFirst({ where: { id } });
  }
}
