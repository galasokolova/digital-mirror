package org.example.digitalmirror.dto;

// Context required to generate a phase-specific machine response.
public record SpeechRequestDto(

        String phase,

        String claim,

        Double humanScore,

        Double machineScore,

        String verifiedLabel,

        String explanation

) {}