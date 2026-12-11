# Angular Best Practices — Basic

**Обязательный минимум для разработчика, уже знакомого с Angular.**  
Примеры ориентированы на standalone-приложения; существенные отличия Angular 21 и старых проектов отмечены отдельно. Импорты и прикладные типы в небольших фрагментах иногда опущены: это иллюстрации паттернов, а не единое запускаемое приложение.

## 0. Что изменилось в современном Angular

| Практика / API | Версия и рекомендация |
|---|---|
| Standalone components, directives, pipes | По умолчанию с v19; для нового кода не нужны `NgModule` и явный `standalone: true` |
| `@if`, `@for`, `@switch` | Предпочтительный control flow (стабильный с v18) |
| `input()`, `output()`, `model()`, signal queries | Стабильные с v19; предпочтительны для нового кода |
| `takeUntilDestroyed()` | Stable с v19 |
| Zoneless | Stable с v20.2; по умолчанию с v21 |
| `OnPush` | По умолчанию с v22; до v22 рекомендуется указывать явно |
| `ChangeDetectionStrategy.Default` | В v22 deprecated; эквивалент `Eager` |
| Signal Forms, `resource`, `rxResource`, `httpResource` | Stable с v22; в v21 статус отличался |


## 1. Standalone-first и организация по feature

Не создавайте модуль для каждого компонента, глобальный `SharedModule` со всеми зависимостями и огромный `AppModule`. У компонента должны быть явные template imports, у приложения — явные провайдеры.

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};

// main.ts
bootstrapApplication(App, appConfig).catch(console.error);
```

```text
src/app/
├── app.config.ts
├── app.routes.ts
├── core/                 # инфраструктура приложения: auth, config
├── shared/ui/            # переиспользуемые UI-компоненты без feature-зависимостей
└── orders/
    ├── orders.routes.ts
    ├── orders-page.ts
    ├── orders-page.html
    ├── orders-page.spec.ts
    ├── order-card.ts
    └── data-access/       # API, feature store/facade при необходимости
```

- Группируйте связанные `.ts`, `.html`, `.scss`, `.spec.ts` рядом; не делите всё приложение на глобальные папки `components`, `services`, `pipes`.
- Root routes не должны статически импортировать реализацию lazy feature; иначе граница загрузки теряется.
- `shared/ui` не должен импортировать `orders` или знать про конкретный API приложения.
- `importProvidersFrom(LegacyModule)` — мост для существующих библиотек, а не причина сохранять NgModules в новом коде.

## 2. Контракт компонента: signal inputs, outputs, model

```ts
@Component({
  selector: 'app-order-card',
  template: `
    <h3>{{ order().title }}</h3>
    <p>{{ total() }}</p>
    <button type="button" (click)="selected.emit(order().id)">Открыть</button>
  `,
})
export class OrderCard {
  readonly order = input.required<Order>();
  readonly selected = output<string>();
  protected readonly total = computed(() =>
    this.order().price * this.order().quantity
  );
}
```

```html
<app-order-card [order]="order" (selected)="openOrder($event)" />
```

| API | Когда использовать |
|---|---|
| `input.required<T>()` | Родитель обязан передать значение |
| `input(defaultValue)` | У параметра есть осмысленный default |
| `input(..., { transform: booleanAttribute })` | Приведение входного значения; transform должен быть чистым |
| `output<T>()` | Событие из дочернего компонента; не копировать состояние родителя |
| `model<T>()` | Явный контракт two-way binding, например `[(value)]` у UI-контрола |
| `viewChild()` / `contentChild()` | Доступ к view / projected content, когда нельзя обойтись bindings |

`output()` не является RxJS Observable; custom outputs не всплывают по DOM. Не превращайте все inputs в `model()`. `@Input`, `@Output`, `@ViewChild` продолжают поддерживаться — переписывать рабочий код только ради синтаксиса не обязательно.

Не читайте required input в конструкторе до установки Angular (`NG0950`). Используйте его внутри `computed`, шаблона, либо lifecycle после инициализации. Не мутируйте входной объект в дочернем компоненте.

## 3. Signals: локальное и производное состояние

```ts
readonly orders = signal<readonly Order[]>([]);
readonly query = signal('');
readonly filtered = computed(() => {
  const query = this.query().trim().toLowerCase();
  return this.orders().filter(order =>
    order.title.toLowerCase().includes(query)
  );
});

