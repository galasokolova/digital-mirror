package org.example.digitalmirror.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "arduino")
public record ArduinoProperties(

        boolean enabled,
        String port,
        int baudRate,
        int readTimeoutMs,
        int responseTimeoutMs,
        int pollIntervalMs,
        int startupDelayMs,
        String requestCommand,
        int analogMin,
        int analogMax

) {}