package io.dlrwee.kochbuch.recipe.controller;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipe.service.RecipeService;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/recipes")
@RequiredArgsConstructor
public class RecipeController {

    private final RecipeService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecipeResponse createRecipe(@Valid @RequestBody CreateRecipeRequest request) {
        return service.createRecipe(request);
    }

    @GetMapping
    public Page<RecipeResponse> getAllRecipes(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return service.getAllRecipes(pageable);
    }

    @GetMapping(path = "/{id}")
    public RecipeResponse getRecipe(@PathVariable UUID id) {
        return service.getRecipe(id);
    }

    @PutMapping(path = "/{id}")
    public RecipeResponse updateRecipe(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRecipeRequest request
    ) {
        return service.updateRecipe(id, request);
    }

    @DeleteMapping(path = "/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecipe(@PathVariable UUID id) {
        service.deleteRecipe(id);
    }

    @GetMapping(path = "/{recipeId}/tags")
    public List<RecipeTagResponse> getAllTagsOfRecipe(@PathVariable UUID recipeId) {
        return service.getAllTagsOfRecipe(recipeId);
    }

    @PostMapping(path = "/{recipeId}/tags/{tagId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addTagToRecipe(@PathVariable UUID recipeId, @PathVariable UUID tagId) {
        service.addTagToRecipe(recipeId, tagId);
    }

    @DeleteMapping(path = "/{recipeId}/tags/{tagId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeTagFromRecipe(@PathVariable UUID recipeId, @PathVariable UUID tagId) {
        service.removeTagFromRecipe(recipeId, tagId);
    }
}
