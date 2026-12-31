import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../auth/auth.service';
import { apiErrorMessage } from '../models/api-response';
import { Post } from '../models/post';
import { User } from '../models/user';
import { PostService } from '../services/post.service';
import { UserService } from '../services/user.service';
import { AppPath } from '../app.paths';

const SAVED_MESSAGE = 'Profile saved.';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  userName = '';
  email = '';
  posts: Post[] = [];
  score: number | null = null;
  message = '';
  error = '';
  confirmingDelete = false;

  constructor(
    private auth: AuthService,
    private userService: UserService,
    private postService: PostService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.auth.session$.subscribe(session => {
      const userId = session?.user.userId;
      if (userId === undefined || this.user?.userId === userId) {
        return;
      }
      this.userService.getUser(userId).subscribe({
        next: user => this.setUser(user),
        error: error => this.error = apiErrorMessage(error)
      });
      this.postService.getPostsByUser(userId).subscribe(posts => this.posts = posts);
      this.userService.getEngagement().subscribe(scores => {
        this.score = scores.find(row => row.userId === userId)?.engagementScore ?? 0;
      });
    });
  }

  save(): void {
    if (!this.user) {
      return;
    }
    const updated: User = { userId: this.user.userId, userName: this.userName.trim(), email: this.email.trim() };
    this.message = '';
    this.error = '';
    this.userService.updateUser(updated.userId, updated.userName, updated.email).subscribe({
      next: () => {
        this.setUser(updated);
        this.auth.updateUser(updated);
        this.message = SAVED_MESSAGE;
      },
      error: error => this.error = apiErrorMessage(error)
    });
  }

  deleteAccount(): void {
    if (!this.user) {
      return;
    }
    this.userService.deleteUser(this.user.userId).subscribe({
      next: () => {
        this.auth.logout();
        this.router.navigate(['/', AppPath.Login]);
      },
      error: error => {
        this.error = apiErrorMessage(error);
        this.confirmingDelete = false;
      }
    });
  }

  private setUser(user: User): void {
    this.user = user;
    this.userName = user.userName;
    this.email = user.email;
  }
}
