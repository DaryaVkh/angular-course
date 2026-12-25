import { Location, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { fakeTextChapters, posts } from '../data';
import { PostHeaderComponent } from './post-header.component';

@Component({
  selector: 'post',
  imports: [NgOptimizedImage, PostHeaderComponent],
  template: `
    <div class="relative w-full max-w-[800px]">
      <button
        (click)="location.back()"
        class="absolute left-2 top-2 z-20 rounded-md border bg-white p-2">
        Back
      </button>
      <img
        [ngSrc]="post().image"
        [style.view-transition-name]="'post-image-' + post().id"
        alt=""
        width="960"
        height="540" />
      <h2
        [style.view-transition-name]="'post-title-' + post().id"
        class="p-7 text-center text-5xl">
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
  location = inject(Location);
  id = input.required<string>();
  post = computed(() => posts.filter((p) => p.id === this.id())[0]);

  fakeTextChapter = fakeTextChapters;
}
