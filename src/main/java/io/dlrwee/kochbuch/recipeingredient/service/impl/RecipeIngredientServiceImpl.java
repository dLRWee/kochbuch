package io.dlrwee.kochbuch.recipeingredient.service.impl;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import io.dlrwee.kochbuch.ingredient.exception.IngredientNotFoundException;
import io.dlrwee.kochbuch.ingredient.repository.IngredientRepository;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipe.exception.RecipeNotFoundException;
import io.dlrwee.kochbuch.recipe.repository.RecipeRepository;
import io.dlrwee.kochbuch.recipeingredient.dto.CreateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.dto.RecipeIngredientResponse;
import io.dlrwee.kochbuch.recipeingredient.dto.UpdateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.entity.RecipeIngredient;
import io.dlrwee.kochbuch.recipeingredient.exception.RecipeIngredientAlreadyExistsException;
import io.dlrwee.kochbuch.recipeingredient.exception.RecipeIngredientNotFoundException;
import io.dlrwee.kochbuch.recipeingredient.mapper.RecipeIngredientMapper;
import io.dlrwee.kochbuch.recipeingredient.repository.RecipeIngredientRepository;
import io.dlrwee.kochbuch.recipeingredient.service.RecipeIngredientService;
import io.dlrwee.kochbuch.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RecipeIngredientServiceImpl implements RecipeIngredientService {

    private final RecipeIngredientRepository repository;
    private final RecipeIngredientMapper mapper;

    private final RecipeRepository recipeRepository;
    private final IngredientRepository ingredientRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public RecipeIngredientResponse createRecipeIngredient(UUID recipeId, CreateRecipeIngredientRequest request) {
        UUID ownerId = currentUserService.getCurrentUserId();
        Recipe recipe = findRecipe(recipeId, ownerId);
        Ingredient ingredient = findIngredient(request.ingredientId(), ownerId);

        if (repository.existsByRecipeIdAndIngredientId(recipeId, request.ingredientId())) {
            throw new RecipeIngredientAlreadyExistsException(recipeId, request.ingredientId());
        }

        RecipeIngredient created = mapper.toEntity(request, recipe, ingredient);
        RecipeIngredient saved = repository.saveAndFlush(created);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeIngredientResponse> getAllRecipeIngredients(UUID recipeId, Sort sort) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        return repository.findAllByRecipeId(recipeId, sort).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeIngredientResponse getRecipeIngredient(UUID recipeId, UUID id) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        return repository.findByRecipeIdAndId(recipeId, id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new RecipeIngredientNotFoundException(recipeId, id));
    }

    @Override
    @Transactional
    public RecipeIngredientResponse updateRecipeIngredient(
            UUID recipeId,
            UUID id,
            UpdateRecipeIngredientRequest request
    ) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        RecipeIngredient recipeIngredient = repository.findByRecipeIdAndId(recipeId, id)
                .orElseThrow(() -> new RecipeIngredientNotFoundException(recipeId, id));
        mapper.updateEntity(recipeIngredient, request);
        RecipeIngredient saved = repository.saveAndFlush(recipeIngredient);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRecipeIngredient(UUID recipeId, UUID id) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        RecipeIngredient recipeIngredient = repository.findByRecipeIdAndId(recipeId, id)
                .orElseThrow(() -> new RecipeIngredientNotFoundException(recipeId, id));

        repository.delete(recipeIngredient);
    }

    private Recipe findRecipe(UUID id, UUID ownerId) {
        return recipeRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new RecipeNotFoundException(id));
    }

    private Ingredient findIngredient(UUID id, UUID ownerId) {
        return ingredientRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new IngredientNotFoundException(id));
    }

    private void ensureRecipeExists(UUID id, UUID ownerId) {
        if (!recipeRepository.existsByIdAndOwnerId(id, ownerId)) {
            throw new RecipeNotFoundException(id);
        }
    }
}
