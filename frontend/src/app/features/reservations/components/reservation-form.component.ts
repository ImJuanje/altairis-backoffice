import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { ReservaService, TipoHabitacionService } from '../../../core/services/services';
import { HotelService } from '../../../core/services/hotel.service';
import { Hotel, TipoHabitacion } from '../../../core/models/models';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatIconModule
  ],
  template: `
    <h2 mat-dialog-title><mat-icon>bookmark_add</mat-icon> Nueva reserva</h2>
    <mat-dialog-content [formGroup]="form">
      <mat-form-field appearance="outline" class="full">
        <mat-label>Hotel *</mat-label>
        <mat-select formControlName="hotelId" (selectionChange)="onHotelChange($event.value)">
          <mat-option *ngFor="let h of hoteles" [value]="h.id">{{ h.nombre }}</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="full">
        <mat-label>Tipo de habitación *</mat-label>
        <mat-select formControlName="tipoHabitacionId" [disabled]="!tipos.length">
          <mat-option *ngFor="let t of tipos" [value]="t.id">
            {{ t.nombre }} — {{ t.precioPorNoche | currency:'EUR':'symbol':'1.0-0' }}/noche
          </mat-option>
        </mat-select>
      </mat-form-field>
      <div class="two-cols">
        <mat-form-field appearance="outline">
          <mat-label>Nombre del cliente *</mat-label>
          <input matInput formControlName="nombreCliente">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Email *</mat-label>
          <input matInput formControlName="email" type="email">
          <mat-error>Email inválido</mat-error>
        </mat-form-field>
      </div>
      <div class="two-cols">
        <mat-form-field appearance="outline">
          <mat-label>Fecha entrada *</mat-label>
          <input matInput [matDatepicker]="pickerIn" formControlName="fechaEntrada">
          <mat-datepicker-toggle matSuffix [for]="pickerIn"></mat-datepicker-toggle>
          <mat-datepicker #pickerIn></mat-datepicker>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Fecha salida *</mat-label>
          <input matInput [matDatepicker]="pickerOut" formControlName="fechaSalida">
          <mat-datepicker-toggle matSuffix [for]="pickerOut"></mat-datepicker-toggle>
          <mat-datepicker #pickerOut></mat-datepicker>
        </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid || saving">
        {{ saving ? 'Guardando...' : 'Crear reserva' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.full { width: 100%; } .two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } h2 mat-icon { vertical-align: middle; margin-right: 8px; } mat-dialog-content { min-width: 460px; }`]
})
export class ReservationFormComponent implements OnInit {
  form: FormGroup;
  hoteles: Hotel[] = [];
  tipos: TipoHabitacion[] = [];
  saving = false;

  constructor(
    private fb: FormBuilder,
    private reservaService: ReservaService,
    private hotelService: HotelService,
    private tipoService: TipoHabitacionService,
    private dialogRef: MatDialogRef<ReservationFormComponent>
  ) {
    this.form = this.fb.group({
      hotelId: [null, Validators.required],
      tipoHabitacionId: [null, Validators.required],
      nombreCliente: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      fechaEntrada: [null, Validators.required],
      fechaSalida: [null, Validators.required]
    });
  }

  ngOnInit() {
    this.hotelService.getAll({ activo: true }, 0, 100).subscribe(p => this.hoteles = p.content);
  }

  onHotelChange(hotelId: number) {
    this.tipos = [];
    this.form.patchValue({ tipoHabitacionId: null });
    this.tipoService.getByHotel(hotelId).subscribe(t => this.tipos = t);
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const v = this.form.value;
    const payload = {
      ...v,
      fechaEntrada: this.formatDate(v.fechaEntrada),
      fechaSalida: this.formatDate(v.fechaSalida)
    };
    this.reservaService.create(payload).subscribe({
      next: () => this.dialogRef.close(true),
      error: () => { this.saving = false; }
    });
  }

  private formatDate(d: Date): string {
    return d.toISOString().split('T')[0];
  }
}