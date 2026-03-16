package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.TipoHabitacionDTO;
import com.altairis.backoffice.model.TipoHabitacion;
import com.altairis.backoffice.service.TipoHabitacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tipos-habitacion")
@RequiredArgsConstructor
public class TipoHabitacionController {

    private final TipoHabitacionService tipoHabitacionService;

    @GetMapping
    public List<TipoHabitacion> getByHotel(@RequestParam Long hotelId) {
        return tipoHabitacionService.findByHotelId(hotelId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TipoHabitacion> getById(@PathVariable Long id) {
        return ResponseEntity.ok(tipoHabitacionService.findById(id));
    }

    @PostMapping
    public ResponseEntity<TipoHabitacion> create(@Valid @RequestBody TipoHabitacionDTO dto) {
        return ResponseEntity.ok(tipoHabitacionService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TipoHabitacion> update(@PathVariable Long id, @Valid @RequestBody TipoHabitacionDTO dto) {
        return ResponseEntity.ok(tipoHabitacionService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tipoHabitacionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}