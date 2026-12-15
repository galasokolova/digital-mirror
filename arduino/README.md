
# Arduino Hardware Interface

**The Anatomy of Distortion: A Digital Mirror**

Author: Galina Sokolova  
IADE — Academic Year 2026/2027  
Milestone 2 — Functional Prototype

## 1. Overview

The physical Arduino controller provides a tangible interface for interacting with the Digital Mirror installation.

The controller allows visitors to evaluate claims, submit their judgments, explore documentary evidence, and navigate the installation without using a mouse or keyboard.

The physical prototype has been implemented, integrated with the Java backend, and functionally tested.

An on-screen simulator remains available as an alternative interaction interface.

## 2. Hardware Components

| Component | Quantity | Purpose |
|---|---:|---|
| Arduino Uno | 1 | Hardware input processing |
| Push button | 4 | Interaction and navigation |
| 10 kΩ potentiometer | 1 | Human trust evaluation |
| Breadboard | 1 | Circuit prototyping |
| Jumper wires | As required | Electrical connections |
| USB cable | 1 | Power and serial communication |

## 3. Pin Configuration

| Arduino pin | Component | Function |
|---|---|---|
| D2 | START / NEXT | Start the experience or advance to the next round |
| D3 | CONFIRM | Submit the human trust score |
| D4 | EXPLORE EVIDENCE | Open the documentary evidence presentation |
| D5 | SKIP | Skip the introductory video |
| A0 | Potentiometer | Read the human trust score |
| 5V | Potentiometer | Supply voltage |
| GND | Buttons and potentiometer | Common ground |

### Button Wiring

Each button is connected between its assigned digital input pin and GND.

The firmware uses the Arduino `INPUT_PULLUP` configuration.

- HIGH: button released.
- LOW: button pressed.

External pull-up resistors are not required.

A software debounce interval of 30 milliseconds is used to reduce unintended button events.

### Potentiometer Wiring

The potentiometer has three terminals:

- First outer terminal: 5V.
- Middle terminal (wiper): A0.
- Second outer terminal: GND.

The analog input produces integer values between 0 and 1023.

These values are normalized to a trust score between 0.0 and 1.0.

## 4. Physical Interaction

| Control | Behaviour |
|---|---|
| START / NEXT | Activate the installation, begin a round, or advance to the next claim |
| CONFIRM | Confirm the selected trust score |
| EXPLORE EVIDENCE | Start documentary evidence playback when available |
| SKIP | Skip the introductory video |
| Potentiometer | Adjust the trust score during the evaluation phase |

The availability of each action depends on the current interaction state.

The potentiometer is active during the human evaluation phase. Changes made after confirmation do not modify the submitted evaluation.

## 5. Firmware

The firmware is located at:

`DigitalMirrorArduino/DigitalMirrorArduino.ino`

### Upload Instructions

1. Install Arduino IDE.
2. Connect the Arduino Uno through USB.
3. Open `DigitalMirrorArduino.ino`.
4. Select Arduino Uno as the board.
5. Select the corresponding serial port.
6. Compile and upload the firmware.

No additional Arduino libraries are required.

## 6. Serial Communication

Communication between Arduino and the Java orchestrator uses a USB serial request-response protocol.

| Parameter | Value |
|---|---|
| Baud rate | 9600 |
| Request command | `?` |
| Data format | Comma-separated integers |
| Analog range | 0–1023 |
| Button event values | 0 or 1 |
| Response termination | Newline |
| Debounce interval | 30 ms |

The Arduino continuously monitors the physical buttons but transmits data only after receiving a request from the orchestrator.

### Response Format

    potentiometer,startNext,confirm,exploreEvidence,skip

Example:

    512,0,0,0,0

This response represents a potentiometer reading of 512 with no pending button events.

Example:

    475,1,0,0,0

This response represents a potentiometer reading of 475 and a START / NEXT button press.

Button events are cleared after transmission.

## 7. Backend Integration

The Spring Boot `ArduinoSerialService` manages serial communication with the physical controller.

The backend is responsible for:

- Opening the configured serial port.
- Requesting hardware readings.
- Validating incoming data.
- Normalizing analog values.
- Maintaining button event counters.
- Monitoring hardware connection status.
- Exposing hardware state through a REST API.

The frontend does not communicate directly with the Arduino.

