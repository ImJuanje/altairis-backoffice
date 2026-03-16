package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.ReservaDTO;
import com.altairis.backoffice.model.Reserva;
import com.altairis.backoffice.service.ReservaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/reservas")
@RequiredArgsConstructor
public class ReservaController {

    private final ReservaService reservaService;

    @GetMapping
    public Page<Reserva> getAll(
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) Reserva.Estado estado,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return reservaService.findAll(hotelId, estado, desde, hasta,
                PageRequest.of(page, size, Sort.by("fechaCreacion").descending()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reserva> getById(@PathVariable Long id) {
        return ResponseEntity.ok(reservaService.findById(id));
    }

    @PostMapping
    public ResponseEntity<Reserva> create(@Valid @RequestBody ReservaDTO dto) {
        return ResponseEntity.ok(reservaService.create(dto));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<Reserva> updateEstado(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Reserva.Estado estado = Reserva.Estado.valueOf(body.get("estado"));
        return ResponseEntity.ok(reservaService.updateEstado(id, estado));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reservaService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // Dashboard endpoint
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(Map.of(
                "checkInsHoy", reservaService.getCheckInsHoy().size(),
                "checkOutsHoy", reservaService.getCheckOutsHoy().size(),
                "reservasPendientes", reservaService.countByEstado(Reserva.Estado.PENDIENTE),
                "reservasConfirmadas", reservaService.countByEstado(Reserva.Estado.CONFIRMADA),
                "totalReservas", reservaService.countTotal()
        ));
    }
}