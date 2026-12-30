import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { Post } from '../post.model';

@Component({
  selector: 'thumbnail-header',
  imports: [NgOptimizedImage],
  template: `
    <div class="flex gap-3">
      <img
        ngSrc="assets/profil.webp"
        [style.view-transition-name]="'avatar-' + post().id"
        alt=""
        class="rounded-full border border-black p-0.5"
        width="50"
        height="50" />
      <div class="flex flex-col justify-center gap-0.5">
        <span
          [style.view-transition-name]="'author-' + post().id"
          class="text-md font-bold uppercase">
          Thomas Laforge
        </span>
        <span
          [style.view-transition-name]="'date-' + post().id"
          class="text-sm">
          {{ post().date }}
        </span>
      </div>
    </div>
    <img
      ngSrc="assets/angular.webp"
      [style.view-transition-name]="'logo-' + post().id"
      alt=""
      width="50"
      height="50" />
  `,
  host: {
    class: 'flex w-full px-4 py-5 gap-4 justify-between',
  },
})
export class ThumbnailHeaderComponent {
  post = input.required<Post>();
}
