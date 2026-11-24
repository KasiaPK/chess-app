package pl.kk.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kk.backend.entity.Opening;
import java.util.List;

public interface OpeningRepository extends JpaRepository<Opening, Long> {
    List<Opening> findByNameContainingIgnoreCase(String name);
    List<Opening> findByFirstMove(String firstMove);
}