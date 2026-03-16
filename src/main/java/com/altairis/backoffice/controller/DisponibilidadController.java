package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.DisponibilidadDTO;
import com.altairis.backoffice.model.Disponibilidad;
import com.altairis.backoffice.service.DisponibilidadService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/disponibilidad")
@RequiredArgsConstructor
public class DisponibilidadController {

    private final DisponibilidadService disponibilidadService;

    @GetMapping
    public List<Disponibilidad> getByHotelAndFechas(
            @RequestParam Long hotelId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return disponibilidadService.findByHotelAndFechas(hotelId, desde, hasta);
    }

    @PostMapping
    public ResponseEntity<Disponibilidad> save(@Valid @RequestBody DisponibilidadDTO dto) {
        return ResponseEntity.ok(disponibilidadService.save(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Disponibilidad> update(@PathVariable Long id, @Valid @RequestBody DisponibilidadDTO dto) {
        return ResponseEntity.ok(disponibilidadService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        disponibilidadService.delete(id);
        return ResponseEntity.noContent().build();
    }
}