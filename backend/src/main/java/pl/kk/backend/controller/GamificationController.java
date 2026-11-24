package pl.kk.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pl.kk.backend.entity.User;
import pl.kk.backend.service.GamificationService;

import java.util.List;

@RestController
@RequestMapping("/api/gamification")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class GamificationController {

    private final GamificationService gamificationService;

    @GetMapping("/leaderboard")
    public List<User> getLeaderboard() {
        return gamificationService.getLeaderboard();
    }

    @GetMapping("/users/{userId}")
    public User getUserStats(@PathVariable Long userId) {
        return gamificationService.getUserProfile(userId);
    }

    @PostMapping("/complete")
    public User completeTraining(
            @RequestParam Long userId,
            @RequestParam Long variantId
    ) {
        return gamificationService.completeVariantTraining(userId, variantId);
    }
}