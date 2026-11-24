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
            @RequestParam(required = false) String firstMove
    ) {
        if (name != null && !name.isBlank()) {
            return openingRepository.findByNameContainingIgnoreCase(name);
        }
        if (firstMove != null && !firstMove.isBlank()) {
            return openingRepository.findByFirstMove(firstMove);
        }
        return openingRepository.findAll();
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