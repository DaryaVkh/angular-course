import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  Injector,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  template: `
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  constructor(router: Router, injector: Injector) {
    window.history.scrollRestoration = 'manual';
    const positions: number[] = [];
    let currentId = 0;
    let listY = 0;
    let scrollY = 0;

    router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        positions[currentId] = window.scrollY;
        if (router.url === '/') {
          listY = window.scrollY;
        }

        if (event.restoredState) {
          scrollY = positions[event.restoredState.navigationId] ?? 0;
        } else {
          scrollY = event.url === '/' ? listY : 0;
        }
      }

      if (event instanceof NavigationEnd) {
        currentId = event.id;
        afterNextRender(() => window.scrollTo(0, scrollY), { injector });
      }
    });
  }
}
