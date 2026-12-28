package io.dlrwee.kochbuch.recipetag.controller;

import io.dlrwee.kochbuch.recipetag.dto.CreateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.dto.UpdateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.service.RecipeTagService;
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
@RequestMapping(path = "/api/v1/recipe-tags")
@RequiredArgsConstructor
public class RecipeTagController {

    private final RecipeTagService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecipeTagResponse createRecipeTag(@Valid @RequestBody CreateRecipeTagRequest request) {
        return service.createRecipeTag(request);
    }

    @GetMapping
    public Page<RecipeTagResponse> getAllRecipeTags(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return service.getAllRecipeTags(pageable);
    }

    @GetMapping(path = "/{id}")
    public RecipeTagResponse getRecipeTag(@PathVariable UUID id) {
        return service.getRecipeTag(id);
    }

    @PutMapping(path = "/{id}")
    public RecipeTagResponse updateRecipeTag(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRecipeTagRequest request
    ) {
        return service.updateRecipeTag(id, request);
    }

    @DeleteMapping(path = "/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecipeTag(@PathVariable UUID id) {
        service.deleteRecipeTag(id);
    }
}
