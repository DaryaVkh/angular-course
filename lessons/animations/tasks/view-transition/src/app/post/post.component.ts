import { Location, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed, inject,
  input
} from '@angular/core';
import { fakeTextChapters, posts } from '../data';
import { PostHeaderComponent } from './post-header.component';

@Component({
  selector: 'post',
  imports: [
    NgOptimizedImage,
    PostHeaderComponent,
  ],
  template: `
    <div class="relative w-full max-w-[800px]">
      <button
        type="button"
        (click)="goBack()"
        class="absolute left-2 top-2 z-20 rounded-md border bg-white p-2">
        Back
      </button>
      <img [ngSrc]="post().image" alt="" width="960" height="540"
           [style.view-transition-name]="'post-image-' + post().id" />
      <h2 class="p-7 text-center text-5xl"
          [style.view-transition-name]="'post-title-' + post().id">
        {{ post().title }}
      </h2>
      <post-header [postId]="post().id" [date]="post().date" class="mb-20" />
      @for (chapter of fakeTextChapter; track $index) {
        <p class="mt-6 px-3">{{ chapter }}</p>
      }
    </div>
  `,
  host: {
    class: 'flex h-full justify-center',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PostComponent {
  readonly id = input.required<string>();
  readonly post = computed(() => posts.filter((p) => p.id === this.id())[0]);
  readonly fakeTextChapter = fakeTextChapters;
  private readonly location = inject(Location);
  protected goBack(): void {
    this.location.back();
  }
}
