package io.dlrwee.kochbuch.recipeingredient.repository;

import io.dlrwee.kochbuch.recipeingredient.entity.RecipeIngredient;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RecipeIngredientRepository extends JpaRepository<RecipeIngredient, UUID> {

    @EntityGraph(attributePaths = "ingredient")
    List<RecipeIngredient> findAllByRecipeId(UUID recipeId, Sort sort);

    @EntityGraph(attributePaths = "ingredient")
    Optional<RecipeIngredient> findByRecipeIdAndId(UUID recipeId, UUID id);

    boolean existsByRecipeIdAndIngredientId(UUID recipeId, UUID ingredientId);

    boolean existsByIngredientId(UUID ingredientId);

    void deleteByRecipeId(UUID recipeId);
}
