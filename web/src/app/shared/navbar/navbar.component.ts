import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary" class="bar">
      <a routerLink="/debts" class="brand">Debt Tracker</a>
      <span class="spacer"></span>

      <ng-container *ngIf="auth.isLoggedIn(); else guest">
        <a mat-button routerLink="/debts" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Deudas</a>
        <a mat-raised-button color="accent" routerLink="/debts/new" routerLinkActive="active">Nueva</a>
        <span class="spacer"></span>
        <button mat-button (click)="logout()">Cerrar sesión</button>
      </ng-container>

      <ng-template #guest>
        <a mat-button routerLink="/login" routerLinkActive="active">Login</a>
        <a mat-button routerLink="/register" routerLinkActive="active">Registro</a>
      </ng-template>
    </mat-toolbar>
  `,
  styles: [`
    .bar { position: sticky; top: 0; z-index: 100; }
    .brand { color: #fff; text-decoration: none; font-weight: 600; letter-spacing: .2px; }
    .spacer { flex: 1; }
    .active { text-decoration: underline; font-weight: 600; }
    :host ::ng-deep .mat-mdc-button-base + .mat-mdc-button-base { margin-left: 6px; }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}
  logout() {
    this.auth.clearToken();
    this.router.navigate(['/login']);
  }
}