add(order: Order) {
  this.orders.update(orders => [...orders, order]);
}
```

| Нужно | Используйте |
|---|---|
| Изменяемое состояние UI | `signal()` |
| Значение вычисляется из других | `computed()` |
| Вычисляемое значение с возможностью ручного выбора | `linkedSignal()` |
| Синхронизация с внешним императивным API | `effect()` |
| Поток событий, HTTP, сложная async-композиция | RxJS |

Антипаттерн: `effect(() => this.total.set(this.price() * this.qty()))`. Правильно: `total = computed(() => this.price() * this.qty())`. Не дублируйте источник истины.

`signal.set()` и `update()` не делают глубокое наблюдение за объектом. `orders().push(order)` не уведомит потребителей (и не скомпилируется с readonly-массивом). `asReadonly()` запрещает запись через API сигнала, но не делает его содержимое глубоко неизменяемым.

## 4. Подписки и отписки — обязательно

Отписка определяется **временем жизни владельца подписки**, а не правилом «везде писать unsubscribe».

| Источник | Что делать                                                                                  |
|---|---------------------------------------------------------------------------------------------|
| `Observable` в шаблоне | `AsyncPipe`: подписка и отписка принадлежат view                                            |
| Observable нужен как signal | `toSignal()`: автоматическая отписка при уничтожении контекста                              |
| Ручной `subscribe()` в компоненте | `takeUntilDestroyed(this.destroyRef<br/>)`                                                       |
| `Router.events`, `interval`, WebSocket, `valueChanges`, долгоживущий store | Обязательно ограничить lifetime ручной подписки                                             |
| `HttpClient.get/post` | Обычно завершается сам; отписка полезна для отмены запроса/неактуальной обработки при уходе |
| Guard, возвращающий Observable | Router сам берет первое значение и отписывается                                             |
| DOM listeners, observers, timers, сторонние библиотеки | `DestroyRef.onDestroy()` / соответствующий cleanup                                          |

### 4.1. AsyncPipe — когда значение нужно только шаблону

```ts
@Component({ imports: [AsyncPipe], template: `
  @if (orders$ | async; as orders) {
    @for (order of orders; track order.id) {
      <p>{{ order.title }}</p>
    }
  }
` })
export class OrdersPage {
  readonly orders$ = inject(OrdersApi).list();
}
```

`AsyncPipe` также уведомляет change detection. Если Observable меняет ссылку, pipe переключает подписку. Не вызывайте `api.list()` из шаблона: каждый проход может создавать новый Observable. Не дублируйте `| async` на одном cold Observable — используйте alias или осознанное sharing.

### 4.2. takeUntilDestroyed — для ручного side effect

```ts
import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class OrdersPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly analytics = inject(Analytics);

  ngOnInit() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(event => this.analytics.track(event.urlAfterRedirects));
  }
}
```

В initializer/constructor (injection context) допустим `takeUntilDestroyed()` без аргумента. В `ngOnInit` и обычных методах передавайте `DestroyRef` явно. Не вызывайте `inject(DestroyRef)` внутри `ngOnInit`.

**Критичная ошибка — teardown перед higher-order оператором:**

```ts
// Плохо: после уничтожения switchMap может продолжить внутренний поток.
source$.pipe(takeUntilDestroyed(this.destroyRef), switchMap(() => interval(1000)));

// Хорошо: teardown охватывает и outer, и inner subscription.
source$.pipe(switchMap(() => interval(1000)), takeUntilDestroyed(this.destroyRef));
```

В общем случае ставьте teardown после операторов, создающих/повторно открывающих подписки (`switchMap`, `mergeMap`, `repeat` и др.); `finalize` после него допустим. Отписка не откатывает уже выполненную сервером операцию.

### 4.3. toSignal — мост к Angular signals

```ts
private readonly api = inject(OrdersApi);
readonly orders = toSignal(this.api.list(), { initialValue: [] });
readonly count = computed(() => this.orders().length);
```

`toSignal` подписывается сразу, даже если его никто не читает. Создавайте один раз, не внутри getter, `computed` или шаблона. По умолчанию привязан к DI-контексту; `requireSync: true` — только для гарантированно синхронного источника, например `BehaviorSubject`. Ошибка Observable будет выброшена при чтении signal — моделируйте ошибки заранее, не скрывайте их бессмысленным `catchError(() => of([]))`.

### 4.4. Cleanup не-RxJS ресурсов

```ts
private readonly destroyRef = inject(DestroyRef);

