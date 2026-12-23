import { NgIf } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import {
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { Footer } from './footer/footer';
import { Header } from './header/header';
import { Sidebar } from './sidebar/sidebar';

@Component({
  imports: [Footer, Header, MatIcon, NgIf, RouterOutlet, Sidebar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Angular-Project');

  menuOpen = false;

  router = inject(Router);
  loading = signal(false);
  errorUrl = signal('');

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.loading.set(true);
        this.errorUrl.set('');
      }
      if (event instanceof NavigationEnd) {
        this.loading.set(false);
      }
      if (event instanceof NavigationError) {
        this.loading.set(false);
        this.errorUrl.set(event.url);
      }
    });
  }
}
