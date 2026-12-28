/** Clean instagram.com link without tracking parameters, or null if it isn't a post. */
export function cleanReelUrl(input: string): string | null {
  const link = input.match(/(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/[^\s]+/i)?.[0]
  if (!link) return null
  const path = link.replace(/^(?:https?:\/\/)?[^/]+/i, '')
  const match = path.match(/^\/(?:[\w.]+\/)?(reels?|p|tv|share)\/((?:reel\/|p\/)?[\w-]+)/i)
  if (!match) return null
  const kind = match[1]!.toLowerCase().replace('reels', 'reel')
  return `https://www.instagram.com/${kind}/${match[2]}/`
}
