import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, CurrencyPipe, NgIf } from '@angular/common';
import { DebtService, Debt } from '../debt.service';
import dayjs from 'dayjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-debt-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIf, CurrencyPipe, MatButtonModule, MatCardModule],
  template: `
  <mat-card *ngIf="d">
    <h2>{{d.title}}</h2>
    <p><strong>Valor:</strong> {{d.amountCents/100 | currency}}</p>
    <p><strong>Estado:</strong> {{d.status}}</p>
    <p *ngIf="d.paidAt"><strong>Fecha pago:</strong> {{format(d.paidAt!)}}</p>
    <p><strong>Fecha creación:</strong> {{format(d.createdAt)}} · <strong>Fecha última actualización</strong> {{format(d.updatedAt)}}</p>
    <div>
      <a mat-button color="primary" [routerLink]="['/debts', d.id, 'edit']" [disabled]="d.status==='PAID'">Editar</a>
      <button mat-raised-button color="primary" (click)="pay()" [disabled]="d.status==='PAID'">Marcar como pagada</button>
      <a mat-button routerLink="/debts">Volver</a>
    </div>
  </mat-card>
  `,
})
export class DebtDetailComponent implements OnInit {
  d?: Debt;
  constructor(private ar: ActivatedRoute, private api: DebtService) {}
  ngOnInit(){
    const id = this.ar.snapshot.paramMap.get('id')!;
    this.api.getById(id).subscribe({ next: r => this.d = r });
  }
  pay(){
    if(!this.d || this.d.status==='PAID') return;
    if(!confirm(`Mark "${this.d.title}" as PAID?`)) return;
    this.api.pay(this.d.id).subscribe({ next: r => this.d = r });
  }
  format(iso: string){ return dayjs(iso).format('DD MMM YYYY HH:mm'); }
}
