import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { authGuard } from './auth/auth.guard';
import { AppPath } from './app.paths';

export const routes: Routes = [
    { path: AppPath.Home, component: HomeComponent },
    { path: AppPath.Posts, loadComponent: () => import('./post/post.component').then(m => m.PostComponent), canActivate: [authGuard] },
    { path: AppPath.Profile, loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent), canActivate: [authGuard] },
    { path: AppPath.Login, loadComponent: () => import('./login/login.component').then(m => m.LoginComponent) }
];
