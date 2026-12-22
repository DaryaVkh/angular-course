export type TaskStatus = 'backlog' | 'progress' | 'done';
export type Priority = 'high' | 'normal' | 'low';

export interface Task {
  id: number;
  title: string;
  project: string;
  memberId: number;
  status: TaskStatus;
  priority: Priority;
  estimate: number;
}

export interface Member {
  id: number;
  name: string;
  role: string;
  capacity: number;
  active: boolean;
  color: string;
}

export interface Notice {
  id: number;
  message: string;
  category: 'task' | 'team' | 'system';
  read: boolean;
  createdAt: string;
}

export interface Preferences {
  teamName: string;
  displayName: string;
  weeklyHours: number;
  digest: boolean;
}

export interface Activity {
  id: number;
  message: string;
  createdAt: string;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'В планах',
  progress: 'В работе',
  done: 'Готово',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Высокий',
  normal: 'Обычный',
  low: 'Низкий',
};
