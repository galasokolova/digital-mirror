// Local media registry keyed by the exact backend claim ID.
// Each word timestamp is measured in seconds from the start of playback.
// Optional evidence: { type: "IMAGE" | "TEXT" | "VIDEO" | "PDF", url, text, title, source, sourceUrl }.
// Register only verified evidence; no sample evidence is fabricated here.
const VIDEO_REGISTRY = {

    "demo-001": {
        src: "assets/video/001-demo.mp4",

        words: [
            { time: 0.2, text: "The" },
            { time: 0.5, text: "committee" },
            { time: 1.1, text: "approved" },
            { time: 1.7, text: "the" },
            { time: 2.0, text: "proposal." }
        ]
    }

};