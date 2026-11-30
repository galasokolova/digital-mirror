// Local media registry keyed by the exact backend claim ID.
// Each word timestamp is measured in seconds from the start of playback.
// Optional evidence: { type: "IMAGE" | "TEXT" | "VIDEO" | "PDF", url, text, title, source, sourceUrl }.
// Register only verified evidence; no sample evidence is fabricated here.


// Local media and documentary evidence registry.
const VIDEO_REGISTRY = {

    "crimea-001": {

        src: "/assets/video/putin_crimea_2014.mp4",

        evidenceTitle: "Russian Military Operation in Crimea",

        evidenceImages: [

            {
                src: "/assets/evidence/crimea-001/medal_obverse.png",
                caption: "Russian Ministry of Defence medal — For the Return of Crimea"
            },

            {
                src: "/assets/evidence/crimea-001/medal_reverse.png",
                caption: "Engraved campaign dates: 20.02.14 – 18.03.14"
            }
        ],

        evidenceDetails: [

            {
                date: "17 December 2013",

                title: "Reported Advance Procurement",

                text: "A journalistic investigation published in 2017 identified a tender reportedly related to medal production months before the annexation of Crimea. The procurement details were subsequently hidden from public access.",

                reference: "Tender No. 0173100004513004233"
            },

            {
                date: "20 February – 18 March 2014",

                title: "Engraved Campaign Dates",

                text: "The reverse side of the Russian Ministry of Defence medal records the dates associated with the military operation in Crimea."
            },

            {
                date: "21 March 2014",

                title: "Official Ministry of Defence Order",

                text: "Order No. 160 established the campaign medal 'For the Return of Crimea'. The first awards were presented on 24 March 2014.",

                reference: "Russian Ministry of Defence Order No. 160"
            },

            {
                date: "17 April 2014",

                title: "Admission of Military Involvement",

                text: "Vladimir Putin publicly acknowledged the involvement of Russian military personnel in the operation in Crimea."
            },

            {
                date: "14 January 2021",

                title: "European Court of Human Rights",

                text: "The Court published its finding that Russia exercised effective control over Crimea from 27 February 2014."
            }
        ],

        conclusion: "Russian troops seized and occupied Ukrainian Crimea in 2014.",

        sources: [

            {
                title: "Medal — For the Return of Crimea",
                url: "https://en.wikipedia.org/wiki/Medal_%22For_the_Return_of_Crimea%22"
            },

            {
                title: "Order No. 160 — bibliographic reference",
                url: "https://en.wikipedia.org/wiki/Medal_%22For_the_Return_of_Crimea%22#cite_note-4"
            },

            {
                title: "2013 Procurement — investigation references",
                url: "https://en.wikipedia.org/wiki/Medal_%22For_the_Return_of_Crimea%22#Chronology"
            },

            {
                title: "European Court of Human Rights — Ukraine v. Russia (re Crimea)",
                url: "https://hudoc.echr.coe.int/?i=001-207622"
            },

            {
                title: "European Court of Human Rights — Grand Chamber Judgment",
                url: "https://hudoc.echr.coe.int/?i=002-14347"
            }
        ]
    }
};