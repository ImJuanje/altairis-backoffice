package com.altairis.backoffice.repository;

import com.altairis.backoffice.model.TipoHabitacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TipoHabitacionRepository extends JpaRepository<TipoHabitacion, Long> {
    List<TipoHabitacion> findByHotelId(Long hotelId);
}