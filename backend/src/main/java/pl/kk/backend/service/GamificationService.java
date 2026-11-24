package pl.kk.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.kk.backend.entity.OpeningVariant;
import pl.kk.backend.entity.User;
import pl.kk.backend.entity.UserProgress;
import pl.kk.backend.repository.OpeningVariantRepository;
import pl.kk.backend.repository.UserProgressRepository;
import pl.kk.backend.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GamificationService {

    private final UserRepository userRepository;
    private final OpeningVariantRepository variantRepository;
    private final UserProgressRepository progressRepository;

    public List<User> getLeaderboard() {
        return userRepository.findTop10ByOrderByScoreDesc();
    }

    public User getUserProfile(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika o ID: " + userId));
    }

    @Transactional
    public User completeVariantTraining(Long userId, Long variantId) {
        User user = getUserProfile(userId);
        OpeningVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono wariantu o ID: " + variantId));

        int points = switch (variant.getDifficulty()) {
            case "INTERMEDIATE" -> 20;
            case "ADVANCED" -> 30;
            default -> 10; // BEGINNER
        };
        user.setScore(user.getScore() + points);

        LocalDate today = LocalDate.now();
        LocalDate lastActive = user.getLastActiveDate();

        if (lastActive == null) {
            user.setDailyStreak(1);
        } else if (lastActive.equals(today.minusDays(1))) {
            user.setDailyStreak(user.getDailyStreak() + 1);
        } else if (!lastActive.equals(today)) {
            user.setDailyStreak(1);
        }
        user.setLastActiveDate(today);

        UserProgress progress = UserProgress.builder()
                .user(user)
                .variant(variant)
                .completed(true)
                .earnedPoints(points)
                .completedAt(LocalDateTime.now())
                .build();
        progressRepository.save(progress);

        return userRepository.save(user);
    }
}