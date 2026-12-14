/**
 * Manages distortion effects for both mirrors.
 */
class RoundEffects {

    /**
     * Restores both mirrors for the next round.
     */
    reset() {

        window.resetHumanMirror?.();

        window.machineMask?.resetDistortion?.();
    }

    /**
     * Applies both distortion effects simultaneously.
     */
    apply(result) {

        const human = this.validateDistortion(
            result?.humanDistortion,
            "human"
        );

        const machine = this.validateDistortion(
            result?.machineDistortion,
            "machine"
        );

        // Apply both effects in the same execution cycle.
        window.mirrorController.showDistortion(human);

        window.machineMask.setDistortion(machine);

        return {
            human,
            machine
        };
    }

    /**
     * Validates a normalized distortion value.
     */
    validateDistortion(value, type) {

        const distortion = Number(value);

        if (
            value == null ||
            !Number.isFinite(distortion) ||
            distortion < 0 ||
            distortion > 1
        ) {
            throw new Error(
                `Invalid ${type} distortion value.`
            );
        }

        return distortion;
    }
}