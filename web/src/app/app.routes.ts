import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DebtsListComponent } from './features/debts/debts-list/debts-list.component';
import { DebtDetailComponent } from './features/debts/debt-detail/debt-detail.component';
import { DebtFormComponent } from './features/debts/debt-form/debt-form.component';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'debts' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'debts', component: DebtsListComponent, canActivate: [authGuard] },
  { path: 'debts/new', component: DebtFormComponent, canActivate: [authGuard] },
  { path: 'debts/:id', component: DebtDetailComponent, canActivate: [authGuard] },
  { path: 'debts/:id/edit', component: DebtFormComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'debts' }
];
