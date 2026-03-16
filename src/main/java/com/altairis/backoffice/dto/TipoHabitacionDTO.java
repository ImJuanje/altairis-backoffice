package com.altairis.backoffice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class TipoHabitacionDTO {
    @NotNull
    private Long hotelId;

    @NotBlank
    private String nombre;

    private String descripcion;

    @NotNull @Min(1)
    private Integer capacidad;

    @NotNull @DecimalMin("0.0")
    private BigDecimal precioPorNoche;
}