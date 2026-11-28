// HTTP client for the existing Spring Boot claim endpoints.
const ClaimAPI = {

    baseUrl: "/api/claims",

    // Send a request, check the HTTP status and decode the JSON response.
    async request(path, options = {}) {
        const response = await fetch(
            `${this.baseUrl}${path}`,
            options
        );

        if (!response.ok) {
            const message = await response.text();

            throw new Error(
                `API error ${response.status}: ${message}`
            );
        }

        return response.json();
    },

    // Fetch the next claim.
    async next() {
        return this.request("/next");
    },

    // Request the machine prediction for this claim.
    async analyze(claimId) {
        return this.request(
            `/${encodeURIComponent(claimId)}/analyze`,
            { method: "POST" }
        );
    },

    // Submit the normalized human score and receive distortion values.
    async confirm(claimId, humanScore) {
        return this.request(
            `/${encodeURIComponent(claimId)}/confirm`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ humanScore })
            }
        );
    },

    // Fetch the verified label and any evidence supplied by the backend.
    async reveal(claimId) {
        return this.request(
            `/${encodeURIComponent(claimId)}/reveal`
        );
    }
};
