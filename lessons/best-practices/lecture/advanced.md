# Angular Best Practices — Advanced

**Для разработчиков, которые уже применяют практики из Basic и хотят понимать, почему Angular работает именно так.**  
Синтаксис ориентирован на standalone + zoneless + OnPush. API, появившиеся или стабилизированные в v22/v22.2, отмечены отдельно. Внутренние структуры описаны как модель для диагностики, а не как публичный контракт. Фрагменты кода независимы, часть импортов и прикладных типов опущена.

## 1. Change detection под капотом: view, а не только component

Angular компилирует template в инструкции создания и обновления view. В Ivy-подобном runtime используются внутренние структуры:

| Термин | Ментальная модель |
|---|---|
| `TView` | Общие метаданные и инструкции для данного шаблона, переиспользуются экземплярами |
| `LView` | Runtime-состояние отдельной view: bindings, ссылки на DOM, контекст, flags |
| Component view | View, соответствующая шаблону компонента |
| Embedded view | View, созданная для `@if`, `@for`, `ng-template` и подобных конструкций |
| Dirty / traversal flags | Помогают runtime найти views, нуждающиеся в обновлении, и пройти к ним |

Упрощенная последовательность:

```text
Изменение состояния
    ↓
Уведомление Angular (signal, event, markForCheck, setInput…)
    ↓
Scheduler планирует synchronization (может объединить уведомления)
    ↓
Обход view tree: найти views, которые нужно проверить
    ↓
Выполнить template update instructions и сравнить binding values
    ↓
Обновить изменившиеся DOM bindings, создать/удалить views при необходимости
    ↓
Post-render callbacks
```

Это не Virtual DOM diff всего приложения. При обновлении bindings Angular обычно сравнивает значения, сохраненные в runtime slots. Проверка view не означает перерисовку всего DOM. Точные внутренние flags, фазы и обход зависят от релиза; не обращайтесь к `LView`, `TView`, `ɵ…` из production-кода.

### 1.1. Scheduling ≠ traversal ≠ DOM update

OnPush в v22 включен по умолчанию; `Eager` — прежняя `Default`-стратегия. Zoneless с v21 по умолчанию. Эти механизмы ортогональны.

Представим дерево:

```text
App (OnPush)
├── Header (OnPush)
└── Orders (OnPush)
    ├── Toolbar (OnPush)
    └── OrderList (OnPush)
```

| Сценарий | Что ожидается |
|---|---|
| Angular click внутри OrderList | Проверяются соответствующие views и путь через предков; чистые независимые OnPush-ветки могут быть пропущены |
| Signal прочитан только в шаблоне OrderList и изменился | Angular находит подписанную view; проход через предков не обязательно означает выполнение их шаблонов |
| Orders передал OrderList новый input через binding | Child будет проверен, если родительский binding обработан |
| Объект input мутирован без смены ссылки | Сам по себе не уведомляет OnPush-child; результат зависит от других триггеров |
| Обычное поле изменилось в callback вне Angular bindings | Zoneless не гарантирует никакого обновления, пока не поступит уведомление |
| View отсоединена через `detach()` | Не участвует в обычных автоматических проверках, даже если dirty |

Не обещайте, что signals обновляют ровно один DOM node без проверки view. Реактивность помогает локализовать affected views, а template instructions внутри них по-прежнему проверяют bindings.

### 1.2. ChangeDetectorRef: разные контракты

| Метод | Семантика | Когда нужен |
|---|---|---|
| `markForCheck()` | Пометить view для будущей проверки и уведомить scheduler | Императивные callbacks, bridge с обычными полями |
| `detectChanges()` | Синхронно проверить эту view и подходящих потомков | Контролируемая локальная проверка, detached view |
| `detach()` | Исключить view из обычного обхода | Редкая измеренная оптимизация высокочастотного экрана |
| `reattach()` | Вернуть view в обычное дерево проверок | Возвращение к обычному режиму |

```ts
// Только для измеренного bottleneck: обновлять тяжелую панель 4 раза/сек.
export class MetricsPanel {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.cdr.detach();
    const timer = setInterval(() => this.cdr.detectChanges(), 250);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }
}
```

При detach интерфейс может устаревать и не отражать ввод пользователя вовремя. Не применяйте такой подход по всему приложению. Предпочтительнее сначала уменьшить частоту входных обновлений, количество views и стоимость шаблонов.

### 1.3. Миграция с Zone.js на zoneless

1. Проверьте `provideZoneChangeDetection()` и `zone.js`, включая test polyfills. В v21+ zoneless — default.
2. Найдите обычные поля, изменяемые в ручных RxJS subscriptions, Promise/timer callbacks, observers и сторонних библиотеках. Перейдите на signal/AsyncPipe либо уведомляйте `markForCheck()`.
3. Проверьте программные `setValue`, `patchValue`, `FormArray.push` в Reactive Forms: они не гарантируют Angular scheduling. Свяжите form events с notifications.
4. Удалите зависимость от `NgZone.onStable`, `onMicrotaskEmpty`, `onUnstable`, `isStable`: для zoneless эти механизмы не подходят. Используйте render callbacks, observers, `ApplicationRef.whenStable()` — по назначению, не как взаимозаменяемые API.
5. В SSR сообщайте Angular о собственных async tasks через `PendingTasks`; в тестах не маскируйте пропущенные уведомления ручным `detectChanges()`.

