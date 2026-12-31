// user.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import {User, UserEngagement} from '../models/user';
import {ApiResponse, unwrap} from "../models/api-response";
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private selectedUserSubject: BehaviorSubject<User | null> = new BehaviorSubject<User | null>(null);
  selectedUser$: Observable<User | null> = this.selectedUserSubject.asObservable();

  setSelectedUser(user: User | null): void {
    this.selectedUserSubject.next(user);
  }

  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<ApiResponse<{ users: User[] } | null>>(this.apiUrl).pipe(
      map(response => response.data?.users ?? [])
    );
  }

  getUser(userId: number): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/${userId}`).pipe(map(unwrap));
  }

  updateUser(userId: number, userName: string, email: string): Observable<unknown> {
    return this.http.put<ApiResponse<unknown>>(`${this.apiUrl}/${userId}`, { userName, email }).pipe(map(unwrap));
  }

  deleteUser(userId: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.apiUrl}/${userId}`).pipe(map(unwrap));
  }

  getEngagement(): Observable<UserEngagement[]> {
    return this.http.get<ApiResponse<{ userManagement: UserEngagement[] } | null>>(`${this.apiUrl}/engagement`).pipe(
      map(response => response.data?.userManagement ?? [])
    );
  }
}
