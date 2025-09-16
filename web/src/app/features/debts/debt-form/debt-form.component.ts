import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DebtService, Debt } from '../debt.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-debt-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterModule],
  template: `
  <mat-card>
    <h2>{{isEdit ? 'Edit debt' : 'Nueva deuda'}}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="outline" class="w">
        <mat-label>Título</mat-label>
        <input matInput formControlName="title" required />
      </mat-form-field>
      <mat-form-field appearance="outline" class="w">
        <mat-label>Valor</mat-label>
        <input matInput type="number" formControlName="amountCents" required />
      </mat-form-field>
      <button mat-raised-button color="primary" [disabled]="form.invalid || loading || disabled">Guardar</button>
      <a mat-button [routerLink]="['/debts']">Cancelar</a>
    </form>
    <p *ngIf="error" style="color:#c00;margin-top:8px">{{error}}</p>
    <p *ngIf="disabled" style="color:#666;margin-top:8px">Las deudas pagadas no se pueden modificar.</p>
  </mat-card>
  `,
  styles: [`.w{width:100%} mat-card{max-width:520px;margin:24px auto;padding:16px}`]
})
export class DebtFormComponent implements OnInit {
  loading=false; error=''; isEdit=false; disabled=false; debt?: Debt;
  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(1)]],
    amountCents: [0, [Validators.required, Validators.min(1)]]
  });

  constructor(private fb: FormBuilder, private ar: ActivatedRoute, private router: Router, private api: DebtService) {}

  ngOnInit(){
    const id = this.ar.snapshot.paramMap.get('id');
    this.isEdit = !!id;
    if(id){
      this.api.getById(id).subscribe({
        next: d => {
          this.debt = d; this.disabled = d.status === 'PAID';
          this.form.patchValue({ title: d.title, amountCents: d.amountCents });
          if(this.disabled) this.form.disable();
        },
        error: e => this.error = e?.error?.error || 'Error cargando deuda'
      });
    }
  }

  submit(){
    if(this.form.invalid) return;
    this.loading = true; this.error='';
    const raw = this.form.getRawValue();
    const payload: { title: string; amountCents: number } = {
      title: raw.title as string,
      amountCents: Number(raw.amountCents)
    };
    if(this.isEdit && this.debt){
      this.api.update(this.debt.id, payload).subscribe({
        next: () => this.router.navigate(['/debts']),
        error: e => { this.error = e?.error?.error || 'Actualización fallida'; this.loading=false; }
      });
    } else {
      this.api.create(payload).subscribe({
        next: () => this.router.navigate(['/debts']),
        error: e => { this.error = e?.error?.error || 'Creación fallida'; this.loading=false; }
      });
    }
  }
}
