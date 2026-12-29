package io.dlrwee.kochbuch.recipestep.repository;

import io.dlrwee.kochbuch.recipestep.entity.RecipeStep;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RecipeStepRepository extends JpaRepository<RecipeStep, UUID> {

    List<RecipeStep> findAllByRecipeId(UUID recipeId, Sort sort);
    Optional<RecipeStep> findByRecipeIdAndId(UUID recipeId, UUID id);
    Optional<RecipeStep> findTopByRecipeIdOrderByOrderNumberDesc(UUID recipeId);
    boolean existsByRecipeIdAndOrderNumberAndIdNot(UUID recipeId, Integer orderNumber, UUID id);
    void deleteByRecipeId(UUID recipeId);
}
