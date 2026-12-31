import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { User, UserEngagement } from '../models/user';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatCardModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  selectedUser: User | null = null;
  members: User[] = [];
  engagement: UserEngagement[] = [];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userService.getUsers().subscribe(users => this.members = users);
    this.userService.selectedUser$.subscribe(user => {
      this.selectedUser = user;
      this.engagement = [];
      if (user) {
        this.userService.getEngagement().subscribe(scores => {
          this.engagement = [...scores].sort((a, b) => b.engagementScore - a.engagementScore);
        });
      }
    });
  }
}
