package com.altairis.backoffice.repository;

import com.altairis.backoffice.model.Disponibilidad;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DisponibilidadRepository extends JpaRepository<Disponibilidad, Long> {

    @Query("SELECT d FROM Disponibilidad d " +
           "JOIN FETCH d.tipoHabitacion tr " +
           "WHERE tr.hotel.id = :hotelId " +
           "AND d.fecha BETWEEN :desde AND :hasta " +
           "ORDER BY d.fecha, tr.nombre")
    List<Disponibilidad> findByHotelIdAndFechaBetween(@Param("hotelId") Long hotelId,
                                                       @Param("desde") LocalDate desde,
                                                       @Param("hasta") LocalDate hasta);

    List<Disponibilidad> findByTipoHabitacionId(Long tipoHabitacionId);
}