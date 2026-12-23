import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatIcon, RouterLink],
  selector: 'app-not-found',
  templateUrl: './not-found.html',
})
export class NotFound {}
