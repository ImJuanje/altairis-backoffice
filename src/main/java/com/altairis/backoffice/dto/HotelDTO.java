package com.altairis.backoffice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class HotelDTO {
    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El país es obligatorio")
    private String pais;

    @NotBlank(message = "La ciudad es obligatoria")
    private String ciudad;

    @NotNull @Min(1) @Max(5)
    private Integer categoria;

    private String direccion;
    private Boolean activo;
}