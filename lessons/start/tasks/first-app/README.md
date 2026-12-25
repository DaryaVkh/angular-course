# Первое приложение на CLI

[Условие задания](https://github.com/DaryaVkh/angular-course-start-task). Приложение лежит в `task-board/`.

## Создание и запуск

Проверил список файлов через `--dry-run`, затем выполнил ту же команду без него.

```bash
ng new task-board --style=scss --routing --ssr=false --skip-git --skip-install --defaults --interactive=false
cd task-board
npm ci
npm run ng -- serve --port 4300
```

В сгенерированном `package.json` для основных пакетов Angular записано `^20.0.0`, для CLI — `^20.0.5`. В lock-файле установлены Angular Core 20.3.36 и CLI 20.3.43. Тесты используют Jasmine и Karma с Chrome launcher.

## Генерация

| Сущность | Команда |
| --- | --- |
| Task | `ng g interface task model` |
| TaskService | `ng g service task-service` |
| TaskList | `ng g component task-list --change-detection=OnPush` |
| TaskItem | `ng g component task-item --change-detection=OnPush --inline-template --inline-style` |
| TimeAgoPipe | `ng g pipe time-ago` |

`TaskList` читает задачи из сигнала сервиса и рендерит их через `@for` с ключом `task.id`. Чекбокс вызывает `TaskService.toggle()`, а карточка показывает время создания через `timeAgo`.

## Сборка

1. `ng build` складывает браузерные файлы в `dist/task-board/browser/`. В production включён `outputHashing: "all"`, поэтому имена бандлов меняются при изменении содержимого и браузер может кэшировать версии файлов.
2. CLI показал `Initial total` **239,87 kB** (оценка передачи — **67,70 kB**).
3. `ng build --configuration development` дал **1,44 MB**. В development сохраняются карты исходников, отключена оптимизация, а имена начальных файлов идут без хешей.
4. `ng build --dry-run` вернул `Unknown argument: dry-run`. `--dry-run` поддерживают команды, запускающие схематики, например `ng generate`. У билдера сборки такой опции нет.
