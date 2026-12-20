package pl.kk.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kk.backend.entity.PokeNotification;

import java.util.List;

public interface PokeNotificationRepository extends JpaRepository<PokeNotification, Long> {
    List<PokeNotification> findByReceiverIdAndReadFalseOrderByCreatedAtDesc(Long receiverId);
}