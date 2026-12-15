// ==========================================
// Digital Mirror — Arduino Hardware Interface
// ==========================================

// Hardware pin configuration
const uint8_t POTENTIOMETER_PIN = A0;

const uint8_t START_NEXT_PIN = 2;
const uint8_t CONFIRM_PIN = 3;
const uint8_t EXPLORE_EVIDENCE_PIN = 4;
const uint8_t SKIP_PIN = 5;

// Serial communication configuration
const unsigned long BAUD_RATE = 9600;
const char REQUEST_COMMAND = '?';

// Button configuration
const unsigned long DEBOUNCE_MS = 30;
const uint8_t BUTTON_COUNT = 4;

const uint8_t BUTTON_PINS[BUTTON_COUNT] = {
    START_NEXT_PIN,
    CONFIRM_PIN,
    EXPLORE_EVIDENCE_PIN,
    SKIP_PIN
};

// Button state management
bool rawStates[BUTTON_COUNT];
bool stableStates[BUTTON_COUNT];
bool pendingPresses[BUTTON_COUNT] = {};

unsigned long lastChangeTimes[BUTTON_COUNT] = {};

// ==========================================
// INITIALIZATION
// ==========================================

void setup() {
    Serial.begin(BAUD_RATE);

    pinMode(POTENTIOMETER_PIN, INPUT);

    for (uint8_t i = 0; i < BUTTON_COUNT; i++) {
        pinMode(BUTTON_PINS[i], INPUT_PULLUP);

        rawStates[i] = digitalRead(BUTTON_PINS[i]);
        stableStates[i] = rawStates[i];
    }
}

// ==========================================
// BUTTON INPUT
// ==========================================

void updateButtons() {
    unsigned long now = millis();

    for (uint8_t i = 0; i < BUTTON_COUNT; i++) {
        bool reading = digitalRead(BUTTON_PINS[i]);

        if (reading != rawStates[i]) {
            rawStates[i] = reading;
            lastChangeTimes[i] = now;
        }

        if (now - lastChangeTimes[i] >= DEBOUNCE_MS) {

            if (stableStates[i] != rawStates[i]) {
                stableStates[i] = rawStates[i];

                // Register a new button press.
                if (stableStates[i] == LOW) {
                    pendingPresses[i] = true;
                }
            }
        }
    }
}

// ==========================================
// SERIAL COMMUNICATION
// ==========================================

void sendHardwareState() {
    int trustScore = analogRead(POTENTIOMETER_PIN);

    Serial.print(trustScore);

    for (uint8_t i = 0; i < BUTTON_COUNT; i++) {
        Serial.print(",");
        Serial.print(pendingPresses[i] ? 1 : 0);

        // Clear the event after transmission.
        pendingPresses[i] = false;
    }

    Serial.println();
}

// ==========================================
// MAIN LOOP
// ==========================================

void loop() {
    updateButtons();

    while (Serial.available() > 0) {
        char command = Serial.read();

        if (command == REQUEST_COMMAND) {
            sendHardwareState();
        }
    }
}