// One place that turns a file name into a URL. The single-file preview fills window.__FILES with data URLs.
export const file=n=>window.__FILES?.[n]||new URL('../'+n,import.meta.url).href;
