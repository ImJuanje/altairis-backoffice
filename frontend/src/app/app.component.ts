import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule,
    MatIconModule, MatButtonModule
  ],
  template: `
    <mat-sidenav-container class="app-container">

      <mat-sidenav mode="side" opened class="sidenav">
        <div class="sidenav-header">
          <div class="logo">
            <span class="logo-icon">✈</span>
            <div>
              <div class="logo-title">Altairis</div>
              <div class="logo-sub">Backoffice</div>
            </div>
          </div>
        </div>

        <mat-nav-list class="nav-list">
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/hoteles" routerLinkActive="active-link">
            <mat-icon matListItemIcon>hotel</mat-icon>
            <span matListItemTitle>Hoteles</span>
          </a>
          <a mat-list-item routerLink="/disponibilidad" routerLinkActive="active-link">
            <mat-icon matListItemIcon>calendar_month</mat-icon>
            <span matListItemTitle>Disponibilidad</span>
          </a>
          <a mat-list-item routerLink="/reservas" routerLinkActive="active-link">
            <mat-icon matListItemIcon>bookmark</mat-icon>
            <span matListItemTitle>Reservas</span>
          </a>
        </mat-nav-list>

        <div class="sidenav-footer">
          <span>v1.0.0 — MVP Demo</span>
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="main-content">
        <router-outlet />
      </mat-sidenav-content>

    </mat-sidenav-container>
  `,
  styles: [`
    .app-container { height: 100vh; }

    .sidenav {
      width: 240px;
      background: #1a1a2e;
      border: none;
      display: flex;
      flex-direction: column;
    }

    .sidenav-header {
      padding: 24px 20px 20px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo-icon {
      font-size: 28px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo-title {
      color: white;
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .logo-sub {
      color: rgba(255,255,255,0.4);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .nav-list {
      flex: 1;
      padding: 12px 8px;
    }

    .nav-list a {
      border-radius: 10px;
      margin-bottom: 4px;
      color: rgba(255,255,255,0.6) !important;
      transition: all 0.2s;
    }

    .nav-list a:hover {
      background: rgba(255,255,255,0.06) !important;
      color: white !important;
    }

    .nav-list a.active-link {
      background: rgba(99,102,241,0.25) !important;
      color: #a5b4fc !important;
    }

    .nav-list mat-icon {
      color: inherit !important;
    }

    .sidenav-footer {
      padding: 16px 20px;
      color: rgba(255,255,255,0.2);
      font-size: 11px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }

    .main-content {
      background: #f5f6fa;
      overflow-y: auto;
    }
  `]
})
export class AppComponent {}