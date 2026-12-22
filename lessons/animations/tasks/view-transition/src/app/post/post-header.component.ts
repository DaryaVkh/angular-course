import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'post-header',
  imports: [NgOptimizedImage],
  template: `
    <div class="relative">
      <img
        ngSrc="assets/profil.webp"
        alt=""
        class="rounded-full border border-black p-0.5"
        width="50"
        height="50"
        [style.view-transition-name]="'post-avatar-' + postId()" />
      <img
        ngSrc="assets/angular.webp"
        alt=""
        width="30"
        height="30"
        class="absolute -bottom-2 -right-2"
        [style.view-transition-name]="'post-logo-' + postId()" />
    </div>
    <span class="text-md mt-2 font-bold uppercase"
          [style.view-transition-name]="'post-author-' + postId()">
      Thomas Laforge
    </span>
    <span class="text-sm"
          [style.view-transition-name]="'post-date-' + postId()">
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