`NgZone.runOutsideAngular()` полезен именно в zone-based приложениях, если события сторонней библиотеки создают лишние global checks. Регистрацию listeners/таймеров выполните вне зоны, возвращайтесь в Angular только при значимом обновлении. В zoneless этот подход сам по себе ничего не оптимизирует.

```ts
// Legacy zone-based app: pointer events нужны библиотеке, но не Angular UI.
this.zone.runOutsideAngular(() => {
  const dispose = externalLibrary.start(element, value => {
    if (value !== this.lastValue()) {
      this.zone.run(() => this.lastValue.set(value));
    }
  });
  this.destroyRef.onDestroy(dispose);
});
```

Не принуждайте библиотеку-контейнер использовать OnPush, если она динамически размещает пользовательские Eager-компоненты, зависящие от Zone.js. Для новых signal-based интеграций корректные notifications предпочтительнее.

## 2. Lifecycle и NG0100: причины, а не workaround

`ExpressionChangedAfterItHasBeenCheckedError` — в dev mode дополнительная проверка обнаружила, что уже проверенный binding изменился в рамках одного цикла проверки. Частый случай: ребенок меняет состояние родителя при своем `ngAfterViewInit`, а родитель уже проверен.

```ts
// Плохо: derived state записывается поздно и может менять уже проверенные bindings.
ngAfterViewInit() {
  this.parentStore.setTitle(this.title());
}

// Лучше: владелец состояния сам вычисляет значение в правильном месте.
readonly title = computed(() => this.selectedOrder()?.title ?? 'Заказы');
```

| Антипаттерн | Решение |
|---|---|
| `setTimeout(() => ...)` только для устранения NG0100 | Найти источник истины и убрать позднюю мутацию |
| `detectChanges()` в каждом `ngAfterViewChecked` | Исправить data flow; не порождать повторные циклы |
| Синхронное чтение DOM в `computed` | DOM не является signal dependency; использовать render callback/observer |
| Читать `viewChild.required()` до существования view | Отложить чтение до готовности view; optional query для условного DOM |

### Render phases: не смешивать layout reads и writes

```ts
readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
readonly height = signal(0);

constructor() {
  afterNextRender({
    write: () => {
      const el = this.panel().nativeElement;
      el.style.padding = '16px';
      return el;
    },
    read: el => this.height.set(el.getBoundingClientRect().height),
  });
}
```

`afterNextRender` выполняется на клиенте после рендера; `afterRenderEffect` — реактивно, когда меняются отслеживаемые зависимости. Разделение `write` и `read` позволяет Angular группировать операции и уменьшать forced layout. Не регистрируйте render callback заново на каждый check. При изменениях размеров в будущем используйте `ResizeObserver` с cleanup. Render callbacks не гарантируют, что любой компонент уже гидратирован; DOM-интеграции проверяйте отдельно при SSR.

## 3. Signal graph: динамические зависимости, equality и эффекты

`computed` ленивый и мемоизированный: он вычисляет значение при необходимости, кеширует результат, а при изменении отслеживаемых зависимостей становится stale. Зависимости определяются реально выполненными чтениями, а не всеми упомянутыми signals.

```ts
readonly expanded = signal(false);
readonly orders = signal<Order[]>([]);
readonly summary = computed(() => {
  if (!this.expanded()) return null;
  return calculateSummary(this.orders());
});
```

Пока `expanded() === false`, `orders()` не читается и не является активной зависимостью `summary`. После следующего вычисления зависимости могут измениться.

### Equality и гранулярность

По умолчанию signals сравнивают значения через `Object.is`. Кастомная equality может уменьшить invalidation, но глубокое сравнение само стоит времени и может скрыть нужные изменения. Не ставьте `equal: deepEqual` повсеместно.

Один `signal({ ...весь feature state })` инвалидирует потребителей при изменении любой его части. Для большого часто меняющегося состояния выделяйте отдельные signals/селекторы (`computed`) по реальным зависимостям. Не делайте отдельный signal на каждую ячейку без профилирования.

`untracked` исключает incidental reads из reactive graph:

```ts
effect(() => {
  const id = this.selectedId();
  untracked(() => this.analytics.logSelection(id, this.locale()));
});
```

Теперь смена locale сама не запускает этот effect. `untracked` — не способ исправить циклическую модель состояния. Reactive context синхронный: чтения после `await` не становятся зависимостями первоначального вычисления. Не используйте `computed(async () => ...)` как полноценную модель асинхронных данных.

### linkedSignal: ручной выбор, связанный с источником

```ts
readonly available = signal<readonly Order[]>([]);
readonly selectedId = linkedSignal<readonly Order[], string | null>({
  source: this.available,
  computation: (orders, previous) => {
    const old = previous?.value;
    return old != null && orders.some(order => order.id === old)
      ? old
      : orders[0]?.id ?? null;
  },
});

select(id: string) { this.selectedId.set(id); }
```

При обновлении списка сохраняется валидный выбор, иначе выбирается fallback. Это лучше двух signals и effect, который постоянно сбрасывает ручное значение.

### Component effects / root effects

| Вид | Когда выполняется в v22 | Lifetime |
|---|---|---|
| View/component effect | В процессе synchronization, до проверки связанного компонента | Связан с component/directive context |
| Root effect | В начале synchronization, до проверки компонентов | Root/application context |
| `afterRenderEffect` | После рендера DOM, на клиенте | Контекст регистрации |

