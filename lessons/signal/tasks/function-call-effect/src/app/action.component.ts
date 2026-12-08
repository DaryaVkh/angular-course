import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UserService } from './user.service';

@Component({
  selector: 'app-actions',
  template: `
    <form class="mx-auto max-w-sm">
      <label for="actions" class="mb-2 block text-sm font-medium text-gray-900">
        Choose an action
      </label>
      <select
        #actionSelect
        name="actions"
        (change)="logAction(actionSelect.value)"
        id="actions"
        class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">
        <option value="" selected>Please select an action</option>
        @for (action of actions; track $index) {
          <option value="{{ action }}">{{ action }}</option>
        }
      </select>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionsComponent {
  private userService = inject(UserService);

  protected actions = ['Create', 'Read', 'Update', 'Delete'];

  protected logAction(action: string) {
    if (action) {
      this.userService.log(action);
    }
  }
}
