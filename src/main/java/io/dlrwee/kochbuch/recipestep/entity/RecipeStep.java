package io.dlrwee.kochbuch.recipestep.entity;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "recipe_steps")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class RecipeStep {

    public static final int DESCRIPTION_MAX_LENGTH = 500;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipe_id", nullable = false)
    private Recipe recipe;

    @Column(nullable = false)
    private Integer orderNumber;

    @Column(nullable = false, length = DESCRIPTION_MAX_LENGTH)
    private String description;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public RecipeStep(Recipe recipe, Integer orderNumber, String description) {
        this.recipe = recipe;
        this.orderNumber = orderNumber;
        this.description = description;
    }

    public void changeOrderNumber(Integer orderNumber) {
        this.orderNumber = orderNumber;
    }

    public void changeDescription(String description) {
        this.description = description;
    }
}
