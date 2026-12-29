package io.dlrwee.kochbuch.recipetag.mapper.impl;

import io.dlrwee.kochbuch.recipetag.dto.CreateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.dto.UpdateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import io.dlrwee.kochbuch.recipetag.mapper.RecipeTagMapper;
import io.dlrwee.kochbuch.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class RecipeTagMapperImpl implements RecipeTagMapper {

    @Override
    public RecipeTag toEntity(CreateRecipeTagRequest request, User owner) {
        return new RecipeTag(request.title(), owner);
    }

    @Override
    public RecipeTagResponse toResponse(RecipeTag recipeTag) {
        return new RecipeTagResponse(
                recipeTag.getId(),
                recipeTag.getTitle(),
                recipeTag.getUpdatedAt(),
                recipeTag.getCreatedAt()
        );
    }

    @Override
    public void updateEntity(RecipeTag recipeTag, UpdateRecipeTagRequest request) {
        recipeTag.rename(request.title());
    }
}