Тайминг изменялся между версиями. Не полагайтесь на effect как на синхронную реакцию на каждую запись.

```ts
effect(onCleanup => {
  const id = this.selectedId();
  const timeout = setTimeout(() => this.analytics.track(id), 500);
  onCleanup(() => clearTimeout(timeout));
});
```

`onCleanup` вызывается и перед новым запуском effect, и при уничтожении. `manualCleanup: true` требует явного `EffectRef.destroy()`. Не сохраняйте derived state в effect; не создавайте подписки внутри effect без cleanup и понимания повторных запусков.

## 4. RxJS interop: ownership, cancellation и кеширование

### 4.1. Мосты не взаимозаменяемы

| API | Семантика |
|---|---|
| `AsyncPipe` | Подписка существует, пока существует view; смена Observable — смена подписки |
| `toSignal` | Eager subscription при создании; последняя эмиссия читается синхронно как signal |
| `toObservable` | Effect + replay последнего значения; дальнейшие эмиссии асинхронные после стабилизации signal |
| `takeUntilDestroyed` | Завершение цепочки при destruction выбранного контекста |

```ts
const query = signal('');
const query$ = toObservable(query); // один раз в injection context
query.set('a');
query.set('ab');
query.set('abc');
// Не гарантируется три эмиссии; после стабилизации обычно только 'abc'.
```

Для событий, каждое из которых важно (например команды, которые нельзя потерять), используйте Observable/event API, а не signal → toObservable как event queue.

`toSignal` без `initialValue` имеет тип `T | undefined`; `requireSync: true` проверяет синхронную первую эмиссию. `manualCleanup` отключает автоматическую отписку `toSignal` и имеет смысл для естественно завершающегося потока. `toSignal` не предоставляет ручной Subscription для последующей отписки.

### 4.2. Lifetime через DI: где расположить teardown

```ts
// root service возвращает поток, но не навязывает время жизни caller.
@Injectable({ providedIn: 'root' })
export class OrderFeed {
  watch(id: string): Observable<Order> { return this.socket.watch(id); }
}

// component выбирает собственный lifetime
private readonly destroyRef = inject(DestroyRef);
private readonly feed = inject(OrderFeed);

ngOnInit() {
  this.route.paramMap.pipe(
    map(params => params.get('id')!),
    distinctUntilChanged(),
    switchMap(id => this.feed.watch(id)),
    takeUntilDestroyed(this.destroyRef),
  ).subscribe(order => this.order.set(order));
}
```

Здесь id обязателен по route config; если он необязателен, обработайте `null`. Если компонент переиспользуется для другого id, `switchMap` отменяет предыдущую подписку. При уничтожении завершается вся цепочка, включая inner. Сам socket должен корректно реализовывать teardown источника; `unsubscribe()` не волшебным образом закрывает произвольный ресурс.

Если imperative callback принадлежит не компоненту, а сервису, размещенному в `Route.providers`, `DestroyRef` этого сервиса связан с route injector, который может пережить навигацию. Для lifetime конкретного consumer передавайте его `DestroyRef` или позволяйте caller подписаться самостоятельно.

### 4.3. shareReplay: не cache по умолчанию

```ts
// Общий поток обновлений каталога с явной invalidation.
private readonly refresh$ = new Subject<void>();
readonly orders$ = this.refresh$.pipe(
  startWith(undefined),
  switchMap(() => this.http.get<Order[]>('/api/orders')),
  shareReplay({ bufferSize: 1, refCount: true }),
);
refresh() { this.refresh$.next(); }
```

При нуле consumers бесконечный upstream отключится (при обычной семантике `shareReplay` RxJS); после новой подписки выше снова сработает `startWith`. Для однократного завершившегося HTTP `refCount: true` **не означает**, что replay cache автоматически очистится после последнего unsubscribe. В root service такой кеш может остаться на весь lifetime приложения.

Различайте in-flight deduplication, кеш завершившегося результата, TTL и invalidation после mutation/logout. Для приведенного refresh-потока продумайте recovery: необработанная HTTP-ошибка завершит текущие подписки; для UI лучше моделировать error state внутри `switchMap`.

## 5. Async signals: resource, rxResource, httpResource (stable v22)

| API | Выбор |
|---|---|
| `resource` | Promise/async loader + `AbortSignal` |
| `rxResource` | Loader возвращает Observable; удобно для существующего RxJS API |
| `httpResource` | Реактивное HTTP-чтение поверх Angular HttpClient, включая interceptors |
| HttpClient + RxJS | Явные команды/мутации, сложная orchestration, полное управление потоком |

```ts
// signal-based read, v22+
readonly userId = input.required<string>();
readonly user = httpResource<User>(() =>
  `/api/users/${encodeURIComponent(this.userId())}`,
);
```

```html
@if (user.hasValue()) {
  <app-user-details [user]="user.value()" />
} @else if (user.error()) {
  <p>Не удалось загрузить пользователя</p>
  <button type="button" (click)="user.reload()">Повторить</button>
} @else if (user.isLoading()) {
  <p>Загрузка…</p>
}
```

`hasValue()` важен: чтение `value()` ресурса в состоянии ошибки выбрасывает ошибку. `httpResource` начинает запрос без ручной подписки, при изменении реактивных параметров отменяет предыдущий. Не передавайте каждое нажатие клавиши прямо в resource, если нужен debounce; используйте debounced signal из RxJS или соответствующее API вашей версии.

