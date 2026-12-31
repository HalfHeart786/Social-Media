import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Comment } from '../models/post';
import { ApiResponse, unwrap } from '../models/api-response';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = `${environment.apiUrl}/comments`;

  constructor(private http: HttpClient) { }

  getByPost(postId: number): Observable<Comment[]> {
    return this.http.get<ApiResponse<{ comments: Comment[] } | null>>(`${this.apiUrl}/post/${postId}`).pipe(
      map(response => response.data?.comments ?? [])
    );
  }

  create(postId: number, content: string): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>(this.apiUrl, { postId, content }).pipe(map(unwrap));
  }

  update(commentId: number, content: string): Observable<unknown> {
    return this.http.put<ApiResponse<unknown>>(this.apiUrl, { commentId, content }).pipe(map(unwrap));
  }

  remove(commentId: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.apiUrl}/${commentId}`).pipe(map(unwrap));
  }
}
