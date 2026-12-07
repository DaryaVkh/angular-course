import { Component } from '@angular/core';
import { PlaceholderComponent } from './placeholder.component';
import { TopComponent } from './top.component';

@Component({
  selector: 'app-root',
  imports: [PlaceholderComponent, TopComponent],
  template: `
    <div class="h-screen bg-gray-500">
      @defer (on interaction(loadTop)) {
        <app-top />
      } @placeholder {
        <app-placeholder />
        <button
          #loadTop
          type="button"
          class="rounded-sm border border-blue-500 bg-blue-300 p-2">
          Load Top
        </button>
      } @loading {
        <p>Loading…</p>
      }
    </div>
  `,
})
export class AppComponent {}
