package io.dlrwee.kochbuch.ingredient.controller;

import io.dlrwee.kochbuch.ingredient.dto.CreateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.dto.IngredientResponse;
import io.dlrwee.kochbuch.ingredient.dto.UpdateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.service.IngredientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/ingredients")
@RequiredArgsConstructor
public class IngredientController {

    private final IngredientService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IngredientResponse createIngredient(@Valid @RequestBody CreateIngredientRequest request) {
        return service.createIngredient(request);
    }

    @GetMapping
    public Page<IngredientResponse> getAllIngredients(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return service.getAllIngredients(pageable);
    }

    @GetMapping(path = "/{id}")
    public IngredientResponse getIngredient(@PathVariable UUID id) {
        return service.getIngredient(id);
    }

    @PutMapping(path = "/{id}")
    public IngredientResponse updateIngredient(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateIngredientRequest request
    ) {
        return service.updateIngredient(id, request);
    }

    @DeleteMapping(path = "/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteIngredient(@PathVariable UUID id) {
        service.deleteIngredient(id);
    }
}
