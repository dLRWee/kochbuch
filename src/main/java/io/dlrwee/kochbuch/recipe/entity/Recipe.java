package io.dlrwee.kochbuch.recipe.entity;

import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import io.dlrwee.kochbuch.user.entity.User;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(
        name = "recipes",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_recipes_owner_id_title",
                columnNames = {"owner_id", "title"}
        )
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Recipe {

    public static final int TITLE_MAX_LENGTH = 300;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = TITLE_MAX_LENGTH)
    private String title;

    @ManyToMany
    @JoinTable(
            name = "recipe_recipe_tags",
            joinColumns = @JoinColumn(name = "recipe_id", nullable = false),
            inverseJoinColumns = @JoinColumn(name = "recipe_tag_id", nullable = false),
            uniqueConstraints = @UniqueConstraint(
                    name = "uk_recipe_recipe_tags_recipe_recipe_tag",
                    columnNames = {"recipe_id", "recipe_tag_id"}
            )
    )
    private Set<RecipeTag> tags = new HashSet<>();

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public Recipe(String title, User owner) {
        this.title = title;
        this.owner = owner;
    }

    public void rename(String title) {
        this.title = title;
    }

    public void addTag(RecipeTag tag) {
        tags.add(tag);
        tag.getRecipes().add(this);
    }

    public void removeTag(RecipeTag tag) {
        tags.remove(tag);
        tag.getRecipes().remove(this);
    }
}
