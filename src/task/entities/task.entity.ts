export class Task {
  id?: string;
  title: string;
  description?: string;
  completionStatus?: string;
  createdAt: Date;
  updatedAt?: Date;
  lastSyncAt?: Date;
}
