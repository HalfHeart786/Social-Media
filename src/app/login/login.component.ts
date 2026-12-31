import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { switchMap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { apiErrorMessage } from '../models/api-response';
import { AppPath } from '../app.paths';

enum Mode {
  Login = 'login',
  Register = 'register'
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  readonly Mode = Mode;
  mode: Mode = Mode.Login;
  userName = '';
  email = '';
  password = '';
  error = '';
  busy = false;

  constructor(private auth: AuthService, private router: Router) {}

  switchMode(mode: Mode): void {
    this.mode = mode;
    this.error = '';
  }

  submit(): void {
    const login = { identifier: this.email, password: this.password };
    const request = this.mode === Mode.Login
      ? this.auth.login(login)
      : this.auth.register({ userName: this.userName, email: this.email, password: this.password }).pipe(switchMap(() => this.auth.login(login)));

    this.busy = true;
    this.error = '';
    request.subscribe({
      next: () => this.router.navigate(['/', AppPath.Posts]),
      error: error => {
        this.error = apiErrorMessage(error);
        this.busy = false;
      }
    });
  }
}
