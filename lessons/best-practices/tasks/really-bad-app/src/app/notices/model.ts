export interface Notice {
  id: number;
  message: string;
  category: 'task' | 'team' | 'system';
  read: boolean;
  createdAt: string;
}
