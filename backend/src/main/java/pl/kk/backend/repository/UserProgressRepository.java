package pl.kk.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kk.backend.entity.UserProgress;

import java.time.LocalDateTime;
import java.util.List;

public interface UserProgressRepository extends JpaRepository<UserProgress, Long> {
    long countByUserIdAndVariantIdAndCompletedAtBetween(
            Long userId, Long variantId, LocalDateTime start, LocalDateTime end
    );

    List<UserProgress> findByUserIdAndCompletedAtBetween(
            Long userId, LocalDateTime start, LocalDateTime end
    );
}