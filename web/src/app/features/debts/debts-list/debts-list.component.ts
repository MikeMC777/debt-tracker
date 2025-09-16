import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DebtService, Debt } from '../debt.service';
import dayjs from 'dayjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-debts-list',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIf, NgFor, CurrencyPipe, MatButtonModule, MatCardModule, MatChipsModule],
  template: `
  <div class="toolbar">
    <div>
      <button mat-stroked-button color="primary" (click)="setFilter('pending')" [disabled]="filter==='pending'">Pendiente</button>
      <button mat-stroked-button color="primary" (click)="setFilter('paid')" [disabled]="filter==='paid'">Pagada</button>
      <button mat-stroked-button (click)="setFilter(undefined)" [disabled]="!filter">Todas</button>
    </div>
    <div>
      <button mat-button (click)="export('csv')">Exportar CSV</button>
      <button mat-button (click)="export('json')">Exportar JSON</button>
      <a mat-raised-button color="primary" routerLink="/debts/new">+ Nueva</a>
    </div>
  </div>

  <mat-card *ngIf="summary">
    <strong>Totales</strong> — Saldo pendiente: {{summary.totalPending/100 | currency}} · Deudas pagadas: {{summary.totalPaid/100 | currency}}
  </mat-card>

  <ng-container *ngIf="list?.length; else empty">
    <mat-card *ngFor="let d of list" class="item">
      <div class="row">
        <div>
          <a [routerLink]="['/debts', d.id]" class="title">{{d.title}}</a>
          <div class="meta">
            {{d.amountCents/100 | currency}} · {{d.status}}
            · {{format(d.createdAt)}}
          </div>
        </div>
        <div class="actions">
          <button mat-button color="primary" [routerLink]="['/debts', d.id, 'edit']" [disabled]="d.status==='PAID'">Editar</button>
          <button mat-button color="primary" (click)="pay(d)" [disabled]="d.status==='PAID'">Marcar como pagada</button>
          <button mat-button color="warn" (click)="remove(d)">Eliminar</button>
        </div>
      </div>
    </mat-card>
  </ng-container>
  <ng-template #empty>
    <mat-card>Sin deudas. Crea tu primera deuda.</mat-card>
  </ng-template>
  `,
  styles: [`
  .toolbar{display:flex;gap:12px;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap}
  .row{display:flex;justify-content:space-between;align-items:center;gap:12px}
  .item{margin-bottom:10px}
  .title{font-size:16px;text-decoration:none}
  .meta{color:#666;font-size:12px}
  .actions button{margin-left:6px}
  `]
})
export class DebtsListComponent implements OnInit {
  list: Debt[] = [];
  filter: 'pending' | 'paid' | undefined = 'pending';
  summary?: { totalPending: number; totalPaid: number };
  loading = false;

  constructor(private api: DebtService) {}

  ngOnInit(){ this.refresh(); }

  setFilter(f?: 'pending'|'paid'){ this.filter = f; this.refresh(); }

  refresh(){
    this.loading = true;
    this.api.list(this.filter).subscribe({ next: d => { this.list = d; this.loading = false; }});
    this.api.summary().subscribe({ next: s => this.summary = s });
  }

  pay(d: Debt){
    if(d.status==='PAID') return;
    if(!confirm(`Mark "${d.title}" as PAID?`)) return;
    this.api.pay(d.id).subscribe({ next: () => this.refresh() });
  }

  remove(d: Debt){
    if(!confirm(`Delete "${d.title}"?`)) return;
    this.api.delete(d.id).subscribe({ next: () => this.refresh() });
  }

  export(fmt: 'csv'|'json'){ this.api.export(fmt).subscribe(); }

  format(iso: string){ return dayjs(iso).format('DD MMM YYYY HH:mm'); }
}
