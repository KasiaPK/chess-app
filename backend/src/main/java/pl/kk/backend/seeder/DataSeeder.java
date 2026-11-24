package pl.kk.backend.seeder;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import pl.kk.backend.entity.Opening;
import pl.kk.backend.entity.OpeningVariant;
import pl.kk.backend.entity.User;
import pl.kk.backend.repository.OpeningRepository;
import pl.kk.backend.repository.UserRepository;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final OpeningRepository openingRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User testUser1 = User.builder()
                    .username("Magnus_Fan")
                    .email("magnus@chess.pl")
                    .password(passwordEncoder.encode("haslo123"))
                    .score(450)
                    .dailyStreak(5)
                    .lastActiveDate(LocalDate.now())
                    .build();

            User testUser2 = User.builder()
                    .username("SzachowyMistrz")
                    .email("mistrz@chess.pl")
                    .password(passwordEncoder.encode("haslo123"))
                    .score(320)
                    .dailyStreak(2)
                    .lastActiveDate(LocalDate.now().minusDays(1))
                    .build();

            userRepository.saveAll(List.of(testUser1, testUser2));
        }

        if (openingRepository.count() == 0) {
            String startFen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

            // Partia Włoska
            Opening italian = Opening.builder()
                    .name("Partia Włoska")
                    .ecoCode("C50")
                    .firstMove("e4")
                    .playerColor("white")
                    .description("Jeden z najstarszych i najbardziej klasycznych debiutów otwartych, skupiający się na szybkiej kontroli centrum i ataku na słaby punkt f7.")
                    .build();

            OpeningVariant giuocoPiano = OpeningVariant.builder()
                    .variantName("Giuoco Piano (Cicha Gra)")
                    .difficulty("BEGINNER")
                    .pgnMoves("1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5")
                    .startingFen(startFen)
                    .opening(italian)
                    .build();

            OpeningVariant twoKnights = OpeningVariant.builder()
                    .variantName("Obrona Dwóch Skoczków")
                    .difficulty("INTERMEDIATE")
                    .pgnMoves("1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6")
                    .startingFen(startFen)
                    .opening(italian)
                    .build();

            italian.setVariants(List.of(giuocoPiano, twoKnights));

            // Obrona Sycylijska
            Opening sicilian = Opening.builder()
                    .name("Obrona Sycylijska")
                    .ecoCode("B20")
                    .firstMove("e4")
                    .playerColor("black")
                    .description("Najpopularniejsza i najbardziej agresywna odpowiedź czarnych na 1. e4, prowadząca do asymetrycznej walki.")
                    .build();

            OpeningVariant najdorf = OpeningVariant.builder()
                    .variantName("Wariant Najdorfa")
                    .difficulty("ADVANCED")
                    .pgnMoves("1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6")
                    .startingFen(startFen)
                    .opening(sicilian)
                    .build();

            sicilian.setVariants(List.of(najdorf));

            // Gambit Hetmański
            Opening queensGambit = Opening.builder()
                    .name("Gambit Hetmański")
                    .ecoCode("D06")
                    .firstMove("d4")
                    .playerColor("white")
                    .description("Klasyczny debiut zamknięty, w którym białe oferują piona c4 w zamian za silną kontrolę nad centrum.")
                    .build();

            OpeningVariant qgd = OpeningVariant.builder()
                    .variantName("Odrzucony Gambit Hetmański")
                    .difficulty("BEGINNER")
                    .pgnMoves("1. d4 d5 2. c4 e6")
                    .startingFen(startFen)
                    .opening(queensGambit)
                    .build();

            queensGambit.setVariants(List.of(qgd));

            openingRepository.saveAll(List.of(italian, sicilian, queensGambit));
        }
    }
}