constructor() {
  const timer = setInterval(() => this.poll(), 30_000);
  this.destroyRef.onDestroy(() => clearInterval(timer));
}
```

Если подписка создается в root service, его `DestroyRef` — lifetime приложения, не страницы. Не считайте `takeUntilDestroyed` универсальной защитой от утечек: учитывайте scope провайдера, повторное создание подписок и кеширование route reuse.

## 5. Change detection: OnPush и zoneless

Два независимых понятия:

| Механизм | Что определяет |
|---|---|
| Zone.js / zoneless | Как Angular узнает, что надо запланировать обновление |
| OnPush / Eager (ранее Default) | Какие views следует проверять при обходе |

До v22 типичная оптимизация — явно указать `changeDetection: ChangeDetectionStrategy.OnPush`. В v22 это default, лишняя настройка не нужна. При миграции проверяйте конфигурацию существующих компонентов: миграция может сохранить старое поведение.

**Что приводит к проверке OnPush-view:**

- Изменение значения input через Angular binding.
- Событие, обработанное Angular в компоненте или его поддереве.
- Изменение signal, который прочитан в шаблоне.
- `markForCheck()` (в том числе из `AsyncPipe`), `ComponentRef.setInput()` для динамического компонента.

```ts
// Плохо: ссылка order остается прежней, ребенок может показать старые данные.
this.order().status = 'paid';

// Хорошо: signal уведомляет шаблон, child получает новую ссылку.
this.order.update(order => ({ ...order, status: 'paid' }));
```

Мутация иногда визуально работает из-за другого триггера проверки — это не доказательство корректности.

В zoneless нельзя полагаться на то, что любой `setTimeout` или завершение Promise автоматически обновит обычное поле:

```ts
readonly status = signal('loading');

async load() {
  await this.api.load();
  this.status.set('ready'); // Angular получает уведомление
}
```

Для императивной интеграции с обычным полем можно использовать `ChangeDetectorRef.markForCheck()`. Не добавляйте `detectChanges()` после каждого `subscribe()`; это синхронная локальная проверка, а не обычный способ обновлять приложение. `OnPush` не означает, что изменения видны только через inputs, и не отменяет проверку предков при событиях потомка.

## 6. Templates: control flow, tracking, pipe, bindings

```html
@if (orders(); as items) {
  @for (order of items; track order.id) {
    <app-order-card [order]="order" />
  } @empty {
    <p>Заказов нет</p>
  }
}
```

| Практика | Причина |
|---|---|
| `track order.id` — стабильный уникальный ключ | Переиспользование views, DOM и состояния дочерних компонентов |
| `track $index` только для неизменяемого по составу/порядку списка | При вставке или reorder состояние элемента может перейти к другой записи |
| `computed` / pure pipe для тяжелых вычислений | Не выполнять сортировку и фильтрацию при каждом check |
| `[class.active]`, `[style.width.px]` | Прямые bindings для простых значений вместо лишних директив |
| `@let` / `@if (...; as value)` | Не повторять выражения; `@let` не является кешем между проходами |

Не вводите запрет на все вызовы функций в шаблоне: `count()` для signal и дешевые чистые выражения нормальны. Проблема — тяжелые методы, аллокации, побочные эффекты и нестабильные ссылки.

```html
<!-- Плохо: новая отфильтрованная коллекция при каждой проверке -->
@for (item of filterOrders(); track item.id) { ... }
<!-- Хорошо: computed кеширует результат до изменения зависимостей -->
@for (item of filteredOrders(); track item.id) { ... }
```

`pure: false` у pipe — исключение: transform вызывается при проверках view. Pure pipe также требует корректного обновления ссылок на объекты/массивы.

Для host bindings предпочитайте metadata `host`, а не `@HostBinding`/`@HostListener` в новом коде:

```ts
@Directive({
  selector: '[appSelectable]',
  host: {
    '[class.selected]': 'selected()',
  },
})
export class Selectable {
  readonly selected = input(false);
}
```

## 7. Router: lazy loading по умолчанию для feature

```ts
// app.routes.ts
export const routes: Routes = [
  { path: '', component: HomePage }, // основной landing eager, если это выгодно
  {
    path: 'orders',
    loadChildren: () => import('./orders/orders.routes').then(m => m.ORDERS_ROUTES),
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings/settings-page').then(m => m.SettingsPage),
  },
  { path: '**', redirectTo: '' },
];

