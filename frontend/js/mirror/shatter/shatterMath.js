/**
 * Provides mathematical utilities for the shatter engine.
 */
class ShatterMath {

    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    static lerp(start, end, amount) {
        return start + (end - start) * amount;
    }

    static random(min = 1, max) {

        if (Array.isArray(min)) {
            return min[Math.floor(Math.random() * min.length)];
        }

        if (max === undefined) {
            max = min;
            min = 0;
        }

        return min + Math.random() * (max - min);
    }

    static distance(x1, y1, x2, y2) {
        return Math.hypot(x2 - x1, y2 - y1);
    }

    static map(value, inMin, inMax, outMin, outMax, bounded = false) {

        const result = outMin +
            (value - inMin) *
            (outMax - outMin) /
            (inMax - inMin);

        if (!bounded) return result;

        return this.clamp(
            result,
            Math.min(outMin, outMax),
            Math.max(outMin, outMax)
        );
    }
}