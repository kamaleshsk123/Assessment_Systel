import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIcon } from '@angular/material/icon';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { ACTIVE_ALERTS, CURRENT_USER } from '../../apis/dashboard.mock';

@Component({
  imports: [MatIcon, RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private readonly router = inject(Router);

  protected readonly user = CURRENT_USER;
  protected readonly hasAlerts = ACTIVE_ALERTS.some((alert) => !alert.acknowledged);

  // Get Title and icon in app.routes.ts
  protected readonly page = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.currentPage()),
    ),
    { initialValue: this.currentPage() },
  );

  private currentPage(): { title: string; icon: string } {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return { title: route.title ?? '', icon: route.data['icon'] ?? '' };
  }
}
