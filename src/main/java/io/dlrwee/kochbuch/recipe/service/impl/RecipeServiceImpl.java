package io.dlrwee.kochbuch.recipe.service.impl;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipe.exception.RecipeAlreadyExistsException;
import io.dlrwee.kochbuch.recipe.exception.RecipeNotFoundException;
import io.dlrwee.kochbuch.recipe.mapper.RecipeMapper;
import io.dlrwee.kochbuch.recipe.repository.RecipeRepository;
import io.dlrwee.kochbuch.recipe.service.RecipeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RecipeServiceImpl implements RecipeService {

    private final RecipeRepository repository;
    private final RecipeMapper mapper;

    @Override
    @Transactional
    public RecipeResponse createRecipe(CreateRecipeRequest request) {
        if (repository.existsByTitle(request.title())) {
            throw new RecipeAlreadyExistsException(request.title());
        }

        Recipe created = mapper.toEntity(request);
        Recipe saved = repository.saveAndFlush(created);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<RecipeResponse> getAllRecipes(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeResponse getRecipe(UUID id) {
        return repository.findById(id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new RecipeNotFoundException(id));
    }

    @Override
    @Transactional
    public RecipeResponse updateRecipe(UUID id, UpdateRecipeRequest request) {
        Recipe recipe = repository.findById(id).orElseThrow(() -> new RecipeNotFoundException(id));

        if (repository.existsByTitleAndIdNot(request.title(), id)) {
            throw new RecipeAlreadyExistsException(request.title());
        }

        mapper.updateEntity(recipe, request);
        Recipe saved = repository.saveAndFlush(recipe);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRecipe(UUID id) {
        if (!repository.existsById(id)) {
            throw new RecipeNotFoundException(id);
        }

        repository.deleteById(id);
    }
}
