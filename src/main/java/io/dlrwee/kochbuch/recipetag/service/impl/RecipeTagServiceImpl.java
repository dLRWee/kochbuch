package io.dlrwee.kochbuch.recipetag.service.impl;

import io.dlrwee.kochbuch.recipetag.dto.CreateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import io.dlrwee.kochbuch.recipetag.dto.UpdateRecipeTagRequest;
import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import io.dlrwee.kochbuch.recipetag.exception.RecipeTagAlreadyExistsException;
import io.dlrwee.kochbuch.recipetag.exception.RecipeTagInUseException;
import io.dlrwee.kochbuch.recipetag.exception.RecipeTagNotFoundException;
import io.dlrwee.kochbuch.recipetag.mapper.RecipeTagMapper;
import io.dlrwee.kochbuch.recipetag.repository.RecipeTagRepository;
import io.dlrwee.kochbuch.recipetag.service.RecipeTagService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RecipeTagServiceImpl implements RecipeTagService {

    private final RecipeTagRepository repository;
    private final RecipeTagMapper mapper;

    @Override
    @Transactional
    public RecipeTagResponse createRecipeTag(CreateRecipeTagRequest request) {
        if (repository.existsByTitle(request.title())) {
            throw new RecipeTagAlreadyExistsException(request.title());
        }

        RecipeTag created = mapper.toEntity(request);
        RecipeTag saved = repository.saveAndFlush(created);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<RecipeTagResponse> getAllRecipeTags(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeTagResponse getRecipeTag(UUID id) {
        return repository.findById(id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new RecipeTagNotFoundException(id));
    }

    @Override
    @Transactional
    public RecipeTagResponse updateRecipeTag(UUID id, UpdateRecipeTagRequest request) {
        RecipeTag recipeTag = repository.findById(id).orElseThrow(() -> new RecipeTagNotFoundException(id));

        if (repository.existsByTitleAndIdNot(request.title(), id)) {
            throw new RecipeTagAlreadyExistsException(request.title());
        }

        mapper.updateEntity(recipeTag, request);
        RecipeTag saved = repository.saveAndFlush(recipeTag);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRecipeTag(UUID id) {
        RecipeTag recipeTag = repository.findById(id).orElseThrow(() -> new RecipeTagNotFoundException(id));

        if (!recipeTag.getRecipes().isEmpty()) {
            throw new RecipeTagInUseException(id);
        }

        repository.delete(recipeTag);
    }
}
