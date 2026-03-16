import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReservaService } from '../../../core/services/services';
import { HotelService } from '../../../core/services/hotel.service';
import { DashboardStats } from '../../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Dashboard</h1>
        <span class="date-label">{{ today | date:'EEEE, d MMMM yyyy':'':'es' }}</span>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid" *ngIf="stats; else loading">
        <div class="kpi-card purple">
          <div class="kpi-icon"><mat-icon>bookmark</mat-icon></div>
          <div class="kpi-info">
            <div class="kpi-value">{{ stats.totalReservas }}</div>
            <div class="kpi-label">Total reservas</div>
          </div>
        </div>
        <div class="kpi-card green">
          <div class="kpi-icon"><mat-icon>check_circle</mat-icon></div>
          <div class="kpi-info">
            <div class="kpi-value">{{ stats.reservasConfirmadas }}</div>
            <div class="kpi-label">Confirmadas</div>
          </div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-icon"><mat-icon>schedule</mat-icon></div>
          <div class="kpi-info">
            <div class="kpi-value">{{ stats.reservasPendientes }}</div>
            <div class="kpi-label">Pendientes</div>
          </div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-icon"><mat-icon>hotel</mat-icon></div>
          <div class="kpi-info">
            <div class="kpi-value">{{ totalHoteles }}</div>
            <div class="kpi-label">Hoteles activos</div>
          </div>
        </div>
        <div class="kpi-card teal">
          <div class="kpi-icon"><mat-icon>login</mat-icon></div>
          <div class="kpi-info">
            <div class="kpi-value">{{ stats.checkInsHoy }}</div>
            <div class="kpi-label">Check-ins hoy</div>
          </div>
        </div>
        <div class="kpi-card coral">
          <div class="kpi-icon"><mat-icon>logout</mat-icon></div>
          <div class="kpi-info">
            <div class="kpi-value">{{ stats.checkOutsHoy }}</div>
            <div class="kpi-label">Check-outs hoy</div>
          </div>
        </div>
      </div>

      <ng-template #loading>
        <div class="loading-center">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      </ng-template>

      <!-- Estado operativo -->
      <div class="section-grid" *ngIf="stats">
        <div class="card">
          <h3 class="section-title">
            <mat-icon>pie_chart</mat-icon>
            Estado de reservas
          </h3>
          <div class="estado-bars" *ngIf="stats.totalReservas > 0">
            <div class="bar-item">
              <div class="bar-label">
                <span class="dot green"></span>
                <span>Confirmadas</span>
                <span class="bar-pct">{{ getPct(stats.reservasConfirmadas) }}%</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill green" [style.width.%]="getPct(stats.reservasConfirmadas)"></div>
              </div>
            </div>
            <div class="bar-item">
              <div class="bar-label">
                <span class="dot amber"></span>
                <span>Pendientes</span>
                <span class="bar-pct">{{ getPct(stats.reservasPendientes) }}%</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill amber" [style.width.%]="getPct(stats.reservasPendientes)"></div>
              </div>
            </div>
            <div class="bar-item">
              <div class="bar-label">
                <span class="dot red"></span>
                <span>Canceladas</span>
                <span class="bar-pct">{{ getPct(stats.totalReservas - stats.reservasConfirmadas - stats.reservasPendientes) }}%</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill red" [style.width.%]="getPct(stats.totalReservas - stats.reservasConfirmadas - stats.reservasPendientes)"></div>
              </div>
            </div>
          </div>
          <div class="empty-state" *ngIf="stats.totalReservas === 0">
            Sin reservas registradas
          </div>
        </div>

        <div class="card">
          <h3 class="section-title">
            <mat-icon>today</mat-icon>
            Actividad de hoy
          </h3>
          <div class="activity-list">
            <div class="activity-item checkin">
              <div class="activity-icon"><mat-icon>login</mat-icon></div>
              <div class="activity-info">
                <div class="activity-value">{{ stats.checkInsHoy }}</div>
                <div class="activity-desc">Check-ins pendientes</div>
              </div>
              <a mat-stroked-button routerLink="/reservas" class="activity-btn">Ver</a>
            </div>
            <div class="activity-item checkout">
              <div class="activity-icon"><mat-icon>logout</mat-icon></div>
              <div class="activity-info">
                <div class="activity-value">{{ stats.checkOutsHoy }}</div>
                <div class="activity-desc">Check-outs de hoy</div>
              </div>
              <a mat-stroked-button routerLink="/reservas" class="activity-btn">Ver</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Accesos rápidos -->
      <div class="card quick-access">
        <h3 class="section-title"><mat-icon>bolt</mat-icon> Accesos rápidos</h3>
        <div class="quick-grid">
          <a mat-raised-button routerLink="/hoteles" color="primary" class="quick-btn">
            <mat-icon>add</mat-icon> Nuevo hotel
          </a>
          <a mat-raised-button routerLink="/reservas" color="accent" class="quick-btn">
            <mat-icon>add</mat-icon> Nueva reserva
          </a>
          <a mat-raised-button routerLink="/disponibilidad" class="quick-btn">
            <mat-icon>calendar_month</mat-icon> Ver disponibilidad
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .date-label { color: #64748b; font-size: 14px; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .kpi-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      border-left: 4px solid transparent;
      transition: transform 0.2s;
      &:hover { transform: translateY(-2px); }
      &.purple { border-color: #6366f1; .kpi-icon { background: #ede9fe; color: #6366f1; } }
      &.green  { border-color: #10b981; .kpi-icon { background: #d1fae5; color: #10b981; } }
      &.amber  { border-color: #f59e0b; .kpi-icon { background: #fef3c7; color: #f59e0b; } }
      &.blue   { border-color: #3b82f6; .kpi-icon { background: #dbeafe; color: #3b82f6; } }
      &.teal   { border-color: #14b8a6; .kpi-icon { background: #ccfbf1; color: #14b8a6; } }
      &.coral  { border-color: #f97316; .kpi-icon { background: #ffedd5; color: #f97316; } }
    }

    .kpi-icon {
      width: 48px; height: 48px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }

    .kpi-value { font-size: 28px; font-weight: 700; color: #1a1a2e; }
    .kpi-label { font-size: 13px; color: #64748b; margin-top: 2px; }

    .loading-center { display: flex; justify-content: center; padding: 60px; }

    .section-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }

    .section-title {
      display: flex; align-items: center; gap: 8px;
      font-size: 16px; font-weight: 600; color: #1a1a2e;
      margin-bottom: 20px;
      mat-icon { color: #6366f1; font-size: 20px; }
    }

    .bar-item { margin-bottom: 16px; }
    .bar-label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #475569; margin-bottom: 6px; }
    .bar-pct { margin-left: auto; font-weight: 600; color: #1a1a2e; }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
      &.green { background: #10b981; }
      &.amber { background: #f59e0b; }
      &.red   { background: #ef4444; }
    }
    .bar-track { height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 4px; transition: width 1s ease;
      &.green { background: #10b981; }
      &.amber { background: #f59e0b; }
      &.red   { background: #ef4444; }
    }

    .activity-list { display: flex; flex-direction: column; gap: 12px; }
    .activity-item {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 16px; border-radius: 10px;
      &.checkin  { background: #f0fdf4; }
      &.checkout { background: #fff7ed; }
    }
    .activity-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      .checkin &  { background: #d1fae5; color: #10b981; }
      .checkout & { background: #ffedd5; color: #f97316; }
    }
    .activity-value { font-size: 22px; font-weight: 700; }
    .activity-desc  { font-size: 12px; color: #64748b; }
    .activity-btn   { margin-left: auto; }

    .quick-access { margin-bottom: 0; }
    .quick-grid { display: flex; gap: 12px; flex-wrap: wrap; }
    .quick-btn { display: flex; align-items: center; gap: 6px; }

    .empty-state { text-align: center; color: #94a3b8; padding: 20px; }

    @media (max-width: 768px) {
      .section-grid { grid-template-columns: 1fr; }
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  totalHoteles = 0;
  today = new Date();

  constructor(
    private reservaService: ReservaService,
    private hotelService: HotelService
  ) {}

  ngOnInit() {
    this.reservaService.getDashboard().subscribe(s => this.stats = s);
    this.hotelService.getAll({ activo: true }, 0, 1).subscribe(p => this.totalHoteles = p.totalElements);
  }

  getPct(value: number): number {
    if (!this.stats || this.stats.totalReservas === 0) return 0;
    return Math.round((value / this.stats.totalReservas) * 100);
  }
}