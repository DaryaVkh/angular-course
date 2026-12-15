export interface Task {
  id: number;
  title: string;
  project: string;
  memberId: number;
  status: TaskStatus;
  priority: Priority;
  estimate: number;
}

export type TaskStatus = 'backlog' | 'progress' | 'done';

export type Priority = 'high' | 'normal' | 'low';

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Высокий',
  normal: 'Обычный',
  low: 'Низкий',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'В планах',
  progress: 'В работе',
  done: 'Готово',
};