// orders/orders.routes.ts
export const ORDERS_ROUTES: Routes = [
  { path: '', component: OrdersPage }, // уже внутри lazy chunk
  { path: ':id', loadComponent: () => import('./order-page').then(m => m.OrderPage) },
];
```

| API | Назначение |
|---|---|
| `component` | Eager относительно текущего route config; внутри lazy feature это нормально |
| `loadComponent` | Ленивая загрузка отдельного standalone page |
| `loadChildren` | Ленивая загрузка дерева routes (или legacy NgModule) |
| `PreloadAllModules` | Фоновая загрузка lazy routes, включая standalone lazy components; проверить бюджет |
| `@defer` | Ленивая загрузка части страницы, не замена router |

Не импортируйте `OrdersPage` статически в eager части приложения, если хотите отложить его код. Не делайте каждый маленький компонент отдельным router chunk — глубокие последовательные загрузки увеличивают задержку перехода.

### Guards и resolvers

```ts
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
```

- Возвращайте `UrlTree` / `RedirectCommand`, а не `false` + `navigate()`.
- `canMatch` при `false` позволяет попробовать другие routes; удобно для feature flags. `canActivate` запрещает активацию; `canDeactivate` — несохраненные изменения.
- Guard не является security boundary; права проверяются на сервере. Lazy bundle также не является секретом.
- Resolver — только данные, без которых экран не имеет смысла или необходимы до активации. Долгий resolver блокирует переход; второстепенные данные лучше грузить в page с loading UI.
- `route.snapshot` не обновляет значение сам. При переходе `/orders/1` → `/orders/2` экземпляр компонента может быть переиспользован.

```ts
// app.config.ts
provideRouter(routes, withComponentInputBinding())

// order-page.ts: route path ':id' связывается с одноименным input
readonly id = input.required<string>();
```

Учитывайте, что component input binding объединяет route params, query params и route data/resolved data; required input подходит только когда ключ гарантированно есть.

## 8. @defer для тяжелой части страницы

```html
@defer (on viewport; prefetch on idle) {
  <app-orders-chart />
} @placeholder {
  <div class="chart-skeleton">График заказов</div>
} @loading (after 150ms; minimum 300ms) {
  <p>Загрузка графика…</p>
} @error {
  <p>Не удалось загрузить компонент графика.</p>
}
```

- Deferred-зависимости должны быть standalone и не использоваться вне `@defer` в том же файле (включая `ViewChild`-запрос на этот класс). Иначе код может попасть в eager bundle.
- `@placeholder`, `@loading`, `@error` загружаются eager; не помещайте туда тяжелые зависимости. Placeholder для `on viewport` без явной ссылки — один корневой элемент.
- `@defer` откладывает код, а `@if` — создание view; это не одно и то же. `@error` относится к загрузке зависимостей блока, не к HTTP-ошибкам внутри него.
- Не откладывайте критичный above-the-fold контент без измерений. Проверяйте размер реальных chunks, а не только наличие `@defer` в коде.

## 9. Dependency Injection: правильный scope

```ts
@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly http = inject(HttpClient);
  list() { return this.http.get<Order[]>('/api/orders'); }
}
```

| Где зарегистрирован сервис | Когда использовать |
|---|---|
| `providedIn: 'root'` | Один экземпляр на root injector: общий API, инфраструктура |
| `ApplicationConfig.providers` | Глобальная конфигурация, override и `provideX()` |
| `Route.providers` | Общее состояние/настройки feature, в том числе guards и дочерних routes |
| `Component.providers` | Изолированный экземпляр для каждого экземпляра компонента, например editor store |
| `Component.viewProviders` | Провайдер для собственной view, скрытый от projected content |

Route-scoped сервис не обязательно уничтожается при уходе со страницы; если нужен именно такой lifetime, выбирайте component provider.

`inject()` удобен в field initializers, конструкторе, provider factory и функциональных guards/interceptors. В обычном lifecycle или после `await` injection context отсутствует. Constructor injection остается поддерживаемой альтернативой.

```ts
export const API_URL = new InjectionToken<string>('API_URL');
// appConfig.providers: [{ provide: API_URL, useValue: '/api' }]
private readonly apiUrl = inject(API_URL);
```

Не переопределяйте root service в `providers` компонента случайно: это создает другой экземпляр, а не ссылку на существующий.

## 10. HTTP: HttpClient и functional interceptors

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  // Пример: только собственный относительный API, не сторонние URL.
  if (!token || !req.url.startsWith('/api/')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

// appConfig.providers:
provideHttpClient(withInterceptors([authInterceptor]))
```

