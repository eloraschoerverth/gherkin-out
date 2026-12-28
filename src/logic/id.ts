/** crypto.randomUUID needs HTTPS, which local previews on the phone don't have. */
export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
