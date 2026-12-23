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
  protected readonly navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Work Orders', path: '/work-orders', icon: 'list_alt' },
    { label: 'Alerts', path: '/alerts', icon: 'notifications' },
  ];

  protected readonly alertCount = ACTIVE_ALERTS.filter((alert) => !alert.acknowledged).length;
}
