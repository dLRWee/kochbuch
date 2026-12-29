package io.dlrwee.kochbuch.recipetag.repository;

import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface RecipeTagRepository extends JpaRepository<RecipeTag, UUID> {

    Page<RecipeTag> findAllByOwnerId(UUID ownerId, Pageable pageable);
    Optional<RecipeTag> findByIdAndOwnerId(UUID id, UUID ownerId);
    boolean existsByTitleAndOwnerId(String title, UUID ownerId);
    boolean existsByTitleAndOwnerIdAndIdNot(String title, UUID ownerId, UUID id);
}
