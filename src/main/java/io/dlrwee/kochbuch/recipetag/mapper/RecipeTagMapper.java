package io.dlrwee.kochbuch.recipetag.mapper;

import io.dlrwee.kochbuch.recipetag.dto.CreateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.dto.UpdateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;

public interface RecipeTagMapper {

    RecipeTag toEntity(CreateRecipeTagRequest request);
    RecipeTagResponse toResponse(RecipeTag recipeTag);
    void updateEntity(RecipeTag recipeTag, UpdateRecipeTagRequest request);
}
