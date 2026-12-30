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
        (click)="goBack()"
        class="absolute left-2 top-2 z-20 rounded-md border bg-white p-2">
        Back
      </button>
      <img
        [ngSrc]="post().image"
        [style.view-transition-name]="'cover-' + post().id"
        alt=""
        width="960"
        height="540"
        priority />
      <h2
        [style.view-transition-name]="'title-' + post().id"
        class="p-7 text-center text-5xl">
        {{ post().title }}
      </h2>
      <post-header [post]="post()" class="mb-20" />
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
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  id = input.required<string>();
  post = computed(() => posts.filter((p) => p.id === this.id())[0]);

  fakeTextChapter = fakeTextChapters;

  goBack() {
    if (this.router.lastSuccessfulNavigation?.extras.state?.['fromBlog']) {
      this.location.back();
    } else {
      this.router.navigateByUrl('/', { replaceUrl: true });
    }
  }
}
