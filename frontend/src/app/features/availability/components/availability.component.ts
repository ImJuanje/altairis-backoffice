import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DisponibilidadService } from '../../../core/services/services';
import { HotelService } from '../../../core/services/hotel.service';
import { Hotel, Disponibilidad } from '../../../core/models/models';

interface GridRow {
  tipoNombre: string;
  dias: { disponibilidad: Disponibilidad | null; fecha: string }[];
}

@Component({
  selector: 'app-availability',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatFormFieldModule,
    MatSelectModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Disponibilidad e inventario</h1>
      </div>

      <!-- Filtros -->
      <div class="card filters-card" [formGroup]="filterForm">
        <div class="filters-row">
          <mat-form-field appearance="outline" style="flex:2">
            <mat-label>Hotel *</mat-label>
            <mat-select formControlName="hotelId">
              <mat-option *ngFor="let h of hoteles" [value]="h.id">{{ h.nombre }}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Mes</mat-label>
            <mat-select formControlName="mes">
              <mat-option *ngFor="let m of meses; let i = index" [value]="i+1">{{ m }}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Año</mat-label>
            <mat-select formControlName="anio">
              <mat-option *ngFor="let a of anios" [value]="a">{{ a }}</mat-option>
            </mat-select>
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="loadGrid()" [disabled]="filterForm.invalid || loading">
            <mat-icon>search</mat-icon> Ver disponibilidad
          </button>
        </div>
        <!-- Leyenda -->
        <div class="leyenda">
          <span class="leg-item"><span class="leg-dot alta"></span> Alta (>5)</span>
          <span class="leg-item"><span class="leg-dot media"></span> Media (2-5)</span>
          <span class="leg-item"><span class="leg-dot baja"></span> Baja (1)</span>
          <span class="leg-item"><span class="leg-dot cero"></span> Sin disponibilidad</span>
          <span class="leg-item"><span class="leg-dot sin-datos"></span> Sin datos</span>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading-center" *ngIf="loading">
        <mat-spinner diameter="48"></mat-spinner>
        <p>Cargando inventario...</p>
      </div>

      <!-- Grid de disponibilidad -->
      <div class="card grid-card" *ngIf="gridRows.length > 0 && !loading">
        <div class="grid-wrapper">
          <table class="availability-grid">
            <thead>
              <tr>
                <th class="room-header">Tipo habitación</th>
                <th *ngFor="let d of diasDelMes" class="day-header"
                    [class.weekend]="isWeekend(d)" [class.today]="isToday(d)">
                  <div class="day-num">{{ d | date:'d' }}</div>
                  <div class="day-name">{{ d | date:'EEE':'':'es' }}</div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of gridRows">
                <td class="room-cell">{{ row.tipoNombre }}</td>
                <td *ngFor="let dia of row.dias" class="avail-cell"
                    [ngClass]="getCellClass(dia.disponibilidad)"
                    [title]="getCellTitle(dia.disponibilidad)">
                  <span class="avail-num" *ngIf="dia.disponibilidad">
                    {{ dia.disponibilidad.habitacionesDisponibles }}/{{ dia.disponibilidad.totalHabitaciones }}
                  </span>
                  <span class="avail-num no-data" *ngIf="!dia.disponibilidad">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Empty state -->
      <div class="card empty-card" *ngIf="gridRows.length === 0 && !loading && searched">
        <mat-icon>event_busy</mat-icon>
        <p>No hay datos de disponibilidad para este período</p>
      </div>
    </div>
  `,
  styles: [`
    .filters-card { margin-bottom: 20px; }
    .filters-row { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; margin-bottom: 12px; }
    .leyenda { display: flex; gap: 16px; flex-wrap: wrap; }
    .leg-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #64748b; }
    .leg-dot { width: 12px; height: 12px; border-radius: 3px;
      &.alta     { background: #10b981; }
      &.media    { background: #f59e0b; }
      &.baja     { background: #f97316; }
      &.cero     { background: #ef4444; }
      &.sin-datos { background: #e2e8f0; }
    }

    .loading-center { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 60px; color: #94a3b8; }

    .grid-card { padding: 0; overflow: hidden; }
    .grid-wrapper { overflow-x: auto; }

    .availability-grid {
      border-collapse: collapse;
      min-width: 100%;
      font-size: 12px;
    }

    .room-header {
      position: sticky; left: 0; z-index: 2;
      background: #f8fafc; padding: 12px 16px;
      font-weight: 600; color: #64748b; text-transform: uppercase;
      font-size: 11px; letter-spacing: 0.5px;
      border-bottom: 2px solid #e2e8f0;
      white-space: nowrap; min-width: 160px;
    }

    .day-header {
      padding: 8px 4px; text-align: center; min-width: 44px;
      border-bottom: 2px solid #e2e8f0;
      font-weight: 500; color: #64748b;
      background: #f8fafc;
      &.weekend { background: #fef9f0; }
      &.today { background: #ede9fe; .day-num { color: #6366f1; font-weight: 700; } }
    }

    .day-num { font-size: 14px; font-weight: 600; color: #1a1a2e; }
    .day-name { font-size: 10px; text-transform: uppercase; color: #94a3b8; }

    .room-cell {
      position: sticky; left: 0; z-index: 1;
      background: white; padding: 10px 16px;
      font-weight: 500; font-size: 13px;
      border-bottom: 1px solid #f1f5f9;
      white-space: nowrap;
    }

    .avail-cell {
      text-align: center; padding: 6px 4px;
      border-bottom: 1px solid #f1f5f9;
      border-left: 1px solid #f8fafc;
      cursor: default; transition: opacity 0.15s;
      &:hover { opacity: 0.8; }
      &.avail-alta  { background: #d1fae5; }
      &.avail-media { background: #fef3c7; }
      &.avail-baja  { background: #ffedd5; }
      &.avail-cero  { background: #fee2e2; }
      &.avail-none  { background: #f8fafc; }
    }

    .avail-num { font-size: 11px; font-weight: 600; color: #1a1a2e; }
    .no-data { color: #cbd5e1; font-weight: 400; }

    .empty-card { text-align: center; padding: 60px; color: #94a3b8;
      mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 12px; }
    }
  `]
})
export class AvailabilityComponent implements OnInit {
  hoteles: Hotel[] = [];
  gridRows: GridRow[] = [];
  diasDelMes: Date[] = [];
  loading = false;
  searched = false;
  filterForm: FormGroup;
  meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  anios = [2024, 2025, 2026];

  constructor(
    private fb: FormBuilder,
    private hotelService: HotelService,
    private dispService: DisponibilidadService,
    private snackBar: MatSnackBar
  ) {
    const now = new Date();
    this.filterForm = this.fb.group({
      hotelId: [null, Validators.required],
      mes: [now.getMonth() + 1],
      anio: [now.getFullYear()]
    });
  }

  ngOnInit() {
    this.hotelService.getAll({ activo: true }, 0, 100).subscribe(p => this.hoteles = p.content);
  }

  loadGrid() {
    const { hotelId, mes, anio } = this.filterForm.value;
    const desde = new Date(anio, mes - 1, 1);
    const hasta = new Date(anio, mes, 0);

    this.diasDelMes = [];
    for (let d = new Date(desde); d <= hasta; d.setDate(d.getDate() + 1)) {
      this.diasDelMes.push(new Date(d));
    }

    this.loading = true;
    this.searched = true;
    this.dispService.getByHotelAndFechas(hotelId, this.fmt(desde), this.fmt(hasta)).subscribe({
      next: (data: Disponibilidad[]) => {
        const byTipo = new Map<string, Map<string, Disponibilidad>>();
        data.forEach(d => {
          const tipo = d.tipoHabitacion.nombre;
          if (!byTipo.has(tipo)) byTipo.set(tipo, new Map());
          byTipo.get(tipo)!.set(d.fecha, d);
        });

        this.gridRows = Array.from(byTipo.entries()).map(([tipoNombre, fechaMap]) => ({
          tipoNombre,
          dias: this.diasDelMes.map(date => ({
            disponibilidad: fechaMap.get(this.fmt(date)) || null,
            fecha: this.fmt(date)
          }))
        }));
        this.loading = false;
      },
      error: () => { this.loading = false; this.snackBar.open('Error al cargar disponibilidad', 'OK', { duration: 3000 }); }
    });
  }

  getCellClass(d: Disponibilidad | null): string {
    if (!d) return 'avail-none';
    if (d.habitacionesDisponibles === 0) return 'avail-cero';
    if (d.habitacionesDisponibles === 1) return 'avail-baja';
    if (d.habitacionesDisponibles <= 5) return 'avail-media';
    return 'avail-alta';
  }

  getCellTitle(d: Disponibilidad | null): string {
    if (!d) return 'Sin datos';
    return `Disponibles: ${d.habitacionesDisponibles} / ${d.totalHabitaciones}`;
  }

  isWeekend(d: Date): boolean { return d.getDay() === 0 || d.getDay() === 6; }
  isToday(d: Date): boolean { const t = new Date(); return d.toDateString() === t.toDateString(); }
  private fmt(d: Date): string { return d.toISOString().split('T')[0]; }
}