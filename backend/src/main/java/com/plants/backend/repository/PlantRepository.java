package com.plants.backend.repository;

import com.plants.backend.data.entities.Plant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PlantRepository extends JpaRepository<Plant, Long> {

    List<Plant> findByUserId(Integer userId);

    Optional<Plant> findByIdAndUserId(Long id, Integer userId);

    @Query("SELECT p FROM Plant p WHERE p.id IN :ids AND p.user.id = :userId")
    List<Plant> findAllByIdAndUserId(@Param("ids") Collection<Long> ids, @Param("userId") Integer userId);
}