### Communication Architecture

    Physical Controller
           |
           | USB Serial — 9600 baud
           v
    ArduinoSerialService
           |
           v
    Spring Boot REST API
           |
           | HTTP / JSON
           v
    ArduinoHardwareAdapter
           |
           v
    Installation Interaction Flow

## 8. Configuration

Arduino communication is configured in:

`orchestrator/src/main/resources/application.properties`

```properties
arduino.enabled=true
arduino.port=COM3
arduino.baud-rate=9600
arduino.read-timeout-ms=150
arduino.response-timeout-ms=100
arduino.poll-interval-ms=40
arduino.startup-delay-ms=2000
arduino.request-command=?
arduino.analog-min=0
arduino.analog-max=1023
```

The prototype was tested using COM3 on Windows 11.

The serial port must be adjusted when running the installation on a computer where the Arduino is assigned a different port.

Automatic port detection can also be requested:

```properties
arduino.port=auto
```

To disable physical hardware communication and use the on-screen simulator:

```properties
arduino.enabled=false
```

## 9. REST API

The current hardware state is available at:

http://localhost:8080/api/hardware/state

Example response:

```json
{
  "connected": true,
  "potentiometerValue": 0,
  "trustScore": 0.0,
  "startNextCount": 1,
  "confirmCount": 1,
  "exploreEvidenceCount": 1,
  "skipCount": 1
}
```

The button counters represent accumulated button events rather than the current electrical state of each button.

This allows the frontend to detect new interactions by comparing successive hardware states.

## 10. Frontend Integration

The physical controller is connected to the existing installation workflow through:

`frontend/js/common/arduinoHardwareAdapter.js`

The adapter periodically requests the hardware state from the backend and translates physical input into existing installation actions.

The physical controller and the on-screen simulator share the same interaction logic.

A small analog change threshold is used to reduce unnecessary updates caused by potentiometer fluctuations.

## 11. Testing

### Arduino Serial Monitor

1. Open Arduino IDE.
2. Open Serial Monitor.
3. Select 9600 baud.
4. Select No line ending.
5. Send the `?` command.
6. Rotate the potentiometer and repeat the request.
7. Press each physical button and request the hardware state.

Close Serial Monitor before starting the Spring Boot application. Otherwise, the serial port may be unavailable to the backend.

### Start the Installation

From the repository root:

```bash
cd orchestrator
mvn spring-boot:run
```

Open the hardware API endpoint to verify the connection and button counters.

### Functional Test Results

| Test | Result |
|---|---|
| Arduino firmware compilation | Passed |
| Firmware upload | Passed |
| Serial communication | Passed |
| Analog potentiometer readings | Passed |
| Four physical button inputs | Passed |
| Java backend connection | Passed |
| REST API hardware state | Passed |
| Physical START EXPERIENCE | Passed |
| Physical START / NEXT | Passed |
| Physical introduction SKIP | Passed |
| Physical trust evaluation | Passed |
| Physical CONFIRM | Passed |
| Physical EXPLORE EVIDENCE | Passed |

The physical controls were tested within the integrated installation workflow.

These results represent functional prototype testing rather than long-term hardware reliability testing.

## 12. Troubleshooting

| Problem | Suggested action |
|---|---|
| Arduino is not detected | Check the USB cable and serial port |
| Serial port is unavailable | Close Arduino Serial Monitor |
| Hardware API reports disconnected | Check the configuration and restart the application |
| Potentiometer does not respond | Check the A0, 5V and GND connections |
| Button does not respond | Check the assigned digital pin and GND connection |
| Physical controls are unavailable | Use the on-screen simulator |

## 13. Current Limitations and Future Work

The Milestone 2 prototype provides a functional physical interaction interface.

The following improvements remain planned:

- Sound sensor integration.
- Voice-controlled interaction.
- Physical audio volume control.
- Extended SKIP functionality for claim and evidence videos.
- Documentary evidence replay controls.
- Automatic serial reconnection.
- Final controller enclosure and exhibition design.
- Extended hardware reliability testing.

The sound sensor is not part of the current implemented prototype.

## 14. Academic Context

This component contributes to the curricular unit:

**Physical Computing and Internet of Things**

The prototype demonstrates:

- Analog sensor data acquisition.
- Digital input processing.
- Embedded programming.
- Software debouncing.
- USB serial communication.
- REST API integration.
- Real-time physical interaction with a creative programming application.
- Integration of physical input into a machine learning evaluation workflow.

## Project Repository

https://github.com/galasokolova/digital-mirror

For general installation instructions, see the [main project README](../README.md).
