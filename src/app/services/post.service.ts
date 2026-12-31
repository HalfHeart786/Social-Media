import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {map, Observable} from 'rxjs';
import { FeedItem, Like, Post } from '../models/post';
import {ApiResponse, unwrap} from "../models/api-response";
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private apiUrl = `${environment.apiUrl}/posts`;
  private likesUrl = `${environment.apiUrl}/likes`;
  private feedUrl = `${environment.apiUrl}/feed`;

  constructor(private http: HttpClient) { }

  getFeed(): Observable<FeedItem[]> {
    return this.http.get<ApiResponse<{ feeds: FeedItem[] } | null>>(this.feedUrl).pipe(
      map(response => unwrap(response)?.feeds ?? [])
    );
  }

  getPosts(): Observable<Post[]> {
    return this.http.get<ApiResponse<{ posts: Post[] } | null>>(this.apiUrl).pipe(
      map(response => unwrap(response)?.posts ?? [])
    );
  }

  getPostsByUser(userId: number): Observable<Post[]> {
    return this.http.get<ApiResponse<{ posts: Post[] } | null>>(`${this.apiUrl}/users/${userId}`).pipe(
      map(response => response.data?.posts ?? [])
    );
  }

  createPost(content: string): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>(this.apiUrl, { content }).pipe(map(unwrap));
  }

  updatePost(postId: number, content: string): Observable<unknown> {
    return this.http.put<ApiResponse<unknown>>(`${this.apiUrl}/${postId}`, { content }).pipe(map(unwrap));
  }

  deletePost(id: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.apiUrl}/${id}`).pipe(map(unwrap));
  }

  getLikes(postId: number): Observable<Like[]> {
    return this.http.get<ApiResponse<{ likes: Like[] } | null>>(`${this.likesUrl}/${postId}`).pipe(
      map(response => response.data?.likes ?? [])
    );
  }

  likePost(postId: number): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>(`${this.likesUrl}/${postId}`, null);
  }

  removeLike(likeId: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.likesUrl}/${likeId}`).pipe(map(unwrap));
  }
}
