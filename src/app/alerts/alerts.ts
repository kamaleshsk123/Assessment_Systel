import { DatePipe, NgFor, TitleCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ACTIVE_ALERTS } from '../../apis/dashboard.mock';

@Component({
  imports: [DatePipe, MatIcon, NgFor, TitleCasePipe],
  selector: 'app-alerts',
  styleUrl: './alerts.css',
  templateUrl: './alerts.html',
})
export class Alerts {
  alerts = ACTIVE_ALERTS;
}
