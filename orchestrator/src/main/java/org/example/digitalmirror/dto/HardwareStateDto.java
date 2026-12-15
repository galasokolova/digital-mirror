package org.example.digitalmirror.dto;

/**
 * Represents the latest physical hardware state.
 * Button counters preserve press events between API requests.
 */
public record HardwareStateDto(

        boolean connected,

        int potentiometerValue,
        double trustScore,

        long startNextCount,
        long confirmCount,
        long exploreEvidenceCount,
        long skipCount

) {}