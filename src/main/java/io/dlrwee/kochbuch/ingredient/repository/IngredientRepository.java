package io.dlrwee.kochbuch.ingredient.repository;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface IngredientRepository extends JpaRepository<Ingredient, UUID> {

    boolean existsByTitle(String title);
    boolean existsByTitleAndIdNot(String title, UUID id);
}
