/** Open the search palette from anywhere. Kept apart from the palette so importing it stays cheap. */
export const openSearch = () => window.dispatchEvent(new Event("open-search"));
