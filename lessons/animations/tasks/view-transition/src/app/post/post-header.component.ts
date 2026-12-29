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
        [style.view-transition-name]="'profile-img' + id()" />
      <img
        ngSrc="assets/angular.webp"
        alt=""
        width="30"
        height="30"
        class="absolute -bottom-2 -right-2"
        [style.view-transition-name]="'profile-team' + id()" />
    </div>
    <span
      class="text-md mt-2 font-bold uppercase"
      [style.view-transition-name]="'profile-name' + id()">
      Thomas Laforge
    </span>
    <span class="text-sm" [style.view-transition-name]="'post-date' + id()">
      {{ date() }}
    </span>
  `,
  host: {
    class: 'flex flex-col justify-center items-center',
  },
})
export class PostHeaderComponent {
  date = input.required<string>();
  id = input.required<string>();
}
