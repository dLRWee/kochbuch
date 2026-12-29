package io.dlrwee.kochbuch.recipetag.mapper;

import io.dlrwee.kochbuch.recipetag.dto.CreateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.dto.UpdateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import io.dlrwee.kochbuch.user.entity.User;

public interface RecipeTagMapper {

    RecipeTag toEntity(CreateRecipeTagRequest request, User owner);
    RecipeTagResponse toResponse(RecipeTag recipeTag);
    void updateEntity(RecipeTag recipeTag, UpdateRecipeTagRequest request);
}
