import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TipoHabitacionService } from '../../../core/services/services';
import { TipoHabitacion } from '../../../core/models/models';

@Component({
  selector: 'app-room-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>king_bed</mat-icon>
      {{ isEdit ? 'Editar habitación' : 'Nueva habitación' }}
    </h2>
    <mat-dialog-content [formGroup]="form">
      <mat-form-field appearance="outline" class="full">
        <mat-label>Tipo de habitación *</mat-label>
        <input matInput formControlName="nombre" placeholder="Ej: Suite Junior">
        <mat-error>Obligatorio</mat-error>
      </mat-form-field>
      <mat-form-field appearance="outline" class="full">
        <mat-label>Descripción</mat-label>
        <textarea matInput formControlName="descripcion" rows="2"></textarea>
      </mat-form-field>
      <div class="two-cols">
        <mat-form-field appearance="outline">
          <mat-label>Capacidad (personas) *</mat-label>
          <input matInput type="number" formControlName="capacidad" min="1">
          <mat-error>Mínimo 1</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Precio / noche (€) *</mat-label>
          <input matInput type="number" formControlName="precioPorNoche" min="0" step="0.01">
          <mat-error>Requerido</mat-error>
        </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid || saving">
        {{ saving ? 'Guardando...' : 'Guardar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.full { width: 100%; } .two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } h2 mat-icon { vertical-align: middle; margin-right: 8px; } mat-dialog-content { min-width: 380px; }`]
})
export class RoomFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private tipoService: TipoHabitacionService,
    private dialogRef: MatDialogRef<RoomFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { room?: TipoHabitacion; hotelId: number }
  ) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      capacidad: [2, [Validators.required, Validators.min(1)]],
      precioPorNoche: [null, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    if (this.data.room) {
      this.isEdit = true;
      this.form.patchValue(this.data.room);
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const payload = { ...this.form.value, hotelId: this.data.hotelId };
    const op = this.isEdit
      ? this.tipoService.update(this.data.room!.id, payload)
      : this.tipoService.create(payload);
    op.subscribe({ next: () => this.dialogRef.close(true), error: () => { this.saving = false; } });
  }
}