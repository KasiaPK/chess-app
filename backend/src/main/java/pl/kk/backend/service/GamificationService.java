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

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GamificationService {

    public static final int MAX_LIVES = 5;
    public static final int REGEN_MINUTES = 30;
    public static final int DAILY_VARIANT_LIMIT = 3;

    private final UserRepository userRepository;
    private final OpeningVariantRepository variantRepository;
    private final UserProgressRepository progressRepository;

    public List<User> getLeaderboard() {
        return userRepository.findTop10ByOrderByScoreDesc();
    }

    @Transactional
    public User getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika o ID: " + userId));
        regenerateLivesIfNeeded(user);
        return userRepository.save(user);
    }

    // Automatyczna regeneracja: +1 życie za każde pełne 30 minut
    private void regenerateLivesIfNeeded(User user) {
        if (user.getLives() >= MAX_LIVES) {
            user.setLives(MAX_LIVES);
            user.setLastLifeLostAt(null);
            return;
        }
        if (user.getLastLifeLostAt() == null) {
            user.setLastLifeLostAt(LocalDateTime.now());
            return;
        }

        long minutesPassed = Duration.between(user.getLastLifeLostAt(), LocalDateTime.now()).toMinutes();
        int livesToRecover = (int) (minutesPassed / REGEN_MINUTES);

        if (livesToRecover > 0) {
            int newLives = Math.min(MAX_LIVES, user.getLives() + livesToRecover);
            user.setLives(newLives);
            if (newLives >= MAX_LIVES) {
                user.setLastLifeLostAt(null);
            } else {
                // Przesuwamy znacznik czasu o odzyskane interwały po 30 minut
                user.setLastLifeLostAt(user.getLastLifeLostAt().plusMinutes((long) livesToRecover * REGEN_MINUTES));
            }
        }
    }

    @Transactional
    public User loseLife(Long userId) {
        User user = getUserProfile(userId);
        if (user.getLives() > 0) {
            if (user.getLives() == MAX_LIVES) {
                user.setLastLifeLostAt(LocalDateTime.now());
            }
            user.setLives(user.getLives() - 1);
        }
        return userRepository.save(user);
    }

    public Map<Long, Long> getTodayCompletions(Long userId) {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(23, 59, 59);
        List<UserProgress> todayProgress = progressRepository.findByUserIdAndCompletedAtBetween(userId, startOfDay, endOfDay);

        return todayProgress.stream()
                .collect(Collectors.groupingBy(p -> p.getVariant().getId(), Collectors.counting()));
    }

    @Transactional
    public User completeVariantTraining(Long userId, Long variantId) {
        User user = getUserProfile(userId);
        OpeningVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono wariantu o ID: " + variantId));

        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(23, 59, 59);

        // Sprawdzenie dziennego limitu 3 powtórzeń na ten sam wariant
        long completedToday = progressRepository.countByUserIdAndVariantIdAndCompletedAtBetween(
                userId, variantId, startOfDay, endOfDay
        );

        int points = 0;
        if (completedToday < DAILY_VARIANT_LIMIT) {
            points = switch (variant.getDifficulty()) {
                case "INTERMEDIATE" -> 20;
                case "ADVANCED" -> 30;
                default -> 10; // BEGINNER
            };
            user.setScore(user.getScore() + points);

            // Aktualizacja Daily Streak tylko przy punktowanym ukończeniu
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
        }

        return userRepository.save(user);
    }
}