```ts
readonly id = signal<string | undefined>(undefined);
readonly order = resource({
  params: () => this.id(), // undefined -> idle, loader не выполняется
  loader: async ({ params: id, abortSignal }) => {
    const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
      signal: abortSignal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as Order;
  },
});
```

Это пример браузерного `fetch`; в SSR relative URL и обработка credentials требуют адаптации. `fetch` напрямую не использует Angular interceptors/HTTP transfer cache, поэтому для Angular HTTP обычно лучше `httpResource` или `rxResource` + HttpClient. `resource` предназначен для чтений, не для mutations: смена параметров или destroy могут отменить loader. Не обещайте rollback на сервере.

## 6. DI: два дерева, injection context и provider contracts

Для компонента Angular сначала ищет token в `ElementInjector` и его логических предках, затем в соответствующей цепочке `EnvironmentInjector`.

```text
ElementInjector                           EnvironmentInjector
  OrderEditor                              Route injector (orders)
       ↑                                       ↑
  OrdersPage                               Root app injector
       ↑                                       ↑
  App                                      Platform / NullInjector
```

Это не одно и то же дерево DOM. Проецируемое content/view и место объявления влияют на доступность providers.

| Настройка inject | Назначение |
|---|---|
| `{ optional: true }` | Вернуть null, если token отсутствует |
| `{ self: true }` | Искать в текущем injector, не подниматься к предкам |
| `{ skipSelf: true }` | Начать поиск с родительского injector |
| `{ host: true }` | Ограничить поиск границей host (для element DI) |

```ts
const parent = inject(EditorContext, { skipSelf: true, optional: true });
```

`providers` видны собственной view и projected content с учетом правил DI; `viewProviders` скрыты от projected content. `ng-content` не переносит автоматически место объявления в новый injector.

### 6.1. useExisting против useClass

```ts
export const ORDER_READER = new InjectionToken<OrderReader>('ORDER_READER');

providers: [
  OrdersApi,
  { provide: ORDER_READER, useExisting: OrdersApi },
]
```

`useExisting` — alias того же объекта. `useClass: OrdersApi` под вторым токеном создаст отдельный экземпляр при разрешении этого токена. Это критично для stateful services, CVA и адаптеров. `multi: true` собирает несколько значений одного токена в массив в рамках injector; не предполагайте автоматическое объединение multi-providers через всю иерархию.

### 6.2. Injection context синхронный

```ts
private readonly injector = inject(Injector);

runLater() {
  runInInjectionContext(this.injector, () => {
    const api = inject(OrdersApi); // OK
    void api.refresh();
  });
}
```

`runInInjectionContext` не превращает весь async callback в DI-контекст: после `await` `inject()` снова может дать `NG0203`. Получайте зависимости до `await`. Не передавайте Injector везде как service locator: обычная DI проще для тестов и анализа зависимостей.

### 6.3. Feature store с предсказуемым lifetime

```ts
@Injectable()
export class EditorStore {
  private readonly _draft = signal<OrderDraft | null>(null);
  readonly draft = this._draft.asReadonly();
  readonly isDirty = signal(false);

  setDraft(draft: OrderDraft) {
    this._draft.set(draft);
    this.isDirty.set(true);
  }
}

@Component({
  selector: 'app-editor',
  providers: [EditorStore],
  templateUrl: './editor.html',
})
export class Editor {
  protected readonly store = inject(EditorStore);
}
```

Два editor instances — два stores. Root scope оправдан для app session; route scope — для feature-wide контекста, который не обязательно сбрасывается при выходе. Не используйте root store для всех временных форм и модалок.

Для library/config API удобно предоставлять `provideFeature(config): EnvironmentProviders` через `makeEnvironmentProviders([...])`. Это помогает не смешивать app-level providers с component providers. `providedIn: 'root'` делает сервис пригодным для tree shaking, но не гарантирует отдельный lazy chunk: решают статические импорты и usage graph.

### 6.4. injectAsync — ленивая загрузка сервиса (stable v22)

```ts
// report-exporter.ts: @Injectable({ providedIn: 'root' })
private readonly getExporter = injectAsync(() =>
  import('./report-exporter').then(m => m.ReportExporter),
);

async export() {
  const exporter = await this.getExporter();
  await exporter.export(this.orders());
}
```

`injectAsync` возвращает функцию, которая асинхронно загружает token и разрешает его через DI. Сервис должен быть auto-provided; тяжелый spreadsheet/chart engine не должен параллельно импортироваться eager-кодом. Обрабатывайте ошибки загрузки и pending state. Не заменяйте обычную DI на `injectAsync` для каждого маленького сервиса.

## 7. Router advanced: preloading, guards, reuse и инжекторы

### 7.1. Preloading — управлять waterfall, а не грузить всё

```ts
@Injectable({ providedIn: 'root' })
export class SelectivePreloading implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    return route.data?.['preload'] === true ? load() : of(null);
  }
}

// app.config.ts
provideRouter(routes, withPreloading(SelectivePreloading))
// route data: { preload: true }
```

Preloading не означает активацию route и не заменяет авторизацию. `canMatch` нельзя считать запретом скачивания bundle. Если используется `PreloadAllModules`, учитывайте lazy components, сетевой бюджет и конкуренцию с полезными запросами. Проверьте cold navigation и повторную навигацию отдельно.

