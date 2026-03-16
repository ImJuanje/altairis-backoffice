package com.altairis.backoffice.repository;

import com.altairis.backoffice.model.Hotel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface HotelRepository extends JpaRepository<Hotel, Long> {

    @Query("SELECT h FROM Hotel h WHERE " +
           "(:nombre IS NULL OR LOWER(h.nombre) LIKE LOWER(CONCAT('%', CAST(:nombre AS string), '%'))) AND " +
           "(:ciudad IS NULL OR LOWER(h.ciudad) LIKE LOWER(CONCAT('%', CAST(:ciudad AS string), '%'))) AND " +
           "(:pais IS NULL OR LOWER(h.pais) LIKE LOWER(CONCAT('%', CAST(:pais AS string), '%'))) AND " +
           "(:activo IS NULL OR h.activo = :activo)")
    Page<Hotel> findWithFilters(@Param("nombre") String nombre,
                                 @Param("ciudad") String ciudad,
                                 @Param("pais") String pais,
                                 @Param("activo") Boolean activo,
                                 Pageable pageable);
}