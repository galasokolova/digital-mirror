/**
 * Manages human mirror distortion.
 */
class RoundEffects {

    reset() {

        window.resetHumanMirror?.();
    }

    apply(result) {

        const human = Number(
            result?.humanDistortion
        );

        if (
            result?.humanDistortion == null ||
            !Number.isFinite(human) ||
            human < 0 ||
            human > 1
        ) {

            throw new Error(
                "Invalid human distortion value."
            );
        }

        window.mirrorController.showDistortion(human);

        return { human };
    }
}