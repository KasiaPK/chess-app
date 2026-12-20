package pl.kk.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pl.kk.backend.entity.User;
import pl.kk.backend.service.GamificationService;

import java.util.List;
import java.util.Map;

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

    @PostMapping("/lose-life")
    public User loseLife(@RequestParam Long userId) {
        return gamificationService.loseLife(userId);
    }

    @GetMapping("/today-completions/{userId}")
    public Map<Long, Long> getTodayCompletions(@PathVariable Long userId) {
        return gamificationService.getTodayCompletions(userId);
    }
}