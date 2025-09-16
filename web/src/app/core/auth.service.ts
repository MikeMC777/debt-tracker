import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.development';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'jwt_token';

  constructor(private http: HttpClient) {}

  register(email: string, password: string) {
    return this.http.post<{token:string}>(`${environment.apiBase}/auth/register`, { email, password })
      .pipe(tap(res => this.setToken(res.token)));
  }
  login(email: string, password: string) {
    return this.http.post<{token:string}>(`${environment.apiBase}/auth/login`, { email, password })
      .pipe(tap(res => this.setToken(res.token)));
  }

  setToken(t: string) { localStorage.setItem(this.tokenKey, t); }
  getToken(): string | null { return localStorage.getItem(this.tokenKey); }
  clearToken() { localStorage.removeItem(this.tokenKey); }
  isLoggedIn(): boolean { return !!this.getToken(); }
}