`loadComponent` и `loadChildren` исполняются в injection context route; это позволяет выбирать реализацию по feature flags. Выбранная lazy конфигурация/компонент может быть кеширована Router — не используйте loader как реактивный switch, который обязан заново выполняться при каждом изменении флага. Для выбора маршрута предпочтительнее `canMatch` и альтернативные route definitions.

### 7.2. Resolvers, guards, route params

- Guards должны возвращать одно решение, а не запускать собственную навигацию. Несколько async guards в одном массиве могут работать конкурентно; не рассчитывайте на последовательные side effects.
- `runGuardsAndResolvers` управляет повторными вызовами для неизмененной route config. По умолчанию изменения path/path params инициируют повтор; изменения только query params — обычно нет. Для зависимостей от query используйте подходящую политику, например `'paramsOrQueryParamsChange'`.
- Resolver блокирует навигацию до получения данных; используйте `withNavigationErrorHandler()` либо соответствующую обработку `NavigationError`. Не возвращайте бесконечно молчащий поток и не делайте независимые resolvers зависимыми от побочных эффектов друг друга.
- Используйте `withComponentInputBinding()` и signal inputs для реактивной связи route с компонентом. При совпадении ключей query, params, static data, resolved data приоритет имеет более специфичный источник (resolved data — последний). Отсутствующий ключ может установить `undefined`, поэтому required input — только для гарантированных параметров.

### 7.3. Route reuse не равен destroy

Базовая стратегия сохраняет экземпляр компонента при одинаковой route config (например `/order/1` → `/order/2`). Поэтому `ngOnInit` — не lifecycle нового id. Реагируйте на `paramMap`, signal input или resolver data.

Custom `RouteReuseStrategy` может сохранять целое поддерево views через `DetachedRouteHandle`. При detach компонент **не уничтожен**, `ngOnDestroy`, `DestroyRef` и `takeUntilDestroyed` не срабатывают. Polling, timers, WebSocket могут продолжать работать у скрытой вкладки. Если стратегия нужна, добавьте:

- ограниченный cache и eviction policy;
- pause/resume для ресурсов, которым требуется активная view;
- сброс при logout, смене tenant и несовместимой route config;
- явное уничтожение удаляемых handles (а не только `Map.delete`).

В Angular **v22.2+** есть публичный `destroyDetachedRouteHandle(handle)`:

```ts
const handle = this.handles.get(key);
if (handle) {
  destroyDetachedRouteHandle(handle);
  this.handles.delete(key);
}
```

Также в v22.2+ появился opt-in `withAutoCleanupInjectors()`:

```ts
provideRouter(routes, withAutoCleanupInjectors())
```

Он позволяет уничтожать неиспользуемые route `EnvironmentInjector`. Для кастомной стратегии проверьте `shouldDestroyInjector` и `retrieveStoredRouteHandles`; нельзя уничтожить injector, который потребуется при reattach. Старые версии не имеют этого публичного API: безопаснее отказаться от агрессивного reuse либо хранить данные, а не целые views. Не обращайтесь к приватным полям `DetachedRouteHandle`.

## 8. Views, content projection и динамические компоненты

| API | Когда нужен |
|---|---|
| `ng-content` | Статическая projection API; содержимое объявляется родителем |
| `TemplateRef` + `NgTemplateOutlet` | Управляемая инстанциация template fragment, контекст и optional injector |
| `NgComponentOutlet` | Динамический тип компонента в шаблоне |
| `ViewContainerRef.createComponent` | Программное создание в существующем view tree |
| `createComponent` + `ApplicationRef.attachView` | Независимая host view, например внешний overlay; lifecycle вручную |

`ng-content` нельзя превратить в ленивую инстанциацию простым `@if` вокруг него: Angular создает projected content независимо от отображения placeholder. Если контент должен создаваться по требованию, передайте `ng-template` и создайте embedded view только при необходимости. Контекст DI и bindings template определяется местом объявления, если явно не передан другой injector.

```ts
// template: <ng-container #outlet />
readonly outlet = viewChild.required('outlet', { read: ViewContainerRef });

show(order: Order) {
  this.outlet().clear(); // уничтожает прежние contained views
  const ref = this.outlet().createComponent(OrderCard);
  ref.setInput('order', order); // корректный input/CD contract
  ref.instance.selected.subscribe(id => this.open(id));
}
```

Для современного API `output()` Angular очищает программные подписки при уничтожении соответствующего компонента; не переносите это правило автоматически на произвольные RxJS Observables или legacy EventEmitter. `clear()`/`remove()` уничтожают view, `detach()` оставляет живой для reuse.

При standalone `createComponent()` вне контейнера сами обеспечьте `EnvironmentInjector`, host DOM, `attachView`, затем `detachView`, `ref.destroy()` и удаление host. Для сложных overlay лучше Angular CDK Overlay/Portal: они решают управление portal, позиционирование и disposal.

Host directives через `hostDirectives` — способ скомпоновать поведение без наследования. Inputs/outputs host directive не экспортируются автоматически: укажите публичные bindings явно. Для template-bound reusable behavior директива обычно лучше base class, скрывающего DI и lifecycle.

## 9. HTTP advanced: interceptor chain и feature-specific client

