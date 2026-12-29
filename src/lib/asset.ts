/** Path of a file in /public. The hosted preview serves the same files from a relative base. */
export const asset = (path: string) => ((globalThis as { __BASE?: string }).__BASE ?? "") + path;
