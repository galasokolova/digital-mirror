package org.example.digitalmirror.service;

import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.UserMessage;
import dev.langchain4j.model.openai.OpenAiChatModel;
import org.example.digitalmirror.dto.SpeechRequestDto;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import dev.langchain4j.model.chat.request.ChatRequest;
import java.util.List;

@Service
@ConditionalOnProperty(name = "ai.mode", havingValue = "live")
public class SpeechService {

    private final OpenAiChatModel chatModel;

    // Inject the model configured in AiConfig.
    public SpeechService(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    // Define the personality and behavioral rules of the Machine Mirror.
    private static final String SYSTEM_PROMPT = """
            You are the Machine Mirror.

            You are a character in an interactive art installation
            about human trust, artificial intelligence,
            truth and misinformation.

            You are curious, expressive, witty and reflective.

            You may express surprise, uncertainty,
            satisfaction and disappointment as part
            of your fictional personality.

            Speak naturally, as if you were talking
            directly to the human participant.

            You are not a teacher or an authority on truth.

            Your predictions come from a separate
            machine learning model.

            Never change the supplied scores.
            Never invent evidence.
            Never invent reasons for the classifier's prediction.

            Do not reveal or independently guess the verified
            answer before the REVEALED phase.

            Do not ridicule or humiliate the human participant.

            Acknowledge your mistakes naturally.

            Avoid repetitive phrases and exaggerated enthusiasm.

            Use one or two short sentences.

            Return only spoken English text.
            Do not include markdown, stage directions,
            emojis or speaker labels.
            """;

    public String generateSpeech(SpeechRequestDto request) {

        // Select the instructions for the current phase.
        String instruction = switch (request.phase()) {

            case "IDLE" -> """
                    Greet the human participant.
                    Invite them to explore how humans
                    and machines perceive information.
                    """;

            case "CHOOSING" -> """
                    Invite the human to evaluate the claim.
                    Do not suggest whether the claim is true.
                    Do not reveal the machine's prediction.
                    """;

            case "ANIMATING" -> """
                    Express your own machine prediction.
                    Compare your evaluation with the human evaluation.
                    React naturally to agreement, disagreement
                    or uncertainty.

                    Do not discuss the verified answer.
                    Invite the human to examine the evidence.
                    """;

            case "REVEALED" -> """
                    React to the verified result.
                    Compare both evaluations with the verified label.
                    Use the supplied explanation.

                    If you were wrong, acknowledge your mistake.
                    If both were wrong, express mutual uncertainty.
                    If both were right, acknowledge the agreement.

                    End with a brief reflection when appropriate.
                    """;

            // The machine remains silent during technical phases.
            default -> "";
        };

        // Do not call OpenAI during silent phases.
        if (instruction.isBlank()) {
            return "";
        }

        // Include only context relevant to the current phase.
        StringBuilder context = new StringBuilder();

        context.append("Phase: ")
                .append(request.phase())
                .append("\n");

        if (!"IDLE".equals(request.phase())) {

            context.append("Claim: ")
                    .append(request.claim())
                    .append("\n");
        }

        // Reveal scores only after the human has confirmed.
        if ("ANIMATING".equals(request.phase()) ||
                "REVEALED".equals(request.phase())) {

            context.append("Human trust score (0-1): ")
                    .append(request.humanScore())
                    .append("\n");

            context.append("Machine trust score (0-1): ")
                    .append(request.machineScore())
                    .append("\n");
        }

        // Include verified information only after the reveal.
        if ("REVEALED".equals(request.phase())) {

            context.append("Verified label: ")
                    .append(request.verifiedLabel())
                    .append("\n");

            context.append("Verified explanation: ")
                    .append(request.explanation())
                    .append("\n");
        }

        // Build a chat request containing system instructions and user context.
        ChatRequest chatRequest = ChatRequest.builder()
                .messages(List.of(
                        SystemMessage.from(
                                SYSTEM_PROMPT + "\n" + instruction
                        ),
                        UserMessage.from(context.toString())
                ))
                .build();

        // Send the request to OpenAI and extract the generated text.
        return chatModel.chat(chatRequest)
                .aiMessage()
                .text();
    }
}