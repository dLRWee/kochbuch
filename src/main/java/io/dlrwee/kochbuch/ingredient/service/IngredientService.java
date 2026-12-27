package io.dlrwee.kochbuch.ingredient.service;

import io.dlrwee.kochbuch.ingredient.dto.CreateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.dto.IngredientResponse;
import io.dlrwee.kochbuch.ingredient.dto.UpdateIngredientRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface IngredientService {

    IngredientResponse createIngredient(CreateIngredientRequest request);
    Page<IngredientResponse> getAllIngredients(Pageable pageable);
    IngredientResponse getIngredient(UUID id);
    IngredientResponse updateIngredient(UUID id, UpdateIngredientRequest request);
    void deleteIngredient(UUID id);
}
