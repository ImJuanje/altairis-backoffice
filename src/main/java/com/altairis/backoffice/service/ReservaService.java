package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.ReservaDTO;
import com.altairis.backoffice.model.Hotel;
import com.altairis.backoffice.model.Reserva;
import com.altairis.backoffice.model.TipoHabitacion;
import com.altairis.backoffice.repository.ReservaRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final HotelService hotelService;
    private final TipoHabitacionService tipoHabitacionService;

    public Page<Reserva> findAll(Long hotelId, Reserva.Estado estado, LocalDate desde, LocalDate hasta, Pageable pageable) {
        return reservaRepository.findWithFilters(hotelId, estado, desde, hasta, pageable);
    }

    public Reserva findById(Long id) {
        return reservaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reserva no encontrada: " + id));
    }

    @Transactional
    public Reserva create(ReservaDTO dto) {
        Hotel hotel = hotelService.findById(dto.getHotelId());
        TipoHabitacion tipo = tipoHabitacionService.findById(dto.getTipoHabitacionId());

        long noches = ChronoUnit.DAYS.between(dto.getFechaEntrada(), dto.getFechaSalida());
        BigDecimal precioTotal = tipo.getPrecioPorNoche().multiply(BigDecimal.valueOf(noches));

        Reserva reserva = Reserva.builder()
                .hotel(hotel)
                .tipoHabitacion(tipo)
                .nombreCliente(dto.getNombreCliente())
                .email(dto.getEmail())
                .fechaEntrada(dto.getFechaEntrada())
                .fechaSalida(dto.getFechaSalida())
                .estado(dto.getEstado() != null ? dto.getEstado() : Reserva.Estado.PENDIENTE)
                .precioTotal(precioTotal)
                .build();
        return reservaRepository.save(reserva);
    }

    @Transactional
    public Reserva updateEstado(Long id, Reserva.Estado estado) {
        Reserva reserva = findById(id);
        reserva.setEstado(estado);
        return reservaRepository.save(reserva);
    }

    @Transactional
    public void delete(Long id) {
        reservaRepository.deleteById(id);
    }

    // Dashboard KPIs
    public List<Reserva> getCheckInsHoy() {
        return reservaRepository.findCheckInsHoy(LocalDate.now());
    }

    public List<Reserva> getCheckOutsHoy() {
        return reservaRepository.findCheckOutsHoy(LocalDate.now());
    }

    public long countByEstado(Reserva.Estado estado) {
        return reservaRepository.countByEstado(estado);
    }

    public long countTotal() {
        return reservaRepository.count();
    }
}