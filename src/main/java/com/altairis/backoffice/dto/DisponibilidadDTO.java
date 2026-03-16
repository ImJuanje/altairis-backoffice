package com.altairis.backoffice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class DisponibilidadDTO {
    @NotNull
    private Long tipoHabitacionId;

    @NotNull
    private LocalDate fecha;

    @NotNull @Min(0)
    private Integer totalHabitaciones;

    @NotNull @Min(0)
    private Integer habitacionesDisponibles;
}