package io.dlrwee.kochbuch.recipe.repository;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface RecipeRepository extends JpaRepository<Recipe, UUID> {

    Page<Recipe> findAllByOwnerId(UUID ownerId, Pageable pageable);
    Optional<Recipe> findByIdAndOwnerId(UUID id, UUID ownerId);
    boolean existsByIdAndOwnerId(UUID id, UUID ownerId);
    boolean existsByTitleAndOwnerId(String title, UUID ownerId);
    boolean existsByTitleAndOwnerIdAndIdNot(String title, UUID ownerId, UUID id);
}
