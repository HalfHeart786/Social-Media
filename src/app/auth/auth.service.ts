// Keeps the logged-in session and talks to the auth endpoints
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { ApiResponse, unwrap } from '../models/api-response';
import { LoginRequest, LoginResponse, RegisterRequest, Session } from '../models/auth';
import { User } from '../models/user';
import { UserService } from '../services/user.service';
import { environment } from '../../environments/environment';

const SESSION_KEY = 'social-media.session';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private sessionSubject = new BehaviorSubject<Session | null>(this.readSession());
  session$: Observable<Session | null> = this.sessionSubject.asObservable();

  constructor(private http: HttpClient, private userService: UserService) {
    this.userService.setSelectedUser(this.sessionSubject.value?.user ?? null);
  }

  get token(): string | null {
    return this.sessionSubject.value?.accessToken ?? null;
  }

  get isLoggedIn(): boolean {
    return this.token !== null;
  }

  login(request: LoginRequest): Observable<User> {
    return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/auth/login`, request, { withCredentials: true }).pipe(
      map(unwrap),
      map(({ accessToken, user }) => ({ accessToken, user: { userId: user.userId, userName: user.userName, email: user.email } })),
      tap(session => this.setSession(session)),
      map(session => session.user)
    );
  }

  register(request: RegisterRequest): Observable<User> {
    return this.http.post<ApiResponse<User>>(`${environment.apiUrl}/users`, request).pipe(map(unwrap));
  }

  logout(): void {
    this.http.post(`${environment.apiUrl}/auth/logout`, {}, { withCredentials: true }).subscribe({ error: () => undefined });
    this.setSession(null);
  }

  updateUser(user: User): void {
    const session = this.sessionSubject.value;
    if (session) {
      this.setSession({ ...session, user });
    }
  }

  private setSession(session: Session | null): void {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
    this.sessionSubject.next(session);
    this.userService.setSelectedUser(session?.user ?? null);
  }

  private readSession(): Session | null {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      return stored ? JSON.parse(stored) as Session : null;
    } catch {
      return null;
    }
  }
}
