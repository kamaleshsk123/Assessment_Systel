import { NgIf } from '@angular/common';
import { Component, inject, output, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { CURRENT_USER } from '../../apis/dashboard.mock';

@Component({
  imports: [NgIf, MatIcon, RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  router = inject(Router);
  user = CURRENT_USER;
  url = signal('');
  menuClick = output();

  constructor() {
    // Save the URL by using the signal
    this.router.events.subscribe(() => this.url.set(this.router.url));
  }
}
