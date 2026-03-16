package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.TipoHabitacionDTO;
import com.altairis.backoffice.model.Hotel;
import com.altairis.backoffice.model.TipoHabitacion;
import com.altairis.backoffice.repository.TipoHabitacionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TipoHabitacionService {

    private final TipoHabitacionRepository tipoHabitacionRepository;
    private final HotelService hotelService;

    public List<TipoHabitacion> findByHotelId(Long hotelId) {
        return tipoHabitacionRepository.findByHotelId(hotelId);
    }

    public TipoHabitacion findById(Long id) {
        return tipoHabitacionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Tipo de habitación no encontrado: " + id));
    }

    @Transactional
    public TipoHabitacion create(TipoHabitacionDTO dto) {
        Hotel hotel = hotelService.findById(dto.getHotelId());
        TipoHabitacion tipo = TipoHabitacion.builder()
                .hotel(hotel)
                .nombre(dto.getNombre())
                .descripcion(dto.getDescripcion())
                .capacidad(dto.getCapacidad())
                .precioPorNoche(dto.getPrecioPorNoche())
                .build();
        return tipoHabitacionRepository.save(tipo);
    }

    @Transactional
    public TipoHabitacion update(Long id, TipoHabitacionDTO dto) {
        TipoHabitacion tipo = findById(id);
        tipo.setNombre(dto.getNombre());
        tipo.setDescripcion(dto.getDescripcion());
        tipo.setCapacidad(dto.getCapacidad());
        tipo.setPrecioPorNoche(dto.getPrecioPorNoche());
        return tipoHabitacionRepository.save(tipo);
    }

    @Transactional
    public void delete(Long id) {
        tipoHabitacionRepository.deleteById(id);
    }
}