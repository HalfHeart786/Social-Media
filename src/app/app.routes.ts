import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { PostComponent } from './post/post.component';
import { LoginComponent } from './login/login.component';
import { ProfileComponent } from './profile/profile.component';
import { authGuard } from './auth/auth.guard';
import { AppPath } from './app.paths';

export const routes: Routes = [
    { path: AppPath.Home, component: HomeComponent },
    { path: AppPath.Posts, component: PostComponent, canActivate: [authGuard] },
    { path: AppPath.Profile, component: ProfileComponent, canActivate: [authGuard] },
    { path: AppPath.Login, component: LoginComponent }
];
