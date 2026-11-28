package org.example.digitalmirror.config;

import dev.langchain4j.model.openai.OpenAiChatModel;
import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

@Configuration
public class AiConfig {

    // Model name loaded from application.properties.
    @Value("${ai.openai.model}")
    private String modelName;

    // Maximum request duration in seconds.
    @Value("${ai.openai.timeout:30}")
    private int timeout;

    // Maximum number of retry attempts.
    @Value("${ai.openai.max-retries:2}")
    private int maxRetries;

    @Bean
    @ConditionalOnProperty(
            name = "ai.mode",
            havingValue = "live"
    )
    public OpenAiChatModel openAiChatModel() {

        // Load local environment configuration.
        Dotenv dotenv = Dotenv.configure()
                .ignoreIfMissing()
                .load();

        // Read the API key from the environment or .env file.
        String apiKey = dotenv.get(
                "OPENAI_API_KEY",
                System.getenv("OPENAI_API_KEY")
        );

        // Validate the API key before creating the model.
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "OPENAI_API_KEY is required in live mode."
            );
        }

        // Configure the OpenAI chat model.
        return OpenAiChatModel.builder()
                .apiKey(apiKey)
                .modelName(modelName)
                .timeout(Duration.ofSeconds(timeout))
                .maxRetries(maxRetries)
                .build();
    }
}