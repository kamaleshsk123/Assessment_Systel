import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatIcon, RouterLink],
  selector: 'app-dashboard-card',
  templateUrl: './dashboard-card.html',
  host: { class: 'flex min-w-0 flex-col rounded-md bg-surface px-2.5 pt-2 shadow-md' },
})
export class DashboardCard {
  readonly heading = input.required<string>();
  readonly link = input.required<string>();
}
