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
