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

            // 1. Partia Włoska
            Opening italian = Opening.builder()
                    .name("Partia Włoska")
                    .ecoCode("C50")
                    .firstMove("e4")
                    .playerColor("white")
                    .description("Klasyczny debiut otwarty skupiający się na szybkiej kontroli centrum i ataku na słaby punkt f7.")
                    .build();

            italian.setVariants(List.of(
                    OpeningVariant.builder()
                            .variantName("Giuoco Piano (Cicha Gra)")
                            .difficulty("BEGINNER")
                            .pgnMoves("1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5")
                            .startingFen(startFen)
                            .analysis("Obie strony rozwijają lekkie figury na najbardziej aktywne pola. Goniec na c4 celuje bezpośrednio w najsłabszy punkt czarnych - f7 (chroniony tylko przez króla). Przygotowuje to szybką roszadę oraz walkę o centrum poprzez c3 i d4.")
                            .opening(italian)
                            .build(),
                    OpeningVariant.builder()
                            .variantName("Obrona Dwóch Skoczków")
                            .difficulty("INTERMEDIATE")
                            .pgnMoves("1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6")
                            .startingFen(startFen)
                            .analysis("Czarne zamiast spokojnego Bc5 wybierają aktywny kontratak na piona e4. Pozwala to białym na ostre kontynuacje (np. 4. Ng5 z atakiem na f7) lub spokojne 4. d3 utrzymujące napięcie w centrum.")
                            .opening(italian)
                            .build()
            ));

            // 2. Partia Hiszpańska (Ruy Lopez)
            Opening ruyLopez = Opening.builder()
                    .name("Partia Hiszpańska (Ruy Lopez)")
                    .ecoCode("C60")
                    .firstMove("e4")
                    .playerColor("white")
                    .description("Jeden z najbardziej prestiżowych debiutów w historii szachów, wywierający długofalową presję na centrum czarnych.")
                    .build();

            ruyLopez.setVariants(List.of(
                    OpeningVariant.builder()
                            .variantName("Obrona Morphy'ego")
                            .difficulty("INTERMEDIATE")
                            .pgnMoves("1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O")
                            .startingFen(startFen)
                            .analysis("Ruch 3. Bb5 wywiera presję na skoczka c6, który broni piona e5. Po 3... a6 białe wycofują gońca na a4, zachowując napięcie, a po 5. O-O zabezpieczają króla i przygotowują przejęcie centrum.")
                            .opening(ruyLopez)
                            .build()
            ));

            // 3. Obrona Sycylijska
            Opening sicilian = Opening.builder()
                    .name("Obrona Sycylijska")
                    .ecoCode("B20")
                    .firstMove("e4")
                    .playerColor("black")
                    .description("Najpopularniejsza i najbardziej agresywna odpowiedź czarnych na 1. e4, prowadząca do asymetrycznej walki.")
                    .build();

            sicilian.setVariants(List.of(
                    OpeningVariant.builder()
                            .variantName("Wariant Najdorfa")
                            .difficulty("ADVANCED")
                            .pgnMoves("1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6")
                            .startingFen(startFen)
                            .analysis("Ruch 5... a6 jest niezwykle elastyczny: odbiera białym pole b5 dla skoczków i gońca, a jednocześnie przygotowuje ekspansję czarnych na skrzydle hetmańskim poprzez ...b5 oraz ...e5 w walce o centrum.")
                            .opening(sicilian)
                            .build(),
                    OpeningVariant.builder()
                            .variantName("Wariant Smoczy (Dragon)")
                            .difficulty("ADVANCED")
                            .pgnMoves("1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6")
                            .startingFen(startFen)
                            .analysis("Czarne przygotowują fianchetto gońca na polu g7. Ten „smoczy goniec” będzie dominował nad długą czarną przekątną h8–a1, wywierając ogromną presję na centrum i skrzydło hetmańskie białych.")
                            .opening(sicilian)
                            .build()
            ));

            // 4. Obrona Francuska
            Opening french = Opening.builder()
                    .name("Obrona Francuska")
                    .ecoCode("C00")
                    .firstMove("e4")
                    .playerColor("black")
                    .description("Solidna i odporna obrona czarnych budująca mocny łańcuch pionowy na polach e6 i d5.")
                    .build();

            french.setVariants(List.of(
                    OpeningVariant.builder()
                            .variantName("Wariant Wymienny")
                            .difficulty("BEGINNER")
                            .pgnMoves("1. e4 e6 2. d4 d5 3. exd5 exd5")
                            .startingFen(startFen)
                            .analysis("Wymiana pionów na d5 tworzy symetryczną strukturę. Czarne pozbywają się problemu swojego „złego” białopolowego gońca z c8, który zyskuje swobodną drogę do rozwoju.")
                            .opening(french)
                            .build(),
                    OpeningVariant.builder()
                            .variantName("Wariant Winawera")
                            .difficulty("INTERMEDIATE")
                            .pgnMoves("1. e4 e6 2. d4 d5 3. Nc3 Bb4")
                            .startingFen(startFen)
                            .analysis("Związanie skoczka na c3 osłabia obronę białego piona e4 i tworzy ostre, niezbalansowane pozycje, w których czarne walczą o strukturę pionową.")
                            .opening(french)
                            .build()
            ));

            // 5. Gambit Hetmański
            Opening queensGambit = Opening.builder()
                    .name("Gambit Hetmański")
                    .ecoCode("D06")
                    .firstMove("d4")
                    .playerColor("white")
                    .description("Klasyczny debiut zamknięty, w którym białe oferują piona c4 w zamian za silną kontrolę nad centrum.")
                    .build();

            queensGambit.setVariants(List.of(
                    OpeningVariant.builder()
                            .variantName("Odrzucony Gambit Hetmański")
                            .difficulty("BEGINNER")
                            .pgnMoves("1. d4 d5 2. c4 e6")
                            .startingFen(startFen)
                            .analysis("Czarne nie przyjmują piona c4, lecz solidnie wzmacniają swój centralny punkt d5 pionem e6. Utrzymują w ten sposób równowagę w centrum kosztem tymczasowego zablokowania gońca c8.")
                            .opening(queensGambit)
                            .build()
            ));

            // 6. Partia Angielska
            Opening english = Opening.builder()
                    .name("Partia Angielska")
                    .ecoCode("A10")
                    .firstMove("c4")
                    .playerColor("white")
                    .description("Elastyczny debiut skrzydłowy kontrolujący pole d5 z flanki.")
                    .build();

            english.setVariants(List.of(
                    OpeningVariant.builder()
                            .variantName("Wariant Symetryczny")
                            .difficulty("INTERMEDIATE")
                            .pgnMoves("1. c4 c5 2. Nc3 Nc6 3. g3 g6")
                            .startingFen(startFen)
                            .analysis("Obie strony rozwijają gońce na długie przekątne (fianchetto) i kontrolują centralne pola d4/d5 z daleka, odkładając bezpośrednie starcie pionowe na późniejszą fazę gry.")
                            .opening(english)
                            .build()
            ));

            openingRepository.saveAll(List.of(italian, ruyLopez, sicilian, french, queensGambit, english));
        }
    }
}