- Functional interceptors предпочтительнее DI-based: порядок явный. `HttpRequest`, `HttpHeaders`, `HttpParams` меняются через clone/возвращаемый новый объект.
- `HttpClient` Observable холодный: две подписки обычно означают два запроса. Для чтения в нескольких местах — один signal/alias или продуманный `shareReplay` с invalidation.
- Не подписывайтесь внутри сервиса, если его контракт — получить данные для caller. Возвращайте Observable, чтобы caller управлял отменой и обработкой результата.
- Тип `http.get<User>()` — TypeScript assertion, не runtime-валидация ответа. При необходимости используйте schema parser на границе API.
- Не проглатывайте все ошибки в interceptor и не делайте бесконечный retry. Retry мутаций допустим только при корректной семантике повторов на сервере.

```ts
// Отмена предыдущего чтения при смене фильтра; ошибка не убивает весь поток.
readonly results$ = this.query$.pipe(
  debounceTime(250),
  distinctUntilChanged(),
  switchMap(query => this.api.search(query).pipe(
    map(items => ({ kind: 'success' as const, items })),
    startWith({ kind: 'loading' as const }),
    catchError(error => of({ kind: 'error' as const, error })),
  )),
);
```

Для v22+ `httpResource` — еще один вариант signal-based чтения. Не используйте его для кнопки «Сохранить»; мутации запускайте явно через HttpClient.

## 11. Forms: typed Reactive Forms или Signal Forms

| Подход | Когда выбирать |
|---|---|
| Typed Reactive Forms | Существующие приложения, сложные динамические формы, Observable-интеграции |
| Signal Forms (stable v22+) | Новый signal-based код, модель и schema-based validation |
| Template-driven | Простая форма без сложной динамики; не смешивать `ngModel` и reactive binding на одном контроле |

```ts
private readonly fb = inject(NonNullableFormBuilder);
protected readonly form = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  name: ['', Validators.required],
});

save() {
  if (this.form.invalid || this.form.pending) {
    this.form.markAllAsTouched();
    return;
  }
  const dto = this.form.getRawValue();
  // Отправить dto с обработкой pending / success / error.
}
```

- `nonNullable` влияет не только на тип: `reset()` вернет начальное значение вместо `null`.
- `form.value` у включенной группы не включает disabled controls; `getRawValue()` включает. Выбирайте сознательно (не отправляйте скрытые поля автоматически).
- `setValue()` проверяет всю структуру; `patchValue()` обновляет часть. `emitEvent: false` подавляет уведомления, а не просто «оптимизирует» форму.
- Cross-field validator размещайте на `FormGroup`; не мутируйте соседние controls внутри валидатора. Async validator должен завершаться; для дорогой проверки рассмотрите `updateOn: 'blur'`.
- В zoneless программные изменения Reactive Forms сами по себе не планируют change detection. Если UI зависит от формы, свяжите `form.events` / `valueChanges` / `statusChanges` с `markForCheck()` либо signals, читаемыми в шаблоне. Не забывайте про `emitEvent: false`.

```ts
private readonly cdr = inject(ChangeDetectorRef);
// constructor, после создания form:
this.form.events.pipe(takeUntilDestroyed()).subscribe(() => this.cdr.markForCheck());
```

Signal Forms (v22+):

```ts
import { form, FormField, required, email } from '@angular/forms/signals';
// В imports компонента добавить FormField.
protected readonly profile = signal({ email: '' });
protected readonly profileForm = form(this.profile, path => {
  required(path.email);
  email(path.email);
});
```

```html
<input type="email" [formField]="profileForm.email" />
@if (profileForm.email().touched() && profileForm.email().invalid()) {
  <p>Введите корректный email</p>
}
```

## 12. Lifecycle, DOM, стили

| Задача | API |
|---|---|
| Инициализировать DI и поля | Field initializer / constructor |
| Реагировать на обычные inputs | `ngOnChanges` / signal `computed` |
| Однократная инициализация с готовыми inputs | `ngOnInit` |
| Получить view/content queries | Signal queries или соответствующие lifecycle hooks |
| DOM-интеграция после рендера | `afterNextRender`, `afterRenderEffect` |
| Освободить ресурсы | `DestroyRef.onDestroy`, `ngOnDestroy` |

