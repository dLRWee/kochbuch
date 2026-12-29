package io.dlrwee.kochbuch.recipe.mapper.impl;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipe.mapper.RecipeMapper;
import io.dlrwee.kochbuch.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class RecipeMapperImpl implements RecipeMapper {

    @Override
    public Recipe toEntity(CreateRecipeRequest request, User owner) {
        return new Recipe(request.title(), owner);
    }

    @Override
    public RecipeResponse toResponse(Recipe recipe) {
        return new RecipeResponse(
                recipe.getId(),
                recipe.getTitle(),
                recipe.getUpdatedAt(),
                recipe.getCreatedAt()
        );
    }

    @Override
    public void updateEntity(Recipe recipe, UpdateRecipeRequest request) {
        recipe.rename(request.title());
    }
}