`provideHttpClient()` в child injector может создать новый HTTP pipeline, который не использует родительские interceptors. Чтобы добавить feature interceptor и затем делегировать запрос в parent pipeline, используйте `withRequestsMadeViaParent()`.

```ts
// внутри lazy orders.routes.ts
export const ORDERS_ROUTES: Routes = [{
  path: '',
  providers: [
    provideHttpClient(
      withInterceptors([ordersInterceptor]),
      withRequestsMadeViaParent(),
    ),
    OrdersFeatureApi, // он должен получить HttpClient из feature injector
  ],
  component: OrdersPage,
}];
```

Root `OrdersApi`, созданный в root injector, продолжит использовать root HttpClient, даже если его запрос вызван из lazy component. Место создания сервиса имеет значение.

`HttpContextToken` позволяет задавать per-request policy без искусственных заголовков:

```ts
export const SKIP_CACHE = new HttpContextToken<boolean>(() => false);

// caller
this.http.get<Order[]>('/api/orders', {
  context: new HttpContext().set(SKIP_CACHE, true),
});

// interceptor
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_CACHE)) return next(req);
  // здесь применить реальную политику кеширования чтений
  return next(req);
};
```

`HttpContext` изменяемый и может сохранять состояние при retry. Request/headers иммутабельны на уровне API, но body не защищен от глубокой мутации: interceptor должен быть идемпотентен при повторном прохождении. Не применяйте retry всех запросов автоматически; не добавляйте credentials к arbitrary external URL. Для refresh auth используйте shared in-flight refresh и защиту от рекурсии через context, а не независимый refresh в каждом 401.

В Angular 22 FetchBackend используется по умолчанию; если нужен upload progress, проверьте `withXhr()` и подходящие progress options вашей версии. Для SSR предпочтителен fetch, а крупные загрузки не следует выполнять во время server render.

## 10. Forms advanced: CVA, zoneless и signal controls

Для Reactive Forms custom UI-компонент реализует `ControlValueAccessor`. Контракт важнее конкретного UI:

| Метод | Направление |
|---|---|
| `writeValue` | Form → UI; не вызывает `onChange` |
| `registerOnChange` | Сохранить callback для UI → Form |
| `registerOnTouched` | Сохранить callback touch (обычно blur) |
| `setDisabledState` | Синхронизировать disabled state с UI |

```ts
@Component({
  selector: 'app-text-control',
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => TextControl),
    multi: true,
  }],
  template: `
    <input #field [value]="value()" [disabled]="disabled()"
           (input)="edit(field.value)"
           (blur)="touch()" />
  `,
})
export class TextControl implements ControlValueAccessor {
  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null) { this.value.set(value ?? ''); }
  registerOnChange(fn: (value: string) => void) { this.onChange = fn; }
  registerOnTouched(fn: () => void) { this.onTouched = fn; }
  setDisabledState(disabled: boolean) { this.disabled.set(disabled); }

  protected edit(value: string) {
    this.value.set(value);
    this.onChange(value);
  }
  protected touch() { this.onTouched(); }
}
```

Главное: `writeValue()` не вызывает `onChange()` — иначе feedback loop и дублирование `valueChanges`. Signals обеспечивают notification даже при программном изменении формы. Для обычных полей CVA потребуется `markForCheck()` при `writeValue` / `setDisabledState`.

`FormControl.valueChanges` может эмитить до обновления агрегированного parent value. Для полной группы подписывайтесь на parent `valueChanges` / `events`; не читайте `form.value` из child subscription, ожидая гарантированно свежий результат. Используйте `FormArray`/`FormRecord` по структуре модели, не подменяйте controls объектами.

### Signal Forms custom control (v22+)

```ts
@Component({
  selector: 'app-simple-field',
  template: `
    <input #field [value]="value()" [disabled]="disabled()"
           (input)="value.set(field.value)" (blur)="touched.set(true)" />
  `,
})
export class SimpleField implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly touched = model(false);
}
```

`FormValueControl` импортируется из `@angular/forms/signals`; связывается через `[formField]`. Для checkbox-like controls предусмотрен `FormCheckboxControl`. Валидаторы определяйте в schema, а control пусть отображает ошибки/disabled/required state. Не синхронизируйте каждое поле одновременно в Reactive Form и signal form; мигрируйте по осмысленным границам.

## 11. SSR / SSG / CSR и hydration

Выбирайте `RenderMode` на уровне маршрута, а не «SSR для всех»:

```ts
// app.routes.server.ts
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'articles/:slug', renderMode: RenderMode.Server },
  { path: 'account/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
```

| Режим | Подходит |
|---|---|
| `Prerender` | Известный заранее контент; параметризованные routes требуют `getPrerenderParams` / fallback policy |
| `Server` | Динамический HTML, который нужно рендерить на запрос |
| `Client` | Страницы, где SSR не приносит существенной пользы или невозможен |

`provideServerRendering(withRoutes(serverRoutes))` — настройка из `@angular/ssr` в server config; `provideClientHydration()` должен присутствовать в соответствующих server/client bootstrap configurations (обычно в общей app config).

### 11.1. Hydration invariants

Angular пытается переиспользовать server DOM, а не строить всё заново. Для этого server и первый client render должны совпадать по структуре.

