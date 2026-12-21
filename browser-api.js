// Firefox exposes Promise-based WebExtensions APIs under browser; Chrome 120+
// supports the Promise APIs used here under chrome.
export const api=globalThis.browser ?? globalThis.chrome;
