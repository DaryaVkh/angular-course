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
