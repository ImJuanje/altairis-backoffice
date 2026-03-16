package com.altairis.backoffice.dto;

import com.altairis.backoffice.model.Reserva;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ReservaDTO {
    @NotNull
    private Long tipoHabitacionId;

    @NotNull
    private Long hotelId;

    @NotBlank
    private String nombreCliente;

    @Email @NotBlank
    private String email;

    @NotNull
    private LocalDate fechaEntrada;

    @NotNull
    private LocalDate fechaSalida;

    private Reserva.Estado estado;
}