package org.example.digitalmirror.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.concurrent.TimeUnit;

@Component
public class MlProcessManager implements ApplicationRunner {

    private static final Logger log =
            LoggerFactory.getLogger(MlProcessManager.class);

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(2))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    private Process mlProcess;

    @Value("${ml.venv.path:ml/.venv}")
    private String venvPath;

    @Value("${ml.autostart.enabled:true}")
    private boolean autoStartEnabled;

    @Value("${ml.project.root:..}")
    private String projectRoot;

    @Value("${ml.api.url:http://127.0.0.1:8000}")
    private String mlApiUrl;

    @Value("${ml.startup.timeout:60}")
    private int startupTimeout;

    @Override
    public void run(ApplicationArguments args) throws Exception {

        if (!autoStartEnabled) {
            log.info("Automatic ML startup is disabled.");
            return;
        }

        // Reuse an existing healthy ML service.
        if (isMlReady()) {
            log.info("ML service is already running.");
            return;
        }

        try {
            startMlService();
            waitForMlService();

        } catch (Exception e) {
            stopMlService();
            throw e;
        }
    }

    private void startMlService() throws Exception {

        Path root = Path.of(projectRoot)
                .toAbsolutePath()
                .normalize();

        Path python = resolvePython(root);

        Path appDirectory = root.resolve(
                "ml/evidence_classifier/src"
        );

        if (!Files.isDirectory(appDirectory)) {
            throw new IllegalStateException(
                    "ML source directory not found: " + appDirectory
            );
        }

        URI apiUri = URI.create(mlApiUrl);

        // Start Uvicorn using the project's virtual environment.
        ProcessBuilder builder = new ProcessBuilder(
                python.toString(),
                "-m",
                "uvicorn",
                "final_model.api:app",
                "--app-dir",
                appDirectory.toString(),
                "--host",
                apiUri.getHost(),
                "--port",
                String.valueOf(apiUri.getPort())
        );

        // Preserve the repository root as the working directory.
        builder.directory(root.toFile());

        // Forward Python output to the Spring Boot console.
        builder.redirectErrorStream(true);
        builder.redirectOutput(ProcessBuilder.Redirect.INHERIT);

        builder.environment().put("PYTHONUNBUFFERED", "1");

        log.info("Starting ML service...");
        log.info("Python executable: {}", python);
        log.info("Working directory: {}", root);

        mlProcess = builder.start();

        log.info("ML process started. PID: {}", mlProcess.pid());
    }

    private Path resolvePython(Path root) {

        boolean windows = System.getProperty("os.name")
                .toLowerCase()
                .contains("win");

        // Resolve the configured virtual environment directory.
        Path venv = root.resolve(venvPath)
                .toAbsolutePath()
                .normalize();

        // Select the Python executable for the operating system.
        Path python = windows
                ? venv.resolve("Scripts/python.exe")
                : venv.resolve("bin/python");

        if (!Files.isRegularFile(python)) {
            throw new IllegalStateException(
                    "Python virtual environment not found: " + python
            );
        }

        return python;
    }

    private boolean isMlReady() {

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(mlApiUrl + "/health"))
                    .timeout(Duration.ofSeconds(2))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {
                return false;
            }

            JsonNode health = objectMapper.readTree(response.body());

            return "ok".equals(health.path("status").asText())
                    && health.path("model_loaded").asBoolean(false)
                    && "e06b".equals(
                    health.path("model_version").asText()
            );

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;

        } catch (Exception e) {
            return false;
        }
    }

    private void waitForMlService() throws InterruptedException {

        long deadline = System.nanoTime()
                + Duration.ofSeconds(startupTimeout).toNanos();

        log.info("Waiting for the ML model to become ready...");

        while (System.nanoTime() < deadline) {

            if (mlProcess != null && !mlProcess.isAlive()) {
                throw new IllegalStateException(
                        "ML process terminated with exit code: "
                                + mlProcess.exitValue()
                );
            }

            if (isMlReady()) {
                log.info("ML service is ready. Model E06b loaded.");
                return;
            }

            Thread.sleep(500);
        }

        throw new IllegalStateException(
                "ML service did not become ready within "
                        + startupTimeout + " seconds."
        );
    }

    @PreDestroy
    public void stopMlService() {

        // Stop only the process started by this manager.
        if (mlProcess == null || !mlProcess.isAlive()) {
            return;
        }

        log.info("Stopping ML service...");

        mlProcess.destroy();

        try {
            if (!mlProcess.waitFor(5, TimeUnit.SECONDS)) {
                mlProcess.destroyForcibly();
            }

        } catch (InterruptedException e) {
            mlProcess.destroyForcibly();
            Thread.currentThread().interrupt();
        }

        log.info("ML service stopped.");
    }
}
