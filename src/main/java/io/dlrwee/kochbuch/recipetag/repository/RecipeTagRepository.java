package io.dlrwee.kochbuch.recipetag.repository;

import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RecipeTagRepository extends JpaRepository<RecipeTag, UUID> {

    boolean existsByTitle(String title);
    boolean existsByTitleAndIdNot(String title, UUID id);
}
