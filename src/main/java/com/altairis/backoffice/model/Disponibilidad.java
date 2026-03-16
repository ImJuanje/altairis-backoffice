package com.altairis.backoffice.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "disponibilidad", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"tipo_habitacion_id", "fecha"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Disponibilidad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tipo_habitacion_id", nullable = false)
    private TipoHabitacion tipoHabitacion;

    @NotNull
    @Column(nullable = false)
    private LocalDate fecha;

    @Min(0)
    @Column(name = "total_habitaciones", nullable = false)
    private Integer totalHabitaciones;

    @Min(0)
    @Column(name = "habitaciones_disponibles", nullable = false)
    private Integer habitacionesDisponibles;
}