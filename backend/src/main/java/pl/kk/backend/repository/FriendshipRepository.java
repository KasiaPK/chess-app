package pl.kk.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kk.backend.entity.Friendship;

import java.util.List;

public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    List<Friendship> findByUserId(Long userId);
    boolean existsByUserIdAndFriendId(Long userId, Long friendId);
}