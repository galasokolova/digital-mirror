package org.example.digitalmirror.controller;

import org.example.digitalmirror.dto.SpeechRequestDto;
import org.example.digitalmirror.service.SpeechService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/speech")
@ConditionalOnProperty(name = "ai.mode", havingValue = "live")
public class SpeechController {

    private final SpeechService speechService;

    // Inject the speech generation service.
    public SpeechController(SpeechService speechService) {
        this.speechService = speechService;
    }

    // Generate a machine response for the current phase.
    @PostMapping("/generate")
    public Map<String, String> generate(
            @RequestBody SpeechRequestDto request
    ) {

        String text = speechService.generateSpeech(request);

        return Map.of("text", text);
    }
}