package io.dlrwee.kochbuch.recipe.repository;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RecipeRepository extends JpaRepository<Recipe, UUID> {

    boolean existsByTitle(String title);
    boolean existsByTitleAndIdNot(String title, UUID id);
}