- Не используйте `@if (isPlatformBrowser(...))` для вывода принципиально разного начального DOM на сервере/клиенте. Для браузерных эффектов — `afterNextRender` и platform-specific providers.
- Не стройте начальный template на `Math.random()`, текущем времени или locale/timezone, которые различаются между средами, без общей переданной модели.
- Не изменяйте DOM через стороннюю библиотеку до завершения соответствующей hydration. Сохраняйте Angular comment anchors, whitespace согласно конфигурации и валидный HTML (например корректный `tbody`).
- `ngSkipHydration` на component host — временный escape hatch для несовместимого subtree, а не глобальный фикс `NG0500`.

### 11.2. HTTP transfer cache / TransferState

`provideClientHydration()` активирует HTTP transfer cache: Angular может сериализовать подходящие server-side responses и переиспользовать их при первоначальном client render. Это **не постоянный HTTP-кеш**. В v22 по умолчанию подходят безопасные GET/HEAD/QUERY с ограничениями credentials, auth/cookie headers, cache-control и Set-Cookie.

```ts
provideClientHydration(withHttpTransferCacheOptions({
  filter: req => req.url.startsWith('/api/public/'),
}));

// Для данных, которые нельзя включать в сериализованный кеш:
this.http.get('/api/profile', { transferCache: false });
```

Не помещайте secrets в `TransferState`: сериализованные данные доступны в HTML. Учитывайте персонализированный server response и кеширование самого HTML. `resource({ id: ... })` может использовать TransferState для повторного использования SSR-результата; id должен быть уникальным и совпадать на сервере и клиенте. Не используйте для чувствительных пользовательских данных в потенциально переиспользуемом HTML.

SSR state должен быть request-scoped. Не храните текущего пользователя в mutable module-level переменной или platform-wide provider; `useValue` на сервере может разделяться между запросами. Для значений на запрос используйте фабрику в подходящем request/application injector и Angular `REQUEST` (может быть `null` вне SSR request).

### 11.3. Zoneless SSR и PendingTasks

Angular учитывает внутренние Router/HttpClient tasks. Если данные для HTML приходят из custom async API, явно сообщите о незавершенной задаче:

```ts
private readonly tasks = inject(PendingTasks);
readonly summary = signal<Summary | null>(null);
readonly error = signal<unknown>(null);

load() {
  this.tasks.run(async () => {
    try {
      this.summary.set(await this.sdk.fetchSummary());
    } catch (error) {
      this.error.set(error);
    }
  });
}
```

`PendingTasks.add()` возвращает cleanup; вызывайте его в `finally`. Не регистрируйте вечный polling как pending SSR task — рендер может никогда не стабилизироваться. Для Observable есть `pendingUntilEvent` (проверяйте статус API вашей версии).

### 11.4. Incremental hydration и event replay

В v22 incremental hydration включается по умолчанию вместе с `provideClientHydration()` и включает event replay. В старых версиях конфигурация отличалась (`withIncrementalHydration`).

```html
@defer (on viewport; hydrate on interaction) {
  <app-product-configurator />
} @placeholder {
  <div class="configurator-skeleton">Конфигуратор</div>
}
```

С hydrate trigger сервер может отрисовать основной контент, а клиент отложить загрузку кода и hydration до взаимодействия. Event replay воспроизводит поддерживаемые события после hydration. При последующей CSR-навигации действует обычный `on viewport`, не hydration trigger. Вложенная hydration зависит от родительских boundaries; не дробите каждый небольшой компонент. Проверьте реальное первое взаимодействие, focus, работу форм и стороннего DOM-кода.

Для SSR также держите Angular на актуальном security patch, конфигурируйте `allowedHosts` и доверенные proxy headers явно. Не включайте wildcard hosts или trust всех заголовков без проверки инфраструктуры.

## 12. Performance: что измерять и как выбирать оптимизацию

| Симптом | Angular-диагностика | Возможное решение |
|---|---|---|
| Большой initial JS | Production build stats, network chunks | Lazy routes, `@defer`, `injectAsync`, устранение eager imports |
| Много CD cycles | Angular DevTools profiler / Chrome Angular track | Zoneless, уменьшение лишних уведомлений и effects, в legacy — zone pollution |
| Один дорогой check | Flame chart, время template/lifecycle | `computed`, pure pipes, декомпозиция, убрать `ngDoCheck`-работу |
| Большой список тормозит даже с OnPush | Количество views/DOM и allocation | `@for track`, CDK virtual scrolling, paging |
| DOM пересоздается после HTTP refetch | Проверить `track` identity и lifecycle компонентов | Стабильный уникальный id вместо object identity |
| Задержка первого перехода | Network waterfall + router tracing | Selective preloading, уменьшить nested lazy chain / resolver latency |
| Heap растет после переходов | Heap snapshots + Angular component tree | Проверить subscriptions, detached handles, root stores, overlays |
| Hydration mismatch / flicker | DevTools hydration diagnostics, SSR HTML | Исправить DOM invariants, transfer cache, browser-only code |

Chrome DevTools поддерживает Angular profiling track: включите `ng.enableProfiling()` в development build либо `enableProfiling()` при старте. Angular DevTools Profiler показывает, какие components проверялись и какие были пропущены. Dev-mode нужен для этой диагностики, но финальную latency/size оценивайте production build: dev-проверки добавляют overhead.

### @for, pure pipes и component boundaries

