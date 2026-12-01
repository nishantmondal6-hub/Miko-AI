const LOCAL_AGENT_URL = "http://127.0.0.1:8001";

export async function openYoutube() {
    const response = await fetch(
        `${LOCAL_AGENT_URL}/open-youtube`,
        {
            method: "POST",

        }

    );

    if (!response.ok) {
        throw new Error("Failed to open YouTube");
    }
    return response.json();


}

export async function searchYoutube(query: string) {
    const response = await fetch(
        `${LOCAL_AGENT_URL}/search-youtube?query=${encodeURIComponent(query)}`,
        {
            method: "POST",
        }
    );
    if (!response.ok) {
        throw new Error("Failed to search Youtube");
    }
    return response.json();
    
}