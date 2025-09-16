import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { NgIf } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, NgIf, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary">
      <a routerLink="/debts" class="brand" style="color:white;text-decoration:none">Debt Tracker</a>
      <span class="spacer"></span>
      <a mat-button routerLink="/debts">Debts</a>
      <a mat-button routerLink="/debts/new">New</a>
      <span class="spacer"></span>
      <ng-container *ngIf="auth.isLoggedIn(); else authLinks">
        <button mat-button (click)="logout()">Logout</button>
      </ng-container>
      <ng-template #authLinks>
        <a mat-button routerLink="/login">Login</a>
        <a mat-button routerLink="/register">Register</a>
      </ng-template>
    </mat-toolbar>
  `,
  styles: [`.spacer{flex:1}`]
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}
  logout(){ this.auth.clearToken(); this.router.navigate(['/login']); }
}
