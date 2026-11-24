package pl.kk.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kk.backend.entity.OpeningVariant;
import java.util.List;

public interface OpeningVariantRepository extends JpaRepository<OpeningVariant, Long> {
    List<OpeningVariant> findByVariantNameContainingIgnoreCase(String variantName);
}