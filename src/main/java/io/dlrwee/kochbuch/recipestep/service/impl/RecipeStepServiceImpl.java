package io.dlrwee.kochbuch.recipestep.service.impl;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipe.exception.RecipeNotFoundException;
import io.dlrwee.kochbuch.recipe.repository.RecipeRepository;
import io.dlrwee.kochbuch.recipestep.dto.CreateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.dto.RecipeStepResponse;
import io.dlrwee.kochbuch.recipestep.dto.ReorderRecipeStepsRequest;
import io.dlrwee.kochbuch.recipestep.dto.UpdateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.entity.RecipeStep;
import io.dlrwee.kochbuch.recipestep.exception.InvalidRecipeStepOrderException;
import io.dlrwee.kochbuch.recipestep.exception.RecipeStepNotFoundException;
import io.dlrwee.kochbuch.recipestep.mapper.RecipeStepMapper;
import io.dlrwee.kochbuch.recipestep.repository.RecipeStepRepository;
import io.dlrwee.kochbuch.recipestep.service.RecipeStepService;
import io.dlrwee.kochbuch.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecipeStepServiceImpl implements RecipeStepService {

    private final RecipeStepRepository repository;
    private final RecipeStepMapper mapper;

    private final RecipeRepository recipeRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public RecipeStepResponse createRecipeStep(UUID recipeId, CreateRecipeStepRequest request) {
        Recipe recipe = findRecipe(recipeId, currentUserService.getCurrentUserId());
        int nextOrderNumber = repository.findTopByRecipeIdOrderByOrderNumberDesc(recipeId)
                .map(RecipeStep::getOrderNumber)
                .orElse(0) + 1;

        RecipeStep created = mapper.toEntity(request, recipe, nextOrderNumber);
        RecipeStep saved = repository.saveAndFlush(created);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeStepResponse> getAllRecipeSteps(UUID recipeId, Sort sort) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        return repository.findAllByRecipeId(recipeId, sort).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeStepResponse getRecipeStep(UUID recipeId, UUID id) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        return repository.findByRecipeIdAndId(recipeId, id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new RecipeStepNotFoundException(recipeId, id));
    }

    @Override
    @Transactional
    public RecipeStepResponse updateRecipeStep(UUID recipeId, UUID id, UpdateRecipeStepRequest request) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        RecipeStep recipeStep = repository.findByRecipeIdAndId(recipeId, id)
                .orElseThrow(() -> new RecipeStepNotFoundException(recipeId, id));

        mapper.updateEntity(recipeStep, request);
        RecipeStep saved = repository.saveAndFlush(recipeStep);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void reorderRecipeSteps(UUID recipeId, ReorderRecipeStepsRequest request) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        List<UUID> stepIds = request.stepIds();
        Set<UUID> uniqueStepIds = new HashSet<>(stepIds);
        if (uniqueStepIds.size() != stepIds.size()) {
            throw new InvalidRecipeStepOrderException(recipeId);
        }

        List<RecipeStep> steps = repository.findAllByRecipeId(recipeId, Sort.unsorted());
        Map<UUID, RecipeStep> stepsById = steps.stream()
                .collect(Collectors.toMap(RecipeStep::getId, Function.identity()));

        if (!stepsById.keySet().equals(uniqueStepIds)) {
            throw new InvalidRecipeStepOrderException(recipeId);
        }

        for (int i = 0; i < stepIds.size(); i++) {
            stepsById.get(stepIds.get(i)).changeOrderNumber(-(i + 1));
        }
        repository.flush();

        for (int i = 0; i < stepIds.size(); i++) {
            stepsById.get(stepIds.get(i)).changeOrderNumber(i + 1);
        }
        repository.flush();
    }

    @Override
    @Transactional
    public void deleteRecipeStep(UUID recipeId, UUID id) {
        ensureRecipeExists(recipeId, currentUserService.getCurrentUserId());

        RecipeStep recipeStep = repository.findByRecipeIdAndId(recipeId, id)
                .orElseThrow(() -> new RecipeStepNotFoundException(recipeId, id));

        repository.delete(recipeStep);
    }

    private Recipe findRecipe(UUID id, UUID ownerId) {
        return recipeRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new RecipeNotFoundException(id));
    }

    private void ensureRecipeExists(UUID id, UUID ownerId) {
        if (!recipeRepository.existsByIdAndOwnerId(id, ownerId)) {
            throw new RecipeNotFoundException(id);
        }
    }
}
