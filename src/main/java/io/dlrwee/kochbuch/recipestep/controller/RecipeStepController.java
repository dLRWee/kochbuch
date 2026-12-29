package io.dlrwee.kochbuch.recipestep.controller;

import io.dlrwee.kochbuch.recipestep.dto.CreateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.dto.RecipeStepResponse;
import io.dlrwee.kochbuch.recipestep.dto.ReorderRecipeStepsRequest;
import io.dlrwee.kochbuch.recipestep.dto.UpdateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.service.RecipeStepService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.SortDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/recipes/{recipeId}/steps")
@RequiredArgsConstructor
public class RecipeStepController {

    private final RecipeStepService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecipeStepResponse createRecipeStep(
            @PathVariable UUID recipeId,
            @Valid @RequestBody CreateRecipeStepRequest request
    ) {
        return service.createRecipeStep(recipeId, request);
    }

    @GetMapping
    public List<RecipeStepResponse> getAllRecipeSteps(
            @PathVariable UUID recipeId,
            @SortDefault(sort = "orderNumber", direction = Sort.Direction.ASC) Sort sort
    ) {
        return service.getAllRecipeSteps(recipeId, sort);
    }

    @GetMapping(path = "/{id}")
    public RecipeStepResponse getRecipeStep(
            @PathVariable UUID recipeId,
            @PathVariable UUID id
    ) {
        return service.getRecipeStep(recipeId, id);
    }

    @PutMapping(path = "/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reorderRecipeSteps(
            @PathVariable UUID recipeId,
            @Valid @RequestBody ReorderRecipeStepsRequest request
    ) {
        service.reorderRecipeSteps(recipeId, request);
    }

    @PutMapping(path = "/{id}")
    public RecipeStepResponse updateRecipeStep(
            @PathVariable UUID recipeId,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRecipeStepRequest request
    ) {
        return service.updateRecipeStep(recipeId, id, request);
    }

    @DeleteMapping(path = "/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecipeStep(
            @PathVariable UUID recipeId,
            @PathVariable UUID id
    ) {
        service.deleteRecipeStep(recipeId, id);
    }
}
