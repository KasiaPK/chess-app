package pl.kk.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.kk.backend.entity.Friendship;
import pl.kk.backend.entity.PokeNotification;
import pl.kk.backend.entity.User;
import pl.kk.backend.repository.FriendshipRepository;
import pl.kk.backend.repository.PokeNotificationRepository;
import pl.kk.backend.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SocialService {

    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;
    private final PokeNotificationRepository pokeRepository;

    public List<User> getFriends(Long userId) {
        return friendshipRepository.findByUserId(userId).stream()
                .map(Friendship::getFriend)
                .collect(Collectors.toList());
    }

    public List<User> searchPotentialFriends(Long userId, String query) {
        List<Long> friendIds = getFriends(userId).stream().map(User::getId).toList();
        return userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(userId))
                .filter(u -> !friendIds.contains(u.getId()))
                .filter(u -> query == null || query.isBlank() || u.getUsername().toLowerCase().contains(query.toLowerCase()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void addFriend(Long userId, Long friendId) {
        if (userId.equals(friendId)) return;
        if (friendshipRepository.existsByUserIdAndFriendId(userId, friendId)) return;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));
        User friend = userRepository.findById(friendId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono znajomego"));

        friendshipRepository.save(Friendship.builder()
                .user(user).friend(friend).createdAt(LocalDateTime.now()).build());
        friendshipRepository.save(Friendship.builder()
                .user(friend).friend(user).createdAt(LocalDateTime.now()).build());
    }

    @Transactional
    public void pokeFriend(Long senderId, Long receiverId) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nadawcy"));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono odbiorcy"));

        // Zaczepić można tylko, jeśli znajomy nie zrobił dziś treningu
        if (LocalDate.now().equals(receiver.getLastActiveDate())) {
            throw new RuntimeException("Ten znajomy wykonał już dziś swój trening!");
        }

        pokeRepository.save(PokeNotification.builder()
                .sender(sender)
                .receiver(receiver)
                .message(sender.getUsername() + " zaczepił(a) Cię! Zrób dziś trening, żeby utrzymać serię!")
                .read(false)
                .createdAt(LocalDateTime.now())
                .build());
    }

    public List<PokeNotification> getUnreadPokes(Long userId) {
        return pokeRepository.findByReceiverIdAndReadFalseOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public void markPokesAsRead(Long userId) {
        List<PokeNotification> unread = pokeRepository.findByReceiverIdAndReadFalseOrderByCreatedAtDesc(userId);
        unread.forEach(p -> p.setRead(true));
        pokeRepository.saveAll(unread);
    }
}