import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'post-header',
  imports: [NgOptimizedImage],
  template: `
    <div class="relative">
      <img
        ngSrc="assets/profil.webp"
        [style.view-transition-name]="'post-avatar-' + postId()"
        alt=""
        class="rounded-full border border-black p-0.5"
        width="50"
        height="50" />
      <img
        ngSrc="assets/angular.webp"
        [style.view-transition-name]="'post-logo-' + postId()"
        alt=""
        width="30"
        height="30"
        class="absolute -bottom-2 -right-2" />
    </div>
    <span
      [style.view-transition-name]="'post-author-' + postId()"
      class="text-md mt-2 font-bold uppercase">
      Thomas Laforge
    </span>
    <span
      [style.view-transition-name]="'post-date-' + postId()"
      class="text-sm">
      {{ date() }}
    </span>
  `,
  host: {
    class: 'flex flex-col justify-center items-center',
  },
})
export class PostHeaderComponent {
  postId = input.required<string>();
  date = input.required<string>();
}
