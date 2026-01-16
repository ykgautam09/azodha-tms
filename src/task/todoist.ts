import { Injectable } from '@nestjs/common';
import { TodoistApi } from '@doist/todoist-api-typescript';
import { ConfigService } from '@nestjs/config';
import { Task } from './entities/task.entity';

@Injectable()
export class TodoistService {
  api: TodoistApi;
  constructor(private readonly configService: ConfigService) {
    const token = this.configService.getOrThrow('TODOIST_API_TOKEN');
    this.api = new TodoistApi(token);
  }

  fetchTask(id: string) {
    return this.api.getTask(id);
  }
  create(task: Task) {
    return this.api.addTask({
      content: task.title,
      description: task?.description ?? undefined,
    });
  }
  update(id: string, task: Partial<Task>) {
    return this.api.updateTask(id, { content: task.title });
  }
  delete(id: string) {
    return this.api.deleteTask(id);
  }
}
