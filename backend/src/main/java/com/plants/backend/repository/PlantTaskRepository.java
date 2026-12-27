package com.plants.backend.repository;

import com.plants.backend.data.entities.PlantTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PlantTaskRepository extends JpaRepository<PlantTask, Long> {

    @Query("SELECT pt FROM PlantTask pt WHERE pt.user.id = :userId OR (pt.user IS NULL AND pt.plant.user.id = :userId)")
    List<PlantTask> findAllByOwnerId(@Param("userId") Integer userId);

    @Query("SELECT pt FROM PlantTask pt WHERE pt.id = :id AND (pt.user.id = :userId OR (pt.user IS NULL AND pt.plant.user.id = :userId))")
    Optional<PlantTask> findByIdAndOwnerId(@Param("id") Long id, @Param("userId") Integer userId);

    @Query("SELECT pt FROM PlantTask pt WHERE pt.id IN :ids AND (pt.user.id = :userId OR (pt.user IS NULL AND pt.plant.user.id = :userId))")
    List<PlantTask> findAllByIdAndOwnerId(@Param("ids") Collection<Long> ids, @Param("userId") Integer userId);
}
