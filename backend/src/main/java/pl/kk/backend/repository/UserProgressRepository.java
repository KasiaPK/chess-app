package pl.kk.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kk.backend.entity.UserProgress;

public interface UserProgressRepository extends JpaRepository<UserProgress, Long> {
}