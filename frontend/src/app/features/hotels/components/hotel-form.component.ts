import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { HotelService } from '../../../core/services/hotel.service';
import { Hotel } from '../../../core/models/models';

@Component({
  selector: 'app-hotel-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatSlideToggleModule, MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>{{ isEdit ? 'edit' : 'add_business' }}</mat-icon>
      {{ isEdit ? 'Editar hotel' : 'Nuevo hotel' }}
    </h2>

    <mat-dialog-content [formGroup]="form">
      <div class="form-row">
        <mat-form-field appearance="outline">
          <mat-label>Nombre del hotel *</mat-label>
          <input matInput formControlName="nombre" placeholder="Hotel Palacio Real">
          <mat-error *ngIf="form.get('nombre')?.hasError('required')">Obligatorio</mat-error>
        </mat-form-field>
      </div>

      <div class="form-row two-cols">
        <mat-form-field appearance="outline">
          <mat-label>País *</mat-label>
          <input matInput formControlName="pais" placeholder="España">
          <mat-error *ngIf="form.get('pais')?.hasError('required')">Obligatorio</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Ciudad *</mat-label>
          <input matInput formControlName="ciudad" placeholder="Madrid">
          <mat-error *ngIf="form.get('ciudad')?.hasError('required')">Obligatorio</mat-error>
        </mat-form-field>
      </div>

      <div class="form-row">
        <mat-form-field appearance="outline">
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion" placeholder="Calle Gran Vía, 1">
        </mat-form-field>
      </div>

      <div class="form-row">
        <mat-form-field appearance="outline">
          <mat-label>Categoría (estrellas) *</mat-label>
          <mat-select formControlName="categoria">
            <mat-option [value]="1">★ 1 estrella</mat-option>
            <mat-option [value]="2">★★ 2 estrellas</mat-option>
            <mat-option [value]="3">★★★ 3 estrellas</mat-option>
            <mat-option [value]="4">★★★★ 4 estrellas</mat-option>
            <mat-option [value]="5">★★★★★ 5 estrellas</mat-option>
          </mat-select>
          <mat-error *ngIf="form.get('categoria')?.hasError('required')">Obligatorio</mat-error>
        </mat-form-field>
      </div>

      <div class="toggle-row">
        <mat-slide-toggle formControlName="activo" color="primary">
          Hotel activo
        </mat-slide-toggle>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-stroked-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid || saving">
        {{ saving ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear hotel') }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 mat-icon { vertical-align: middle; margin-right: 8px; }
    mat-dialog-content { min-width: 420px; padding-top: 8px !important; }
    .form-row { margin-bottom: 4px; mat-form-field { width: 100%; } }
    .two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .toggle-row { padding: 8px 0 4px; }
  `]
})
export class HotelFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private hotelService: HotelService,
    private dialogRef: MatDialogRef<HotelFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Hotel | null
  ) {
    this.form = this.fb.group({
      nombre:    ['', Validators.required],
      pais:      ['', Validators.required],
      ciudad:    ['', Validators.required],
      direccion: [''],
      categoria: [3, Validators.required],
      activo:    [true]
    });
  }

  ngOnInit() {
    if (this.data) {
      this.isEdit = true;
      this.form.patchValue(this.data);
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const op = this.isEdit
      ? this.hotelService.update(this.data!.id, this.form.value)
      : this.hotelService.create(this.form.value);

    op.subscribe({
      next: () => this.dialogRef.close(true),
      error: () => { this.saving = false; }
    });
  }
}