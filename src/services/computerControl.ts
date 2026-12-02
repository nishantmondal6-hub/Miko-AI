const LOCAL_AGENT_URL = "http://127.0.0.1:8001";

export async function openYouTube() {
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

export async function searchYouTube(query: string) {
    const response = await fetch(
        `${LOCAL_AGENT_URL}/search-youtube?query=${encodeURIComponent(query)}`,
        {
            method: "POST",
        }
    );
    if (!response.ok) {
        throw new Error("Failed to search YouTube");
    }
    return response.json();
    
}

export async function openWebsite(url: string) {
    const response = await fetch(`${LOCAL_AGENT_URL}/open-website`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",

        },
        body: JSON.stringify({ url }),
    });

    if (!response.ok) {
        throw new Error("Failed to open website");

    }

    return response.json();
    
}