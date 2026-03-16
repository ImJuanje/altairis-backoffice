import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { TipoHabitacionService } from '../../../core/services/services';
import { HotelService } from '../../../core/services/hotel.service';
import { TipoHabitacion, Hotel } from '../../../core/models/models';
import { RoomFormComponent } from './room-form.component';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDialogModule,
    MatSnackBarModule, MatTooltipModule, MatCardModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div class="header-left">
          <a mat-icon-button routerLink="/hoteles">
            <mat-icon>arrow_back</mat-icon>
          </a>
          <div>
            <h1>Habitaciones</h1>
            <div class="hotel-subtitle" *ngIf="hotel">
              <mat-icon style="font-size:14px;vertical-align:middle">hotel</mat-icon>
              {{ hotel.nombre }} — {{ hotel.ciudad }}
            </div>
          </div>
        </div>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Nueva habitación
        </button>
      </div>

      <div class="card table-card">
        <table mat-table [dataSource]="dataSource">
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef>Tipo</th>
            <td mat-cell *matCellDef="let r">
              <div class="room-name">{{ r.nombre }}</div>
              <div class="room-desc">{{ r.descripcion }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="capacidad">
            <th mat-header-cell *matHeaderCellDef>Capacidad</th>
            <td mat-cell *matCellDef="let r">
              <mat-icon style="font-size:16px;vertical-align:middle;color:#6366f1">person</mat-icon>
              {{ r.capacidad }} {{ r.capacidad === 1 ? 'persona' : 'personas' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="precio">
            <th mat-header-cell *matHeaderCellDef>Precio / noche</th>
            <td mat-cell *matCellDef="let r">
              <span class="price">{{ r.precioPorNoche | currency:'EUR':'symbol':'1.2-2' }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let r">
              <button mat-icon-button (click)="openForm(r)" matTooltip="Editar">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteRoom(r)" matTooltip="Eliminar">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>

          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-row" [attr.colspan]="columns.length">
              <mat-icon>king_bed</mat-icon>
              <p>No hay habitaciones registradas</p>
              <button mat-raised-button color="primary" (click)="openForm()">Añadir primera habitación</button>
            </td>
          </tr>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .header-left { display: flex; align-items: center; gap: 8px; }
    .hotel-subtitle { font-size: 13px; color: #64748b; display: flex; align-items: center; gap: 4px; }
    .table-card { padding: 0; }
    .room-name { font-weight: 500; }
    .room-desc { font-size: 12px; color: #94a3b8; }
    .price { font-weight: 600; color: #6366f1; font-size: 16px; }
    .empty-row { text-align: center; padding: 48px 0; color: #94a3b8;
      mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 8px; }
      p { margin-bottom: 16px; }
    }
  `]
})
export class RoomListComponent implements OnInit {
  columns = ['nombre', 'capacidad', 'precio', 'acciones'];
  dataSource = new MatTableDataSource<TipoHabitacion>();
  hotel: Hotel | null = null;
  hotelId!: number;

  constructor(
    private route: ActivatedRoute,
    private tipoService: TipoHabitacionService,
    private hotelService: HotelService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.hotelId = Number(this.route.snapshot.paramMap.get('id'));
    this.hotelService.getById(this.hotelId).subscribe(h => this.hotel = h);
    this.loadRooms();
  }

  loadRooms() {
    this.tipoService.getByHotel(this.hotelId).subscribe(rooms => {
      this.dataSource.data = rooms;
    });
  }

  openForm(room?: TipoHabitacion) {
    const ref = this.dialog.open(RoomFormComponent, {
      width: '480px',
      data: { room, hotelId: this.hotelId }
    });
    ref.afterClosed().subscribe(result => {
      if (result) { this.loadRooms(); this.snackBar.open('Habitación guardada', 'OK', { duration: 3000, panelClass: 'snack-success' }); }
    });
  }

  deleteRoom(room: TipoHabitacion) {
    if (!confirm(`¿Eliminar "${room.nombre}"?`)) return;
    this.tipoService.delete(room.id).subscribe(() => {
      this.loadRooms();
      this.snackBar.open('Habitación eliminada', 'OK', { duration: 3000 });
    });
  }
}