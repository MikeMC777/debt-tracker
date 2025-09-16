import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
  <mat-card>
    <h2>Registro</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="outline" class="w">
        <mat-label>Email</mat-label>
        <input matInput type="email" formControlName="email" required />
      </mat-form-field>
      <mat-form-field appearance="outline" class="w">
        <mat-label>Password</mat-label>
        <input matInput type="password" formControlName="password" required />
      </mat-form-field>
      <button mat-raised-button color="primary" [disabled]="form.invalid || loading">Crear cuenta</button>
    </form>
    <p *ngIf="error" style="color:#c00;margin-top:8px">{{error}}</p>
  </mat-card>
  `,
  styles: [`.w{width:100%} mat-card{max-width:420px;margin:24px auto;padding:16px}`]
})
export class RegisterComponent {
  loading = false; error = '';
  form = this.fb.group({ email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(6)]] });
  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}
  submit(){
    if(this.form.invalid) return;
    this.loading = true; this.error = '';
    const { email, password } = this.form.getRawValue();
    this.auth.register(email!, password!).subscribe({
      next: () => this.router.navigate(['/debts']),
      error: (e) => { this.error = e?.error?.error || 'Registro fallido'; this.loading = false; }
    });
  }
}
