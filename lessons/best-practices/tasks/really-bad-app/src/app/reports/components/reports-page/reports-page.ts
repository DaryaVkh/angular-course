import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReportsService } from '../../reports.service';
import { MemberRowComponent } from '../member-row/member-row.component';
import { PersonalPlanComponent } from '../personal-plan/personal-plan.component';
import { ProjectCardComponent } from '../project-card/project-card.component';

@Component({
  selector: 'app-reports-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProjectCardComponent, MemberRowComponent, PersonalPlanComponent],
  templateUrl: './reports-page.html',
  providers: [ReportsService],
})
export class ReportsPage {
  protected readonly reportsService = inject(ReportsService);
}
