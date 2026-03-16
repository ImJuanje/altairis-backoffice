package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.HotelDTO;
import com.altairis.backoffice.model.Hotel;
import com.altairis.backoffice.repository.HotelRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class HotelService {

    private final HotelRepository hotelRepository;

    public Page<Hotel> findAll(String nombre, String ciudad, String pais, Boolean activo, Pageable pageable) {
        return hotelRepository.findWithFilters(nombre, ciudad, pais, activo, pageable);
    }

    public Hotel findById(Long id) {
        return hotelRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Hotel no encontrado: " + id));
    }

    @Transactional
    public Hotel create(HotelDTO dto) {
        Hotel hotel = Hotel.builder()
                .nombre(dto.getNombre())
                .pais(dto.getPais())
                .ciudad(dto.getCiudad())
                .categoria(dto.getCategoria())
                .direccion(dto.getDireccion())
                .activo(dto.getActivo() != null ? dto.getActivo() : true)
                .build();
        return hotelRepository.save(hotel);
    }

    @Transactional
    public Hotel update(Long id, HotelDTO dto) {
        Hotel hotel = findById(id);
        hotel.setNombre(dto.getNombre());
        hotel.setPais(dto.getPais());
        hotel.setCiudad(dto.getCiudad());
        hotel.setCategoria(dto.getCategoria());
        hotel.setDireccion(dto.getDireccion());
        if (dto.getActivo() != null) hotel.setActivo(dto.getActivo());
        return hotelRepository.save(hotel);
    }

    @Transactional
    public void delete(Long id) {
        Hotel hotel = findById(id);
        hotel.setActivo(false);
        hotelRepository.save(hotel); // Soft delete
    }

    public long count() {
        return hotelRepository.count();
    }
}