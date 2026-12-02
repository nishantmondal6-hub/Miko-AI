export function openWebsite(url: string) {
    const newTab = window.open(url, "_blank");

    if (newTab) {
        newTab.opener = null;

    }

    if (!newTab) {
        throw new Error("Failed to open the website");

    }

    return {
    success: true,
    message: `Opening ${url}`,

};


}

export function openYouTube() {

    return openWebsite("https://www.youtube.com");   

}

export function searchYouTube(query: string) {
    const url = "https://www.youtube.com/results?search_query=" + encodeURIComponent(query);

    return openWebsite(url);

}

export function searchGoogle(query: string) {
    const url = "https://www.google.com/search?q=" + encodeURIComponent(query);

    return openWebsite(url);
    
}

export function openWebsiteByName(site: string) {
    const cleanedSite = site.trim();
    if (!cleanedSite) {
        throw new Error("Site name cannot be empty");

    }

    if (/^https?:\/\//i.test(cleanedSite)) {
        return openWebsite(cleanedSite);

    }

    if (
        /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(cleanedSite)
    ) {
        return openWebsite(`https://${cleanedSite}`);

    }

    const searchUrl = "https://www.google.com/search?q=" + encodeURIComponent(`${cleanedSite} official website`);

    return openWebsite(searchUrl);


}





