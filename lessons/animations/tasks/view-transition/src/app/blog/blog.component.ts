import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { posts } from '../data';
import { ThumbnailComponent } from './thumbnail.component';
import { ActivePostService } from '../core/active-post.service';

@Component({
  selector: 'blog',
  imports: [ThumbnailComponent],
  template: `
    <div
      class="fixed left-0  right-0 top-0 z-50 flex h-20 items-center justify-center border-b-2 bg-white text-4xl shadow-md">
      Blog List
    </div>
    <div class="my-20 flex min-h-screen flex-col items-center gap-10 border p-10">
      @for (post of posts; track post.id) {
        <blog-thumbnail [post]="post" [active]="activePost.activeId() === post.id" (selected)="activePost.activeId.set(post.id)" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BlogComponent {
  posts = posts;
  activePost = inject(ActivePostService);
}
