import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HotelService } from '../../../core/services/hotel.service';
import { Hotel } from '../../../core/models/models';
import { HotelFormComponent } from './hotel-form.component';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatDialogModule,
    MatSnackBarModule, MatChipsModule, MatTooltipModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Hoteles</h1>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Nuevo hotel
        </button>
      </div>

      <!-- Filtros -->
      <div class="card filters-card" [formGroup]="filterForm">
        <div class="filters-row">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Buscar por nombre</mat-label>
            <input matInput formControlName="nombre" placeholder="Ej: Palacio Real">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Ciudad</mat-label>
            <input matInput formControlName="ciudad" placeholder="Ej: Madrid">
          </mat-form-field>
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>País</mat-label>
            <input matInput formControlName="pais" placeholder="Ej: España">
          </mat-form-field>
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Estado</mat-label>
            <mat-select formControlName="activo">
              <mat-option [value]="null">Todos</mat-option>
              <mat-option [value]="true">Activos</mat-option>
              <mat-option [value]="false">Inactivos</mat-option>
            </mat-select>
          </mat-form-field>
          <button mat-stroked-button (click)="clearFilters()">
            <mat-icon>clear</mat-icon> Limpiar
          </button>
        </div>
        <div class="results-info" *ngIf="!loading">
          {{ totalElements }} hotel{{ totalElements !== 1 ? 'es' : '' }} encontrado{{ totalElements !== 1 ? 's' : '' }}
        </div>
      </div>

      <!-- Tabla -->
      <div class="card table-card">
        <div class="loading-overlay" *ngIf="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>

        <table mat-table [dataSource]="dataSource">
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef>Hotel</th>
            <td mat-cell *matCellDef="let h">
              <div class="hotel-name">{{ h.nombre }}</div>
              <div class="hotel-address">{{ h.direccion }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="ubicacion">
            <th mat-header-cell *matHeaderCellDef>Ubicación</th>
            <td mat-cell *matCellDef="let h">
              <mat-icon style="font-size:14px;vertical-align:middle;color:#94a3b8">location_on</mat-icon>
              {{ h.ciudad }}, {{ h.pais }}
            </td>
          </ng-container>

          <ng-container matColumnDef="categoria">
            <th mat-header-cell *matHeaderCellDef>Categoría</th>
            <td mat-cell *matCellDef="let h">
              <span class="stars">{{ getStars(h.categoria) }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="activo">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let h">
              <span class="badge" [class.badge-confirmada]="h.activo" [class.badge-cancelada]="!h.activo">
                {{ h.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let h">
              <button mat-icon-button color="primary" [routerLink]="['/hoteles', h.id, 'habitaciones']"
                matTooltip="Ver habitaciones">
                <mat-icon>king_bed</mat-icon>
              </button>
              <button mat-icon-button (click)="openForm(h)" matTooltip="Editar">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteHotel(h)" matTooltip="Desactivar">
                <mat-icon>block</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>

          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-row" [attr.colspan]="columns.length">
              <mat-icon>hotel_class</mat-icon>
              <p>No se encontraron hoteles</p>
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
    .filter-field { flex: 1; min-width: 160px; }
    .results-info { font-size: 13px; color: #64748b; margin-top: 4px; }

    .table-card { padding: 0; position: relative; overflow: hidden; }
    .loading-overlay {
      position: absolute; inset: 0; background: rgba(255,255,255,0.8);
      display: flex; align-items: center; justify-content: center; z-index: 10;
    }

    .hotel-name { font-weight: 500; color: #1a1a2e; }
    .hotel-address { font-size: 12px; color: #94a3b8; }

    .empty-row { text-align: center; padding: 48px 0; color: #94a3b8;
      mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 8px; }
      p { font-size: 14px; }
    }
  `]
})
export class HotelListComponent implements OnInit {
  columns = ['nombre', 'ubicacion', 'categoria', 'activo', 'acciones'];
  dataSource = new MatTableDataSource<Hotel>();
  totalElements = 0;
  pageSize = 20;
  currentPage = 0;
  loading = false;
  filterForm: FormGroup;

  constructor(
    private hotelService: HotelService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({ nombre: [''], ciudad: [''], pais: [''], activo: [null] });
  }

  ngOnInit() {
    this.loadHoteles();
    this.filterForm.valueChanges.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 0;
      this.loadHoteles();
    });
  }

  loadHoteles() {
    this.loading = true;
    this.hotelService.getAll(this.filterForm.value, this.currentPage, this.pageSize).subscribe({
      next: page => {
        this.dataSource.data = page.content;
        this.totalElements = page.totalElements;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  onPageChange(e: PageEvent) {
    this.currentPage = e.pageIndex;
    this.pageSize = e.pageSize;
    this.loadHoteles();
  }

  clearFilters() {
    this.filterForm.reset({ nombre: '', ciudad: '', pais: '', activo: null });
  }

  getStars(n: number): string {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  openForm(hotel?: Hotel) {
    const ref = this.dialog.open(HotelFormComponent, {
      width: '520px',
      data: hotel
    });
    ref.afterClosed().subscribe(result => {
      if (result) { this.loadHoteles(); this.snackBar.open(hotel ? 'Hotel actualizado' : 'Hotel creado', 'OK', { duration: 3000, panelClass: 'snack-success' }); }
    });
  }

  deleteHotel(hotel: Hotel) {
    if (!confirm(`¿Desactivar "${hotel.nombre}"?`)) return;
    this.hotelService.delete(hotel.id).subscribe(() => {
      this.loadHoteles();
      this.snackBar.open('Hotel desactivado', 'OK', { duration: 3000 });
    });
  }
}