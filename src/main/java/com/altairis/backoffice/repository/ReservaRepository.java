package com.altairis.backoffice.repository;

import com.altairis.backoffice.model.Reserva;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    @Query("SELECT r FROM Reserva r " +
           "JOIN FETCH r.hotel h " +
           "JOIN FETCH r.tipoHabitacion tr " +
           "WHERE (:hotelId IS NULL OR h.id = :hotelId) " +
           "AND (:estado IS NULL OR r.estado = :estado) " +
           "AND (:desde IS NULL OR r.fechaEntrada >= :desde) " +
           "AND (:hasta IS NULL OR r.fechaSalida <= :hasta)")
    Page<Reserva> findWithFilters(@Param("hotelId") Long hotelId,
                                   @Param("estado") Reserva.Estado estado,
                                   @Param("desde") LocalDate desde,
                                   @Param("hasta") LocalDate hasta,
                                   Pageable pageable);

    // Para el dashboard: reservas de hoy
    @Query("SELECT r FROM Reserva r JOIN FETCH r.hotel WHERE r.fechaEntrada = :hoy AND r.estado != 'CANCELADA'")
    List<Reserva> findCheckInsHoy(@Param("hoy") LocalDate hoy);

    @Query("SELECT r FROM Reserva r JOIN FETCH r.hotel WHERE r.fechaSalida = :hoy AND r.estado != 'CANCELADA'")
    List<Reserva> findCheckOutsHoy(@Param("hoy") LocalDate hoy);

    // Conteos para KPIs
    long countByEstado(Reserva.Estado estado);
}