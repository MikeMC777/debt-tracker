import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';

export type Debt = {
  id: string;
  userId: string;
  title: string;
  amountCents: number;
  status: 'PENDING' | 'PAID';
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
};

@Injectable({ providedIn: 'root' })
export class DebtService {
  constructor(private http: HttpClient) {}

  list(status?: 'pending' | 'paid') {
    const url = `${environment.apiBase}/debts` + (status ? `?status=${status}` : '');
    return this.http.get<Debt[]>(url);
  }
  getById(id: string) { return this.http.get<Debt>(`${environment.apiBase}/debts/${id}`); }
  create(payload: { title: string; amountCents: number }) {
    return this.http.post<Debt>(`${environment.apiBase}/debts`, payload);
  }
  update(id: string, patch: Partial<{ title: string; amountCents: number }>) {
    return this.http.patch<Debt>(`${environment.apiBase}/debts/${id}`, patch);
  }
  delete(id: string) { return this.http.delete(`${environment.apiBase}/debts/${id}`); }
  pay(id: string) { return this.http.post<Debt>(`${environment.apiBase}/debts/${id}/pay`, {}); }

  summary() {
    return this.http.get<{ totalPaid: number; totalPending: number }>(`${environment.apiBase}/stats/summary`);
  }

  export(format: 'json' | 'csv' = 'csv') {
    const url = `${environment.apiBase}/debts/export?format=${format}`;
    return this.http.get(url, { responseType: 'blob' }).pipe(
      map(blob => {
        const fname = `debts.${format === 'csv' ? 'csv' : 'json'}`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        return true;
      })
    );
  }
}
