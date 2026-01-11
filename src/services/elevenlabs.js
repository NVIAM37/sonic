// iTunes Search API Configuration
const API_BASE = "https://itunes.apple.com/search";

/**
 * Searches for a music preview on iTunes based on a query.
 * @param {string} query - The search term (genre, vibe, or keyword).
 * @param {number} durationSec - specific param unused in iTunes search but kept for signature compatibility.
 * @returns {Promise<string>} - The URL of the audio preview.
 */
export async function generateMusic(query, durationSec = 15) {
    try {
        console.log(`Searching iTunes for: ${query}`);

        // Construct the iTunes search URL
        // We limit to 1 result, media type music
        const itunesUrl = `${API_BASE}?term=${encodeURIComponent(query)}&media=music&entity=song&limit=1`;

        let response;
        try {
            // Try direct fetch first (iTunes usually supports CORS)
            console.log("Attempting direct fetch...");
            response = await fetch(itunesUrl);
        } catch (directError) {
            console.warn("Direct iTunes fetch failed/blocked, switching to fallback proxy...", directError);
        }

        // If direct fetch didn't yield a valid response (or failed network-wise), try fallback
        if (!response || !response.ok) {
            console.log("Attempting fallback proxy (allorigins)...");
            // Fallback to allorigins proxy
            // Note: allorigins returns JSON with 'contents' property containing the raw text
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(itunesUrl)}`;
            response = await fetch(proxyUrl);

            if (!response.ok) {
                throw new Error(`Proxy fallback failed: ${response.statusText}`);
            }

            const wrapperData = await response.json();
            // Parse the actual iTunes JSON inside 'contents'
            const data = JSON.parse(wrapperData.contents);

            return processItunesData(data, query);
        }

        const data = await response.json();
        return processItunesData(data, query);

    } catch (error) {
        console.error("Error searching music:", error);
        throw error;
    }
}

function processItunesData(data, query) {
    if (data.resultCount === 0) {
        console.warn("No results found on iTunes for query:", query);
        // Fallback to a default generic search if specific one fails
        if (query !== "cinematic background") {
            return generateMusic("cinematic background");
        }
        throw new Error("No music found");
    }

    const track = data.results[0];
    console.log("Found track in iTunes:", track.trackName, "by", track.artistName);

    return track.previewUrl;
}
