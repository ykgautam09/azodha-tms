import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { TodoistService } from './todoist';

@Module({
  controllers: [TaskController],
  providers: [TaskService, TodoistService],
})
export class TaskModule {}
