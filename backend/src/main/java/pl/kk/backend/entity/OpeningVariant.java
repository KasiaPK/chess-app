package pl.kk.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "opening_variants")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class OpeningVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String variantName;

    @Column(nullable = false)
    private String difficulty;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String pgnMoves;

    @Column(nullable = false)
    private String startingFen;

    @Column(columnDefinition = "TEXT")
    private String analysis;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "opening_id", nullable = false)
    @JsonIgnore
    private Opening opening;
}