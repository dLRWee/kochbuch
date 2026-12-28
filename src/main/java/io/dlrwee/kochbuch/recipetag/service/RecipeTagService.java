package io.dlrwee.kochbuch.recipetag.service;

import io.dlrwee.kochbuch.recipetag.dto.CreateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.dto.UpdateRecipeTagRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface RecipeTagService {

    RecipeTagResponse createRecipeTag(CreateRecipeTagRequest request);
    Page<RecipeTagResponse> getAllRecipeTags(Pageable pageable);
    RecipeTagResponse getRecipeTag(UUID id);
    RecipeTagResponse updateRecipeTag(UUID id, UpdateRecipeTagRequest request);
    void deleteRecipeTag(UUID id);
}
