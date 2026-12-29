package io.dlrwee.kochbuch.recipe.service.impl;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipe.exception.RecipeAlreadyExistsException;
import io.dlrwee.kochbuch.recipe.exception.RecipeNotFoundException;
import io.dlrwee.kochbuch.recipe.exception.TooManyTagsException;
import io.dlrwee.kochbuch.recipe.mapper.RecipeMapper;
import io.dlrwee.kochbuch.recipe.repository.RecipeRepository;
import io.dlrwee.kochbuch.recipe.service.RecipeService;
import io.dlrwee.kochbuch.recipeingredient.repository.RecipeIngredientRepository;
import io.dlrwee.kochbuch.recipestep.repository.RecipeStepRepository;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import io.dlrwee.kochbuch.recipetag.exception.RecipeTagNotFoundException;
import io.dlrwee.kochbuch.recipetag.mapper.RecipeTagMapper;
import io.dlrwee.kochbuch.recipetag.repository.RecipeTagRepository;
import io.dlrwee.kochbuch.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RecipeServiceImpl implements RecipeService {

    private static final int MAX_TAGS_FOR_RECIPE = 5;

    private final RecipeRepository repository;
    private final RecipeMapper mapper;

    private final RecipeTagRepository tagRepository;
    private final RecipeTagMapper tagMapper;

    private final RecipeIngredientRepository recipeIngredientRepository;
    private final RecipeStepRepository recipeStepRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public RecipeResponse createRecipe(CreateRecipeRequest request) {
        UUID ownerId = currentUserService.getCurrentUserId();
        if (repository.existsByTitleAndOwnerId(request.title(), ownerId)) {
            throw new RecipeAlreadyExistsException(request.title());
        }

        Recipe created = mapper.toEntity(request, currentUserService.getCurrentUserReference());
        Recipe saved = repository.saveAndFlush(created);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<RecipeResponse> getAllRecipes(Pageable pageable) {
        UUID ownerId = currentUserService.getCurrentUserId();
        return repository.findAllByOwnerId(ownerId, pageable).map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeResponse getRecipe(UUID id) {
        UUID ownerId = currentUserService.getCurrentUserId();
        return repository.findByIdAndOwnerId(id, ownerId)
                .map(mapper::toResponse)
                .orElseThrow(() -> new RecipeNotFoundException(id));
    }

    @Override
    @Transactional
    public RecipeResponse updateRecipe(UUID id, UpdateRecipeRequest request) {
        UUID ownerId = currentUserService.getCurrentUserId();
        Recipe recipe = findRecipe(id, ownerId);

        if (repository.existsByTitleAndOwnerIdAndIdNot(request.title(), ownerId, id)) {
            throw new RecipeAlreadyExistsException(request.title());
        }

        mapper.updateEntity(recipe, request);
        Recipe saved = repository.saveAndFlush(recipe);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRecipe(UUID id) {
        UUID ownerId = currentUserService.getCurrentUserId();
        Recipe recipe = findRecipe(id, ownerId);

        recipeIngredientRepository.deleteByRecipeId(id);
        recipeStepRepository.deleteByRecipeId(id);

        repository.delete(recipe);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeTagResponse> getAllTagsOfRecipe(UUID recipeId) {
        UUID ownerId = currentUserService.getCurrentUserId();
        Recipe recipe = findRecipe(recipeId, ownerId);
        return recipe.getTags().stream()
                .sorted(Comparator.comparing(RecipeTag::getTitle))
                .map(tagMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public void addTagToRecipe(UUID recipeId, UUID tagId) {
        UUID ownerId = currentUserService.getCurrentUserId();
        Recipe recipe = findRecipe(recipeId, ownerId);
        RecipeTag tag = findTag(tagId, ownerId);
        Set<RecipeTag> tags = recipe.getTags();

        if (!tags.contains(tag)) {
            if (tags.size() >= MAX_TAGS_FOR_RECIPE) {
                throw new TooManyTagsException(recipeId, MAX_TAGS_FOR_RECIPE);
            }

            recipe.addTag(tag);
        }
    }

    @Override
    @Transactional
    public void removeTagFromRecipe(UUID recipeId, UUID tagId) {
        UUID ownerId = currentUserService.getCurrentUserId();
        Recipe recipe = findRecipe(recipeId, ownerId);
        RecipeTag tag = findTag(tagId, ownerId);
        recipe.removeTag(tag);
    }

    private Recipe findRecipe(UUID id, UUID ownerId) {
        return repository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new RecipeNotFoundException(id));
    }

    private RecipeTag findTag(UUID id, UUID ownerId) {
        return tagRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new RecipeTagNotFoundException(id));
    }
}
