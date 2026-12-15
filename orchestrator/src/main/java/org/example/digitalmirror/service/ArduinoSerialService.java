package org.example.digitalmirror.service;

import com.fazecast.jSerialComm.SerialPort;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.example.digitalmirror.config.ArduinoProperties;
import org.example.digitalmirror.dto.HardwareStateDto;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class ArduinoSerialService {

    private final ArduinoProperties properties;

    private SerialPort activePort;
    private Thread listenerThread;

    private volatile boolean isRunning = false;

    private final AtomicReference<HardwareStateDto> latestState =
            new AtomicReference<>(
                    new HardwareStateDto(
                            false,
                            512,
                            0.5,
                            0, 0, 0, 0
                    )
            );

    public ArduinoSerialService(ArduinoProperties properties) {
        this.properties = properties;
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    @PostConstruct
    public void startSerialListener() {

        if (!properties.enabled()) {
            System.out.println(
                    "[Hardware] Physical Arduino disabled."
            );
            return;
        }

        activePort = findSerialPort();

        if (activePort == null) {
            System.err.println(
                    "[Hardware] Arduino serial port not found."
            );
            return;
        }

        activePort.setComPortParameters(
                properties.baudRate(),
                8,
                SerialPort.ONE_STOP_BIT,
                SerialPort.NO_PARITY
        );

        activePort.setComPortTimeouts(
                SerialPort.TIMEOUT_READ_BLOCKING,
                properties.readTimeoutMs(),
                0
        );

        if (!activePort.openPort()) {
            System.err.println(
                    "[Hardware] Failed to open serial port."
            );
            return;
        }

        System.out.println(
                "[Hardware] Serial port opened: "
                        + activePort.getSystemPortName()
        );

        isRunning = true;

        listenerThread = new Thread(
                this::pollArduinoLoop,
                "Arduino-Polling-Thread"
        );

        listenerThread.setDaemon(true);
        listenerThread.start();
    }

    // ==========================================
    // SERIAL PORT DETECTION
    // ==========================================

    private SerialPort findSerialPort() {

        SerialPort[] ports = SerialPort.getCommPorts();

        String configuredPort = properties.port();

        for (SerialPort port : ports) {

            String name = port.getSystemPortName();

            String description = port
                    .getDescriptivePortName()
                    .toLowerCase(Locale.ROOT);

            if (!"auto".equalsIgnoreCase(configuredPort)) {

                if (name.equalsIgnoreCase(configuredPort)) {
                    return port;
                }

            } else {

                if (description.contains("arduino")
                        || description.contains("ch340")
                        || description.contains("ch341")
                        || description.contains("usb-serial")
                        || description.contains("usb serial")) {

                    return port;
                }
            }
        }

        return null;
    }

    // ==========================================
    // SERIAL POLLING
    // ==========================================

    private void pollArduinoLoop() {

        try {

            Thread.sleep(properties.startupDelayMs());

            try (
                    InputStream in = activePort.getInputStream();
                    OutputStream out = activePort.getOutputStream()
            ) {

                byte[] request = properties.requestCommand()
                        .getBytes(StandardCharsets.US_ASCII);

                while (isRunning) {

                    out.write(request);
                    out.flush();

                    String response = readResponse(in);

                    if (response == null
                            || !processResponse(response)) {

                        markDisconnected();
                    }

                    Thread.sleep(properties.pollIntervalMs());
                }
            }

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

        } catch (Exception e) {

            if (isRunning) {
                System.err.println(
                        "[Hardware] Polling error: "
                                + e.getMessage()
                );
            }

        } finally {

            isRunning = false;

            markDisconnected();

            if (activePort != null && activePort.isOpen()) {
                activePort.closePort();
            }
        }
    }

    // ==========================================
    // SERIAL RESPONSE READING
    // ==========================================

    private String readResponse(InputStream in)
            throws Exception {

        StringBuilder response = new StringBuilder();

        long startTime = System.nanoTime();

        long timeout =
                properties.responseTimeoutMs() * 1_000_000L;

        while (isRunning
                && System.nanoTime() - startTime < timeout) {

            if (in.available() > 0) {

                int value = in.read();

                if (value == -1) {
                    return null;
                }

                if (value == '\n') {
                    return response.toString().trim();
                }

                if (value != '\r') {
                    response.append((char) value);
                }

                if (response.length() > 128) {
                    return null;
                }

            } else {

                Thread.sleep(2);
            }
        }

        return null;
    }

    // ==========================================
    // HARDWARE STATE PROCESSING
    // ==========================================

    private boolean processResponse(String response) {

        String[] parts = response.split(",", -1);

        if (parts.length != 5) {
            return false;
        }

        try {

            int potentiometer = Integer.parseInt(
                    parts[0].trim()
            );

            int startNext = Integer.parseInt(
                    parts[1].trim()
            );

            int confirm = Integer.parseInt(
                    parts[2].trim()
            );

            int exploreEvidence = Integer.parseInt(
                    parts[3].trim()
            );

            int skip = Integer.parseInt(
                    parts[4].trim()
            );

            if (potentiometer < 0
                    || potentiometer > 1023
                    || !isValidButtonEvent(startNext)
                    || !isValidButtonEvent(confirm)
                    || !isValidButtonEvent(exploreEvidence)
                    || !isValidButtonEvent(skip)) {

                return false;
            }

            double trustScore = normalize(potentiometer);

            HardwareStateDto previous = latestState.get();

            latestState.set(
                    new HardwareStateDto(
                            true,
                            potentiometer,
                            trustScore,
                            previous.startNextCount() + startNext,
                            previous.confirmCount() + confirm,
                            previous.exploreEvidenceCount()
                                    + exploreEvidence,
                            previous.skipCount() + skip
                    )
            );

            if (!previous.connected()) {

                System.out.println(
                        "[Hardware] Valid Arduino data received."
                );
            }

            return true;

        } catch (NumberFormatException e) {

            return false;
        }
    }

    private boolean isValidButtonEvent(int value) {
        return value == 0 || value == 1;
    }

    // ==========================================
    // POTENTIOMETER NORMALIZATION
    // ==========================================

    private double normalize(int value) {

        int min = properties.analogMin();
        int max = properties.analogMax();

        if (max <= min) {
            return 0.5;
        }

        double normalized =
                (value - min) / (double) (max - min);

        return Math.clamp(normalized, 0.0, 1.0);
    }

    // ==========================================
    // CONNECTION STATUS
    // ==========================================

    private void markDisconnected() {

        HardwareStateDto previous = latestState.get();

        if (!previous.connected()) {
            return;
        }

        latestState.set(
                new HardwareStateDto(
                        false,
                        previous.potentiometerValue(),
                        previous.trustScore(),
                        previous.startNextCount(),
                        previous.confirmCount(),
                        previous.exploreEvidenceCount(),
                        previous.skipCount()
                )
        );
    }

    // ==========================================
    // PUBLIC API
    // ==========================================

    public HardwareStateDto getLatestHardwareState() {
        return latestState.get();
    }

    public double getHumanScore() {
        return latestState.get().trustScore();
    }

    // ==========================================
    // CLEANUP
    // ==========================================

    @PreDestroy
    public void cleanup() {

        isRunning = false;

        if (listenerThread != null) {
            listenerThread.interrupt();
        }

        if (activePort != null && activePort.isOpen()) {
            activePort.closePort();
        }

        markDisconnected();

        System.out.println(
                "[Hardware] Serial communication stopped."
        );
    }
}
