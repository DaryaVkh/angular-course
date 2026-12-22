import { Location, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { Router } from '@angular/router';
import { fakeTextChapters, posts } from '../data';
import { PostHeaderComponent } from './post-header.component';

@Component({
  selector: 'post',
  imports: [NgOptimizedImage, PostHeaderComponent],
  template: `
    <div class="relative w-full max-w-[800px]">
      <button
        type="button"
        (click)="goBack()"
        class="absolute left-2 top-2 z-20 rounded-md border bg-white p-2">
        Back
      </button>
      @if (post(); as article) {
        <img
          [ngSrc]="article.image"
          [style.view-transition-name]="'post-image-' + article.id"
          alt=""
          width="960"
          height="540"
          priority />
        <h2
          class="p-7 text-center text-5xl"
          [style.view-transition-name]="'post-title-' + article.id">
          {{ article.title }}
        </h2>
        <post-header
          [date]="article.date"
          [postId]="article.id"
          class="mb-20" />
        @for (chapter of fakeTextChapter; track $index) {
          <p class="mt-6 px-3">{{ chapter }}</p>
        }
      } @else {
        <p class="p-20">Post not found.</p>
      }
    </div>
  `,
  host: {
    class: 'flex h-full justify-center',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PostComponent {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  readonly id = input.required<string>();
  protected readonly post = computed(() =>
    posts.find(({ id }) => id === this.id()),
  );
  protected readonly fakeTextChapter = fakeTextChapters;

  protected goBack(): void {
    const state = this.location.getState() as { fromBlog?: boolean } | null;
    if (state?.fromBlog) {
      this.location.back();
    } else {
      void this.router.navigateByUrl('/');
    }
  }
}
