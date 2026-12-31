import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Observable, forkJoin, switchMap } from 'rxjs';
import { Comment, FeedItem } from '../models/post';
import { apiErrorMessage } from '../models/api-response';
import { PostService } from '../services/post.service';
import { CommentService } from '../services/comment.service';
import { User } from '../models/user';
import { UserService } from '../services/user.service';

const SNACK_DURATION_MS = 4000;
const UTC_SUFFIX = 'Z';

interface FeedCard extends FeedItem {
  createdAt: string | null;
  liked: boolean;
  commentList: Comment[] | null;
  commentDraft: string;
}

@Component({
  selector: 'app-post',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSnackBarModule],
  templateUrl: './post.component.html',
  styleUrl: './post.component.css'
})
export class PostComponent implements OnInit {
  cards: FeedCard[] = [];
  loading = true;
  newContent = '';
  selectedUser: User | null = null;
  editingPostId: number | null = null;
  editingCommentId: number | null = null;
  editContent = '';
  private userNames = new Map<number, string>();
  private openComments = new Set<number>();

  constructor(
    private postService: PostService,
    private commentService: CommentService,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.userService.selectedUser$.subscribe(user => {
      this.selectedUser = user;
      if (user) {
        this.loadFeed();
      }
    });
  }

  loadFeed(): void {
    forkJoin({
      feed: this.postService.getFeed(),
      posts: this.postService.getPosts(),
      users: this.userService.getUsers()
    }).subscribe({
      next: ({ feed, posts, users }) => {
        const dates = new Map(posts.map(post => [post.postId, this.asUtc(post.createdAt)]));
        this.userNames = new Map(users.map(user => [user.userId, user.userName]));
        this.cards = feed
          .map(item => ({
            ...item,
            createdAt: dates.get(item.postId) ?? null,
            liked: item.likes.some(like => like.userId === this.selectedUser?.userId),
            commentList: null,
            commentDraft: ''
          }))
          .sort((a, b) => b.postId - a.postId);
        this.cards.filter(card => this.openComments.has(card.postId)).forEach(card => this.loadComments(card));
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.showError(error);
      }
    });
  }

  addPost(): void {
    const content = this.newContent.trim();
    if (content) {
      this.run(this.postService.createPost(content), () => this.newContent = '');
    }
  }

  startEditPost(card: FeedCard): void {
    this.editingCommentId = null;
    this.editingPostId = card.postId;
    this.editContent = card.postContent;
  }

  savePost(): void {
    if (this.editingPostId !== null && this.editContent.trim()) {
      this.run(this.postService.updatePost(this.editingPostId, this.editContent.trim()), () => this.cancelEdit());
    }
  }

  deletePost(card: FeedCard): void {
    this.run(this.postService.deletePost(card.postId));
  }

  toggleLike(card: FeedCard): void {
    const userId = this.selectedUser?.userId;
    const request = card.liked
      ? this.postService.getLikes(card.postId).pipe(
          switchMap(likes => {
            const mine = likes.find(like => like.userId === userId);
            return mine ? this.postService.removeLike(mine.likeId) : this.postService.likePost(card.postId);
          })
        )
      : this.postService.likePost(card.postId);
    this.run(request);
  }

  toggleComments(card: FeedCard): void {
    if (this.openComments.delete(card.postId)) {
      card.commentList = null;
    } else {
      this.openComments.add(card.postId);
      this.loadComments(card);
    }
  }

  addComment(card: FeedCard): void {
    const content = card.commentDraft.trim();
    if (content) {
      this.openComments.add(card.postId);
      this.run(this.commentService.create(card.postId, content));
    }
  }

  startEditComment(comment: Comment): void {
    this.editingPostId = null;
    this.editingCommentId = comment.commentId;
    this.editContent = comment.content;
  }

  saveComment(): void {
    if (this.editingCommentId !== null && this.editContent.trim()) {
      this.run(this.commentService.update(this.editingCommentId, this.editContent.trim()), () => this.cancelEdit());
    }
  }

  deleteComment(comment: Comment): void {
    this.run(this.commentService.remove(comment.commentId));
  }

  cancelEdit(): void {
    this.editingPostId = null;
    this.editingCommentId = null;
    this.editContent = '';
  }

  isMine(userId: number): boolean {
    return userId === this.selectedUser?.userId;
  }

  userName(userId: number): string {
    return this.userNames.get(userId) ?? `User ${userId}`;
  }

  likedBy(card: FeedCard): string {
    return card.likes.map(like => like.userName).join(', ');
  }

  asUtc(date: Date | string): string {
    const text = String(date);
    return text.endsWith(UTC_SUFFIX) ? text : text + UTC_SUFFIX;
  }

  trackCard(_: number, card: FeedCard): number {
    return card.postId;
  }

  private loadComments(card: FeedCard): void {
    this.commentService.getByPost(card.postId).subscribe({
      next: comments => card.commentList = comments,
      error: error => this.showError(error)
    });
  }

  private run(request: Observable<unknown>, done?: () => void): void {
    request.subscribe({
      next: () => {
        done?.();
        this.loadFeed();
      },
      error: error => this.showError(error)
    });
  }

  private showError(error: unknown): void {
    this.snackBar.open(apiErrorMessage(error), 'Close', { duration: SNACK_DURATION_MS });
  }
}
