import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Project } from '../../reports.model';

@Component({
  selector: 'app-project-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="project-card">
      <span class="project-icon">↗</span>
      <h3>{{ project().name }}</h3>
      <p class="muted">
        {{ project().done }} из {{ project().total }} задач завершено
      </p>
      <div class="progress-track">
        <span [style.width.%]="progress()"></span>
      </div>
      <strong>{{ progress() }}%</strong>
    </article>
  `,
  styleUrl: './project-card.component.scss',
})
export class ProjectCardComponent {
  readonly project = input.required<Project>();
  protected readonly progress = computed(() => {
    const { done, total } = this.project();
    return Math.round((done / total) * 100);
  });
}
