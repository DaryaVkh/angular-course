import { Activity, Preferences } from './models';

export const MOCK_PREFERENCES: Preferences = {
  teamName: 'Студия хороших идей',
  displayName: 'Алексей',
  weeklyHours: 32,
  digest: true,
};

export const MOCK_ACTIVITY: Activity[] = [
  {
    id: 1,
    message: 'Аня завершила состояния пустого списка',
    createdAt: '2026-12-09T08:40:00Z',
  },
  {
    id: 2,
    message: 'Лена начала работу над карточкой участника',
    createdAt: '2026-12-09T08:20:00Z',
  },
  {
    id: 3,
    message: 'Марк обновил фильтры каталога',
    createdAt: '2026-12-09T08:00:00Z',
  },
];
