// Documentary presentation scenarios keyed by claim ID.

const EVIDENCE_REGISTRY = {

    "crimea-001": {

        title: "The Annexation of Crimea",

        scenes: [

            // Scene 1: Medal obverse.
            {
                type: "image",

                src: "/assets/evidence/crimea-001/medal_obverse.jpg",

                title: "Material Evidence",

                caption: "Russian Ministry of Defence medal",

                duration: 5000
            },

            // Scene 2: Medal reverse.
            {
                type: "image",

                src: "/assets/evidence/crimea-001/medal_reverse.jpg",

                title: "For the Return of Crimea",

                caption: "20.02.14 — 18.03.14",

                duration: 7000
            },

            // Scene 3: Federation Council resolution.
            {
                type: "document",

                src: "/assets/evidence/crimea-001/rus_forces_in_crimea.png",

                title: "Resolution No. 48-SF",

                date: "1 MARCH 2014",

                caption: "Authorization to use Russian armed forces in Ukraine.",

                duration: 8000
            },

            // Scene 4: Ministry of Defence order.
            {
                type: "document",

                src: "/assets/evidence/crimea-001/order_160_medal.png",

                title: "Ministry of Defence Order No. 160",

                date: "21 MARCH 2014",

                caption: "Establishment of the medal 'For the Return of Crimea'.",

                duration: 8000
            },

            // Scene 5: Date engraved on the medal.
            {
                type: "date",

                date: "20 FEBRUARY 2014",

                caption: "The starting date engraved on the Russian military medal.",

                duration: 5000
            },

            // Scene 6: Effective control established by the ECHR.
            {
                type: "date",

                date: "27 FEBRUARY 2014",

                caption: "Russia exercised effective control over Crimea from this date.",

                source: "European Court of Human Rights",

                duration: 6000
            },

            // Scene 7: Authorization of military force.
            {
                type: "date",

                date: "1 MARCH 2014",

                caption: "The Russian Federation Council authorized the use of armed forces in Ukraine.",

                duration: 5000
            },

            // Scene 8: Annexation treaty.
            {
                type: "date",

                date: "18 MARCH 2014",

                caption: "Russia signed the treaty purporting to annex Crimea.",

                duration: 5000
            },

            // Scene 9: Verified conclusion.
            {
                type: "conclusion",

                title: "Russian troops seized and occupied Ukrainian Crimea in 2014.",

                caption: "Facts do not depend on belief.",

                duration: 5000
            }
        ],

        sources: [

            {
                title: "Military medal — obverse",

                url: "https://commons.wikimedia.org/wiki/File:Medal_For_the_Return_of_Crimea_avers.png"
            },

            {
                title: "Military medal — reverse",

                url: "https://commons.wikimedia.org/wiki/File:Medal_For_the_Return_of_Crimea_revers.png"
            },

            {
                title: "Federation Council — Resolution No. 48-SF",

                url: "/assets/evidence/crimea-001/rus_forces_in_crimea.png"
            },

            {
                title: "Ministry of Defence — Order No. 160",

                url: "/assets/evidence/crimea-001/order_160_medal.png"
            },

            {
                title: "European Court of Human Rights — Ukraine v. Russia",

                url: "https://hudoc.echr.coe.int/?i=001-207622"
            },

            {
                title: "Additional video evidence",

                url: "https://youtu.be/KNFj5fsEbHA?si=96kzJWlSFXkmT3Sp"
            }
        ]
    }
};