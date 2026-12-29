package io.dlrwee.kochbuch.ingredient.repository;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface IngredientRepository extends JpaRepository<Ingredient, UUID> {

    Page<Ingredient> findAllByOwnerId(UUID ownerId, Pageable pageable);
    Optional<Ingredient> findByIdAndOwnerId(UUID id, UUID ownerId);
    boolean existsByTitleAndOwnerId(String title, UUID ownerId);
    boolean existsByTitleAndOwnerIdAndIdNot(String title, UUID ownerId, UUID id);
}
