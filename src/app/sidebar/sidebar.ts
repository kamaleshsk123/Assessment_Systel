import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ACTIVE_ALERTS } from '../../apis/dashboard.mock';

@Component({
  imports: [MatIcon, RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  alerts = ACTIVE_ALERTS;
}
