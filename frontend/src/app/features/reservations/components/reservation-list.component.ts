import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReservaService } from '../../../core/services/services';
import { HotelService } from '../../../core/services/hotel.service';
import { Reserva, Hotel } from '../../../core/models/models';
import { ReservationFormComponent } from './reservation-form.component';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatTableModule, MatPaginatorModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule,
    MatDialogModule, MatSnackBarModule, MatTooltipModule, MatMenuModule,
    MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Reservas</h1>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Nueva reserva
        </button>
      </div>

      <!-- Filtros -->
      <div class="card filters-card" [formGroup]="filterForm">
        <div class="filters-row">
          <mat-form-field appearance="outline">
            <mat-label>Hotel</mat-label>
            <mat-select formControlName="hotelId">
              <mat-option [value]="null">Todos</mat-option>
              <mat-option *ngFor="let h of hoteles" [value]="h.id">{{ h.nombre }}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Estado</mat-label>
            <mat-select formControlName="estado">
              <mat-option [value]="null">Todos</mat-option>
              <mat-option value="PENDIENTE">Pendiente</mat-option>
              <mat-option value="CONFIRMADA">Confirmada</mat-option>
              <mat-option value="CANCELADA">Cancelada</mat-option>
            </mat-select>
          </mat-form-field>
          <button mat-stroked-button (click)="clearFilters()">
            <mat-icon>clear</mat-icon> Limpiar
          </button>
        </div>
      </div>

      <!-- Tabla -->
      <div class="card table-card">
        <div class="loading-overlay" *ngIf="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>

        <table mat-table [dataSource]="dataSource">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let r"><span class="id-badge">#{{ r.id }}</span></td>
          </ng-container>

          <ng-container matColumnDef="cliente">
            <th mat-header-cell *matHeaderCellDef>Cliente</th>
            <td mat-cell *matCellDef="let r">
              <div class="client-name">{{ r.nombreCliente }}</div>
              <div class="client-email">{{ r.email }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="hotel">
            <th mat-header-cell *matHeaderCellDef>Hotel / Habitación</th>
            <td mat-cell *matCellDef="let r">
              <div class="hotel-name">{{ r.hotel?.nombre }}</div>
              <div class="room-name">{{ r.tipoHabitacion?.nombre }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="fechas">
            <th mat-header-cell *matHeaderCellDef>Estancia</th>
            <td mat-cell *matCellDef="let r">
              <div class="fechas">
                <mat-icon style="font-size:14px;vertical-align:middle;color:#94a3b8">calendar_today</mat-icon>
                {{ r.fechaEntrada | date:'dd/MM/yy' }} → {{ r.fechaSalida | date:'dd/MM/yy' }}
              </div>
              <div class="noches">{{ getNights(r.fechaEntrada, r.fechaSalida) }} noches</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="precio">
            <th mat-header-cell *matHeaderCellDef>Total</th>
            <td mat-cell *matCellDef="let r">
              <span class="price">{{ r.precioTotal | currency:'EUR':'symbol':'1.2-2' }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="estado">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let r">
              <span class="badge" [ngClass]="'badge-' + r.estado.toLowerCase()">
                {{ r.estado }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let r">
              <button mat-icon-button [matMenuTriggerFor]="menu" matTooltip="Cambiar estado">
                <mat-icon>more_vert</mat-icon>
              </button>
              <mat-menu #menu="matMenu">
                <button mat-menu-item (click)="cambiarEstado(r, 'CONFIRMADA')" [disabled]="r.estado === 'CONFIRMADA'">
                  <mat-icon color="primary">check_circle</mat-icon> Confirmar
                </button>
                <button mat-menu-item (click)="cambiarEstado(r, 'CANCELADA')" [disabled]="r.estado === 'CANCELADA'">
                  <mat-icon color="warn">cancel</mat-icon> Cancelar
                </button>
              </mat-menu>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-row" [attr.colspan]="columns.length">
              <mat-icon>bookmark_border</mat-icon>
              <p>No hay reservas</p>
            </td>
          </tr>
        </table>

        <mat-paginator
          [length]="totalElements"
          [pageSize]="pageSize"
          [pageSizeOptions]="[10, 20, 50]"
          (page)="onPageChange($event)"
          showFirstLastButtons>
        </mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .filters-card { margin-bottom: 20px; }
    .filters-row { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
    .filters-row mat-form-field { flex: 1; min-width: 160px; }
    .table-card { padding: 0; position: relative; overflow: hidden; }
    .loading-overlay { position: absolute; inset: 0; background: rgba(255,255,255,0.8); display: flex; align-items: center; justify-content: center; z-index: 10; }
    .id-badge { background: #f1f5f9; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; color: #64748b; }
    .client-name { font-weight: 500; }
    .client-email { font-size: 12px; color: #94a3b8; }
    .hotel-name { font-weight: 500; font-size: 13px; }
    .room-name { font-size: 12px; color: #6366f1; }
    .fechas { font-size: 13px; display: flex; align-items: center; gap: 4px; }
    .noches { font-size: 11px; color: #94a3b8; }
    .price { font-weight: 600; color: #1a1a2e; }
    .empty-row { text-align: center; padding: 48px 0; color: #94a3b8;
      mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 8px; }
    }
  `]
})
export class ReservationListComponent implements OnInit {
  columns = ['id', 'cliente', 'hotel', 'fechas', 'precio', 'estado', 'acciones'];
  dataSource = new MatTableDataSource<Reserva>();
  hoteles: Hotel[] = [];
  totalElements = 0;
  pageSize = 20;
  currentPage = 0;
  loading = false;
  filterForm: FormGroup;

  constructor(
    private reservaService: ReservaService,
    private hotelService: HotelService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({ hotelId: [null], estado: [null] });
  }

  ngOnInit() {
    this.hotelService.getAll({}, 0, 100).subscribe(p => this.hoteles = p.content);
    this.loadReservas();
    this.filterForm.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.currentPage = 0;
      this.loadReservas();
    });
  }

  loadReservas() {
    this.loading = true;
    this.reservaService.getAll(this.filterForm.value, this.currentPage, this.pageSize).subscribe({
      next: page => { this.dataSource.data = page.content; this.totalElements = page.totalElements; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onPageChange(e: PageEvent) { this.currentPage = e.pageIndex; this.pageSize = e.pageSize; this.loadReservas(); }
  clearFilters() { this.filterForm.reset({ hotelId: null, estado: null }); }

  getNights(entrada: string, salida: string): number {
    return Math.round((new Date(salida).getTime() - new Date(entrada).getTime()) / 86400000);
  }

  cambiarEstado(reserva: Reserva, estado: string) {
    this.reservaService.updateEstado(reserva.id, estado).subscribe(() => {
      this.loadReservas();
      this.snackBar.open(`Reserva ${estado.toLowerCase()}`, 'OK', { duration: 3000, panelClass: 'snack-success' });
    });
  }

  openForm() {
    const ref = this.dialog.open(ReservationFormComponent, { width: '560px' });
    ref.afterClosed().subscribe(result => {
      if (result) { this.loadReservas(); this.snackBar.open('Reserva creada', 'OK', { duration: 3000, panelClass: 'snack-success' }); }
    });
  }
}