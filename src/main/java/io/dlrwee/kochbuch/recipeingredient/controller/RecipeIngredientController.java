package io.dlrwee.kochbuch.recipeingredient.controller;

import io.dlrwee.kochbuch.recipeingredient.dto.CreateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.dto.RecipeIngredientResponse;
import io.dlrwee.kochbuch.recipeingredient.dto.UpdateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.service.RecipeIngredientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.SortDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/recipes/{recipeId}/ingredients")
@RequiredArgsConstructor
public class RecipeIngredientController {

    private final RecipeIngredientService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecipeIngredientResponse createRecipeIngredient(
            @PathVariable UUID recipeId,
            @Valid @RequestBody CreateRecipeIngredientRequest request
    ) {
        return service.createRecipeIngredient(recipeId, request);
    }

    @GetMapping
    public List<RecipeIngredientResponse> getAllRecipeIngredients(
            @PathVariable UUID recipeId,
            @SortDefault(sort = "createdAt", direction = Sort.Direction.DESC) Sort sort
    ) {
        return service.getAllRecipeIngredients(recipeId, sort);
    }

    @GetMapping(path = "/{id}")
    public RecipeIngredientResponse getRecipeIngredient(
            @PathVariable UUID recipeId,
            @PathVariable UUID id
    ) {
        return service.getRecipeIngredient(recipeId, id);
    }

    @PutMapping(path = "/{id}")
    public RecipeIngredientResponse updateRecipeIngredient(
            @PathVariable UUID recipeId,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRecipeIngredientRequest request
    ) {
        return service.updateRecipeIngredient(recipeId, id, request);
    }

    @DeleteMapping(path = "/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecipeIngredient(
            @PathVariable UUID recipeId,
            @PathVariable UUID id
    ) {
        service.deleteRecipeIngredient(recipeId, id);
    }
}
