package pl.kk.backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pl.kk.backend.entity.OpeningVariant;
import pl.kk.backend.entity.User;
import pl.kk.backend.entity.UserProgress;
import pl.kk.backend.repository.OpeningVariantRepository;
import pl.kk.backend.repository.UserProgressRepository;
import pl.kk.backend.repository.UserRepository;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GamificationServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private OpeningVariantRepository variantRepository;

    @Mock
    private UserProgressRepository progressRepository;

    @InjectMocks
    private GamificationService gamificationService;

    private User sampleUser;
    private OpeningVariant beginnerVariant;
    private OpeningVariant advancedVariant;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .username("TestGracz")
                .email("test@chess.pl")
                .password("hashed")
                .score(100)
                .dailyStreak(3)
                .lastActiveDate(LocalDate.now().minusDays(1)) // był aktywny wczoraj
                .build();

        beginnerVariant = OpeningVariant.builder()
                .id(10L)
                .variantName("Giuoco Piano")
                .difficulty("BEGINNER")
                .build();

        advancedVariant = OpeningVariant.builder()
                .id(20L)
                .variantName("Wariant Najdorfa")
                .difficulty("ADVANCED")
                .build();
    }

    @Test
    void shouldAdd10PointsAndIncrementStreakWhenActiveYesterday() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(variantRepository.findById(10L)).thenReturn(Optional.of(beginnerVariant));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User result = gamificationService.completeVariantTraining(1L, 10L);

        assertEquals(110, result.getScore(), "Powinno przyznać +10 punktów za poziom BEGINNER");
        assertEquals(4, result.getDailyStreak(), "Daily streak powinien wzrosnąć z 3 do 4");
        assertEquals(LocalDate.now(), result.getLastActiveDate());
        verify(progressRepository, times(1)).save(any(UserProgress.class));
    }

    @Test
    void shouldAdd30PointsForAdvancedVariantAndKeepStreakSameDay() {
        sampleUser.setLastActiveDate(LocalDate.now());
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(variantRepository.findById(20L)).thenReturn(Optional.of(advancedVariant));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User result = gamificationService.completeVariantTraining(1L, 20L);

        assertEquals(130, result.getScore(), "Powinno przyznać +30 punktów za poziom ADVANCED");
        assertEquals(3, result.getDailyStreak(), "Daily streak nie powinien rosnąć drugi raz tego samego dnia");
    }

    @Test
    void shouldResetStreakTo1WhenUserMissedADay() {
        sampleUser.setLastActiveDate(LocalDate.now().minusDays(3));
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(variantRepository.findById(10L)).thenReturn(Optional.of(beginnerVariant));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User result = gamificationService.completeVariantTraining(1L, 10L);

        assertEquals(1, result.getDailyStreak(), "Daily streak powinien zresetować się do 1 po przerwie");
        assertEquals(LocalDate.now(), result.getLastActiveDate());
    }
}