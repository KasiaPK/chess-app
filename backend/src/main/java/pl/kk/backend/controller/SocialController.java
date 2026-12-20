package pl.kk.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pl.kk.backend.entity.PokeNotification;
import pl.kk.backend.entity.User;
import pl.kk.backend.service.SocialService;

import java.util.List;

@RestController
@RequestMapping("/api/social")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class SocialController {

    private final SocialService socialService;

    @GetMapping("/friends/{userId}")
    public List<User> getFriends(@PathVariable Long userId) {
        return socialService.getFriends(userId);
    }

    @GetMapping("/search/{userId}")
    public List<User> searchUsers(
            @PathVariable Long userId,
            @RequestParam(required = false, defaultValue = "") String q
    ) {
        return socialService.searchPotentialFriends(userId, q);
    }

    @PostMapping("/friends/add")
    public void addFriend(@RequestParam Long userId, @RequestParam Long friendId) {
        socialService.addFriend(userId, friendId);
    }

    @PostMapping("/poke")
    public void pokeFriend(@RequestParam Long senderId, @RequestParam Long receiverId) {
        socialService.pokeFriend(senderId, receiverId);
    }

    @GetMapping("/pokes/{userId}")
    public List<PokeNotification> getUnreadPokes(@PathVariable Long userId) {
        return socialService.getUnreadPokes(userId);
    }

    @PostMapping("/pokes/read/{userId}")
    public void markAsRead(@PathVariable Long userId) {
        socialService.markPokesAsRead(userId);
    }
}