`track` нужен прежде всего для сопоставления item → view, а не для предотвращения каждой проверки. При `track item` и замене всего массива новыми объектами Angular может пересоздать все views (`NG0956`); при duplicate keys возможен `NG0955` и лишняя работа. Идентификаторы должны быть уникальными внутри списка.

Pure pipe кеширует последнее вычисление для соответствующего binding по входным аргументам, не является глобальной memoization map для всех исторических входов. `computed` кеширует результат относительно signal dependencies. Если сортировка выполняется в каждой строке списка, перенесите её на уровень коллекции.

Декомпозиция в OnPush child может уменьшить стоимость обновлений, но у каждой view есть overhead. CDK virtual scroll действительно уменьшает количество живых views (проверьте ограничения выбранной strategy и reuse templates); `track` сам по себе не виртуализирует 50 000 строк.

## 13. Compiler, bundle boundaries и библиотеки

Angular CLI production build использует AOT и modern application builder (`@angular/build:application` в актуальных CLI). Template type checker генерирует TypeScript-представление bindings (type-check blocks). `strictTemplates` проверяет присваиваемость inputs, nullability, context и типы событий. Исправляйте ошибки в контракте компонента, а не выключайте проверку.

### Dependency graph важнее синтаксиса lazy API

```text
app.routes.ts -- dynamic import --> orders.routes.ts --> OrdersPage --> chart
      |
      +-- static import --> shared barrel --> OrdersPage / chart (!) 
```

Barrel (`index.ts`) сам по себе не всегда ломает tree shaking, но может затянуть реэкспорты и side effects в eager graph. Импортируйте тяжелую deferred dependency напрямую, не реэкспортируйте feature в глобальном shared entry point. Lazy route может быть lazy по Router, но его code уже загружен из другого eager chunk — проверяйте build stats.

Для Angular libraries:

- Публикуйте Angular Package Format через CLI/ng-packagr; для npm-библиотек — partial compilation, не приложение с full Ivy output для произвольных consumer versions.
- `@angular/*` и другие общие framework dependencies обычно должны быть peer dependencies, чтобы не получить дублирующий Angular runtime.
- Явно проектируйте `public-api.ts`, secondary entry points для тяжелых опциональных частей, `provideLibrary(...)` для setup. Не экспортируйте внутренние классы случайно.
- Не объявляйте `sideEffects: false`, если package действительно выполняет обязательные top-level side effects. Не привязывайтесь к `ɵ` API.
- Библиотека должна работать с OnPush/zoneless, иметь SSR-safe entry points, корректный cleanup и host/style contracts. Для сложных доступных widgets используйте Angular CDK / Angular Aria (stable v22), а не реализуйте всю механику самостоятельно.

## 14. Тесты, ловящие Angular-specific ошибки

### 14.1. Zoneless regression: не форсировать проверку

```ts
@Component({ template: '{{ value() }}' })
class Counter {
  readonly value = signal(0);
}

it('schedules a view update after signal write', async () => {
  const fixture = TestBed.createComponent(Counter);
  await fixture.whenStable();
  fixture.componentInstance.value.set(42);
  await fixture.whenStable();
  expect(fixture.nativeElement.textContent).toContain('42');
});
```

TestBed в v22 по умолчанию zoneless. Для версии или проекта, где конфигурация отличается, явно подключите `provideZonelessChangeDetection()` или нужный production-equivalent provider. Если тест проходит только после `fixture.detectChanges()`, проверьте, получает ли Angular правильное notification. Для Vitest используйте его timers/async APIs; `fakeAsync` требует Zone.js и не поддерживается Vitest runner.

### 14.2. Проверка teardown

```ts
it('unsubscribes on component destroy', () => {
  const disposed = vi.fn();
  const source$ = new Observable<void>(() => disposed);
  TestBed.configureTestingModule({
    providers: [{ provide: FEED, useValue: source$ }],
  });
  const fixture = TestBed.createComponent(FeedComponent);
  // FeedComponent подписывается в constructor с takeUntilDestroyed().
  fixture.destroy();
  expect(disposed).toHaveBeenCalledTimes(1);
});
```

Если подписка создается в `ngOnInit`, сначала дождитесь инициализации fixture. Для route reuse тестируйте отдельно navigation → detach → reattach → eviction: простое `fixture.destroy()` не воспроизводит reuse behavior.

### 14.3. HTTP pipeline

```ts
beforeEach(() => TestBed.configureTestingModule({
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
    provideHttpClientTesting(), // ПОСЛЕ provideHttpClient
    { provide: AuthService, useValue: { token: () => 'test-token' } },
  ],
}));

afterEach(() => TestBed.inject(HttpTestingController).verify());

it('adds auth to first-party requests', async () => {
  const result = firstValueFrom(TestBed.inject(HttpClient).get('/api/orders'));
  const request = TestBed.inject(HttpTestingController).expectOne('/api/orders');
  expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
  request.flush([]);
  expect(await result).toEqual([]);
});
```

Для Router используйте `RouterTestingHarness.create()` + `navigateByUrl()` с реальными routes вместо моков всех внутренних полей `ActivatedRoute`. Проверьте переход между двумя параметрами одного маршрута, редиректы guards и resolver errors. Для `@defer` задайте `DeferBlockBehavior.Manual`, получите блоки через `fixture.getDeferBlocks()` и вызовите `render(DeferBlockState.Complete / Error / Loading)`; эти unit tests проверяют состояния шаблона, но не размер chunk и реальную network latency.
