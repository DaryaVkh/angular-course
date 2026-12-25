import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'thumbnail-header',
  imports: [NgOptimizedImage],
  template: `
    <div class="flex gap-3">
      <img
        ngSrc="assets/profil.webp"
        [style.view-transition-name]="'post-avatar-' + postId()"
        alt=""
        class="rounded-full border border-black p-0.5"
        width="50"
        height="50" />
      <div class="flex flex-col justify-center gap-0.5">
        <span
          [style.view-transition-name]="'post-author-' + postId()"
          class="text-md font-bold uppercase">
          Thomas Laforge
        </span>
        <span
          [style.view-transition-name]="'post-date-' + postId()"
          class="text-sm">
          {{ date() }}
        </span>
      </div>
    </div>
    <img
      ngSrc="assets/angular.webp"
      [style.view-transition-name]="'post-logo-' + postId()"
      alt=""
      width="50"
      height="50" />
  `,
  host: {
    class: 'flex w-full px-4 py-5 gap-4 justify-between',
  },
})
export class ThumbnailHeaderComponent {
  postId = input.required<string>();
  date = input.required<string>();
}
