package io.dlrwee.kochbuch.recipetag.entity;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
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
        name = "recipe_tags",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_recipe_tags_owner_id_title",
                columnNames = {"owner_id", "title"}
        )
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class RecipeTag {

    public static final int TITLE_MAX_LENGTH = 150;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = TITLE_MAX_LENGTH)
    private String title;

    @ManyToMany(mappedBy = "tags")
    private Set<Recipe> recipes = new HashSet<>();

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public RecipeTag(String title, User owner) {
        this.title = title;
        this.owner = owner;
    }

    public void rename(String title) {
        this.title = title;
    }
}
