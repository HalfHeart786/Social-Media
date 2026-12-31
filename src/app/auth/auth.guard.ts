// Sends visitors without a session to the login page
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { AppPath } from '../app.paths';

export const authGuard: CanActivateFn = () =>
  inject(AuthService).isLoggedIn || inject(Router).createUrlTree(['/', AppPath.Login]);
