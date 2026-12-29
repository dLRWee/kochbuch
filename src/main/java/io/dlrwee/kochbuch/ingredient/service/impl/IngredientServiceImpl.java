package io.dlrwee.kochbuch.ingredient.service.impl;

import io.dlrwee.kochbuch.ingredient.dto.CreateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.dto.IngredientResponse;
import io.dlrwee.kochbuch.ingredient.dto.UpdateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import io.dlrwee.kochbuch.ingredient.exception.IngredientAlreadyExistsException;
import io.dlrwee.kochbuch.ingredient.exception.IngredientInUseException;
import io.dlrwee.kochbuch.ingredient.exception.IngredientNotFoundException;
import io.dlrwee.kochbuch.ingredient.mapper.IngredientMapper;
import io.dlrwee.kochbuch.ingredient.repository.IngredientRepository;
import io.dlrwee.kochbuch.ingredient.service.IngredientService;
import io.dlrwee.kochbuch.recipeingredient.repository.RecipeIngredientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class IngredientServiceImpl implements IngredientService {

    private final IngredientRepository repository;
    private final IngredientMapper mapper;

    private final RecipeIngredientRepository recipeIngredientRepository;

    @Override
    @Transactional
    public IngredientResponse createIngredient(CreateIngredientRequest request) {
        if (repository.existsByTitle(request.title())) {
            throw new IngredientAlreadyExistsException(request.title());
        }

        Ingredient created = mapper.toEntity(request);
        Ingredient saved = repository.saveAndFlush(created);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<IngredientResponse> getAllIngredients(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public IngredientResponse getIngredient(UUID id) {
        return repository.findById(id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new IngredientNotFoundException(id));
    }

    @Override
    @Transactional
    public IngredientResponse updateIngredient(UUID id, UpdateIngredientRequest request) {
        Ingredient ingredient = repository.findById(id).orElseThrow(() -> new IngredientNotFoundException(id));

        if (repository.existsByTitleAndIdNot(request.title(), id)) {
            throw new IngredientAlreadyExistsException(request.title());
        }

        mapper.updateEntity(ingredient, request);
        Ingredient saved = repository.saveAndFlush(ingredient);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteIngredient(UUID id) {
        if (!repository.existsById(id)) {
            throw new IngredientNotFoundException(id);
        }

        if (recipeIngredientRepository.existsByIngredientId(id)) {
            throw new IngredientInUseException(id);
        }

        repository.deleteById(id);
    }
}
