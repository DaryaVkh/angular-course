import { Activity, Member, Notice, Preferences } from './models';

export const MOCK_MEMBERS: Member[] = [
  {
    id: 1,
    name: 'Аня Морозова',
    role: 'Дизайнер',
    capacity: 32,
    active: true,
    color: '#e8b89d',
  },
  {
    id: 2,
    name: 'Марк Волков',
    role: 'Разработчик',
    capacity: 40,
    active: true,
    color: '#b8c5ed',
  },
  {
    id: 3,
    name: 'Лена Ким',
    role: 'Разработчик',
    capacity: 36,
    active: true,
    color: '#b8d5be',
  },
  {
    id: 4,
    name: 'Илья Соколов',
    role: 'Аналитик',
    capacity: 24,
    active: true,
    color: '#e4cb98',
  },
  {
    id: 5,
    name: 'Саша Белова',
    role: 'Тестировщик',
    capacity: 32,
    active: false,
    color: '#d3bce3',
  },
];

export const MOCK_NOTICES: Notice[] = [
  {
    id: 1,
    message: 'Аня добавила прототип личного кабинета',
    category: 'task',
    read: false,
    createdAt: '2026-12-09T08:45:00Z',
  },
  {
    id: 2,
    message: 'Марк взял в работу фильтры каталога',
    category: 'task',
    read: false,
    createdAt: '2026-12-09T08:30:00Z',
  },
  {
    id: 3,
    message: 'Лена присоединилась к проекту «Команда»',
    category: 'team',
    read: false,
    createdAt: '2026-12-09T08:00:00Z',
  },
  {
    id: 4,
    message: 'Недельный отчёт готов к просмотру',
    category: 'system',
    read: true,
    createdAt: '2026-12-08T15:00:00Z',
  },
  {
    id: 5,
    message: 'Илья завершил тексты уведомлений',
    category: 'task',
    read: true,
    createdAt: '2026-12-08T12:15:00Z',
  },
];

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