Не переносите бизнес-логику в `ngDoCheck`, `ngAfterViewChecked`, `ngAfterContentChecked`: частые вызовы, риск лишних циклов и `NG0100`. Не исправляйте `ExpressionChangedAfterItHasBeenCheckedError` через произвольный `setTimeout`.

Не используйте `document.querySelector` для поиска собственных элементов, если есть template ref + query. `Renderer2` не является универсальной гарантией SSR или безопасности. Для SSR избегайте `window`, `localStorage`, `document` в initializer/constructor; браузерные интеграции выносите в render callbacks и соответствующие адаптеры.

Сохраняйте `ViewEncapsulation.Emulated` по умолчанию; глобальные стили и `ViewEncapsulation.None` — осознанный выбор. Не используйте новый `::ng-deep` для пробивания чужого компонента; лучше публичные CSS variables, host classes, API дизайн-системы. Для статических изображений рассмотрите `NgOptimizedImage` (`priority` для LCP, размеры, `ngSrc`).

## 13. Безопасность именно в Angular

- Angular экранирует interpolation и санитизирует значения в соответствующих binding contexts; не обходите эту защиту прямым DOM API.
- `[innerHTML]` проходит Angular sanitization, но все равно требует внимательного обращения с внешним HTML. `bypassSecurityTrustHtml/Url/ResourceUrl` не делает значение безопасным — это ручное объявление доверия. Не применяйте к произвольному пользовательскому вводу.
- Используйте встроенную XSRF-интеграцию `HttpClient` для подходящих cookie-based API и согласуйте cookie/header names через `withXsrfConfiguration()`. Angular v22 по умолчанию добавляет XSRF header к мутационным запросам на относительные и same-origin URL; не рассчитывайте на него для произвольного cross-origin API. Проверка токена на сервере обязательна.

## 14. CLI, сборка и проверки

```jsonc
// tsconfig.json (фрагмент)
{
  "compilerOptions": { "strict": true },
  "angularCompilerOptions": { "strictTemplates": true }
}
```

- Не отключайте `strictTemplates` из-за одного неудобного template binding. Исправляйте реальные nullable/type mismatches, используйте `$any()` только как локальное обоснованное исключение.
- Включите Angular ESLint для TS и HTML templates; используйте Angular Language Service.
- `ng build --configuration production` и budgets в `angular.json` должны быть частью CI. `ng build --stats-json` помогает найти случайные eager imports.
- Обновляйтесь через `ng update @angular/core @angular/cli`, применяя официальные migrations по major-версиям. Не копируйте приватные Angular API (`ɵ...`) в прикладной код.


## Официальные источники

- [Angular Style Guide](https://angular.dev/style-guide), [Components](https://angular.dev/guide/components), [Control flow](https://angular.dev/guide/templates/control-flow)
- [Signals](https://angular.dev/guide/signals), [Effects](https://angular.dev/guide/signals/effect), [RxJS interop](https://angular.dev/guide/signals/rxjs-interop), [takeUntilDestroyed](https://angular.dev/api/core/rxjs-interop/takeUntilDestroyed)
- [Skipping subtrees](https://angular.dev/best-practices/skipping-subtrees), [Zoneless](https://angular.dev/guide/zoneless), [ChangeDetectionStrategy](https://angular.dev/api/core/ChangeDetectionStrategy)
- [Route loading](https://angular.dev/guide/routing/loading-strategies), [Guards](https://angular.dev/guide/routing/route-guards), [Data resolvers](https://angular.dev/guide/routing/data-resolvers), [Defer](https://angular.dev/guide/defer)
- [Hierarchical DI](https://angular.dev/guide/di/hierarchical-dependency-injection), [Injection context](https://angular.dev/guide/di/dependency-injection-context), [HTTP interceptors](https://angular.dev/guide/http/interceptors)
- [Typed forms](https://angular.dev/guide/forms/typed-forms), [Signal Forms](https://angular.dev/guide/forms/signals/overview), [Forms comparison](https://angular.dev/guide/forms/signals/comparison)
- [Lifecycle](https://angular.dev/guide/components/lifecycle), [Security](https://angular.dev/best-practices/security), [HTTP testing](https://angular.dev/guide/http/testing)
- [Performance](https://angular.dev/best-practices/performance), [Versioning](https://angular.dev/reference/releases), [Update guide](https://angular.dev/update-guide)
