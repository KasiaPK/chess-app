package pl.kk.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pl.kk.backend.entity.Opening;
import pl.kk.backend.entity.OpeningVariant;
import pl.kk.backend.repository.OpeningRepository;
import pl.kk.backend.repository.OpeningVariantRepository;

import java.util.List;

@RestController
@RequestMapping("/api/openings")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class OpeningController {

    private final OpeningRepository openingRepository;
    private final OpeningVariantRepository variantRepository;

    @GetMapping
    public List<Opening> getOpenings(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String firstMove,
            @RequestParam(required = false) String variantName
    ) {
        List<Opening> openings = openingRepository.findAll();

        if (name != null && !name.isBlank()) {
            String lowerName = name.toLowerCase();
            openings = openings.stream()
                    .filter(o -> o.getName().toLowerCase().contains(lowerName))
                    .toList();
        }

        if (firstMove != null && !firstMove.isBlank()) {
            openings = openings.stream()
                    .filter(o -> o.getFirstMove().equalsIgnoreCase(firstMove))
                    .toList();
        }

        if (variantName != null && !variantName.isBlank()) {
            String lowerVariant = variantName.toLowerCase();
            openings = openings.stream()
                    .map(o -> {
                        List<OpeningVariant> matchingVariants = o.getVariants().stream()
                                .filter(v -> v.getVariantName().toLowerCase().contains(lowerVariant))
                                .toList();
                        return Opening.builder()
                                .id(o.getId())
                                .name(o.getName())
                                .ecoCode(o.getEcoCode())
                                .firstMove(o.getFirstMove())
                                .playerColor(o.getPlayerColor())
                                .description(o.getDescription())
                                .variants(matchingVariants)
                                .build();
                    })
                    .filter(o -> !o.getVariants().isEmpty())
                    .toList();
        }

        return openings;
    }

    @GetMapping("/{id}")
    public Opening getOpeningById(@PathVariable Long id) {
        return openingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono debiutu o ID: " + id));
    }

    @GetMapping("/variants/search")
    public List<OpeningVariant> searchVariants(@RequestParam String variantName) {
        return variantRepository.findByVariantNameContainingIgnoreCase(variantName);
    }
}