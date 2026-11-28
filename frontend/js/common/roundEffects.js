// Manages visual effects associated with each evaluation round.
class RoundEffects {

    // Reset both participants before a new claim.
    reset() {

        window.resetHumanMirror?.();

        window.machineFrame?.reset?.();

        window.machineInterference?.setDistortion?.(0);
    }

    // Apply the distortion values calculated by the backend.
    apply(result) {

        const human = Number(result.humanDistortion);
        const machine = Number(result.machineDistortion);

        // Validate distortion values before applying visual effects.
        if (
            result.humanDistortion == null ||
            result.machineDistortion == null ||
            ![human, machine].every(value =>
                Number.isFinite(value) &&
                value >= 0 &&
                value <= 1
            )
        ) {
            throw new Error(
                "Invalid distortion values from backend"
            );
        }

        // Apply human mirror distortion.
        window.setHumanDistortion?.(human);

        // Apply machine mirror distortion.
        window.machineFrame?.setDistortion?.(machine);

        window.machineInterference?.setDistortion?.(machine);

        // Return validated values to the controller.
        return {
            human,
            machine
        };
    }
}