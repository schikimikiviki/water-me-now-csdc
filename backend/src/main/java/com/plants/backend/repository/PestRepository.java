package com.plants.backend.repository;

import com.plants.backend.data.entities.Common_pest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PestRepository extends JpaRepository<Common_pest, Long> {

    List<Common_pest> findByUserId(Integer userId);

    Optional<Common_pest> findByIdAndUserId(Long id, Integer userId);

    @Query("SELECT p FROM Common_pest p WHERE p.id IN :ids AND p.user.id = :userId")
    List<Common_pest> findAllByIdAndUserId(@Param("ids") Collection<Long> ids, @Param("userId") Integer userId);
}
