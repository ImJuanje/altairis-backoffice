package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.DisponibilidadDTO;
import com.altairis.backoffice.model.Disponibilidad;
import com.altairis.backoffice.model.TipoHabitacion;
import com.altairis.backoffice.repository.DisponibilidadRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DisponibilidadService {

    private final DisponibilidadRepository disponibilidadRepository;
    private final TipoHabitacionService tipoHabitacionService;

    public List<Disponibilidad> findByHotelAndFechas(Long hotelId, LocalDate desde, LocalDate hasta) {
        return disponibilidadRepository.findByHotelIdAndFechaBetween(hotelId, desde, hasta);
    }

    public List<Disponibilidad> findByTipoHabitacion(Long tipoHabitacionId) {
        return disponibilidadRepository.findByTipoHabitacionId(tipoHabitacionId);
    }

    @Transactional
    public Disponibilidad save(DisponibilidadDTO dto) {
        TipoHabitacion tipo = tipoHabitacionService.findById(dto.getTipoHabitacionId());
        Disponibilidad disp = Disponibilidad.builder()
                .tipoHabitacion(tipo)
                .fecha(dto.getFecha())
                .totalHabitaciones(dto.getTotalHabitaciones())
                .habitacionesDisponibles(dto.getHabitacionesDisponibles())
                .build();
        return disponibilidadRepository.save(disp);
    }

    @Transactional
    public Disponibilidad update(Long id, DisponibilidadDTO dto) {
        Disponibilidad disp = disponibilidadRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Disponibilidad no encontrada: " + id));
        disp.setTotalHabitaciones(dto.getTotalHabitaciones());
        disp.setHabitacionesDisponibles(dto.getHabitacionesDisponibles());
        return disponibilidadRepository.save(disp);
    }

    @Transactional
    public void delete(Long id) {
        disponibilidadRepository.deleteById(id);
    }
}