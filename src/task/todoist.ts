import { Injectable } from '@nestjs/common';
import { TodoistApi } from '@doist/todoist-api-typescript';
import { ConfigService } from '@nestjs/config';
import { Task } from './entities/task.entity';
import { RetryOptions, sleep } from './task.interface';

@Injectable()
export class TodoistService {
  private readonly api: TodoistApi;
  constructor(private readonly configService: ConfigService) {
    const token = this.configService.getOrThrow('TODOIST_API_TOKEN');
    this.api = new TodoistApi(token);
  }

  fetchTask(id: string) {
    return this.retryWithExponentialBackoff(() => this.api.getTask(id), {
      retries: 3,
    });
  }

  create(task: { title: string; description?: string }) {
    return this.retryWithExponentialBackoff(
      () =>
        this.api.addTask({
          content: task.title,
          description: task?.description ?? undefined,
        }),
      { retries: 3 },
    );
  }

  update(id: string, task: Partial<Task>) {
    return this.retryWithExponentialBackoff(
      () => this.api.updateTask(id, { content: task.title }),
      { retries: 3 },
    );
  }

  delete(id: string) {
    return this.retryWithExponentialBackoff(() => this.api.deleteTask(id), {
      retries: 3,
    });
  }

  private async retryWithExponentialBackoff<T>(
    fn: () => Promise<T>,
    {
      retries,
      baseDelayMs = 200,
      maxDelayMs = 5_000,
      jitter = true,
      shouldRetry = () => true,
    }: RetryOptions,
  ) {
    let attempt = 0;

    while (true) {
      try {
        return await fn();
      } catch (error) {
        attempt++;

        if (attempt > retries || !shouldRetry(error)) {
          throw error;
        }

        const exponentialDelay = Math.min(
          baseDelayMs * 2 ** (attempt - 1),
          maxDelayMs,
        );
        const delay = jitter
          ? Math.random() * exponentialDelay
          : exponentialDelay;
        await sleep(delay);
      }
    }
  }
}
