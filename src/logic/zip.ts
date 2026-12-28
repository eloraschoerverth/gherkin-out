/** Reads one file out of a zip without loading the whole archive, since Health exports can be huge. */

const END = 0x06054b50
const END64 = 0x06064b50
const ENTRY = 0x02014b50
const TOO_BIG = 0xffffffff

interface Entry { name: string; method: number; compressed: number; size: number; offset: number }

const view = async (file: Blob, from: number, to: number) => new DataView(await file.slice(from, to).arrayBuffer())

async function directory(file: Blob) {
  const tailStart = Math.max(0, file.size - 66_000)
  const tail = await view(file, tailStart, file.size)
  let at = tail.byteLength - 22
  while (at >= 0 && tail.getUint32(at, true) !== END) at--
  if (at < 0) return null
  let [size, offset] = [tail.getUint32(at + 12, true), tail.getUint32(at + 16, true)]
  if (size === TOO_BIG || offset === TOO_BIG) {
    const locator = await view(file, tailStart + at - 20, tailStart + at)
    const end64 = Number(locator.getBigUint64(8, true))
    const record = await view(file, end64, end64 + 56)
    if (record.getUint32(0, true) !== END64) return null
    size = Number(record.getBigUint64(40, true))
    offset = Number(record.getBigUint64(48, true))
  }
  return view(file, offset, offset + size)
}

function entries(dir: DataView): Entry[] {
  const found: Entry[] = []
  const text = new TextDecoder()
  let at = 0
  while (at + 46 <= dir.byteLength && dir.getUint32(at, true) === ENTRY) {
    const [nameLength, extraLength, commentLength] = [dir.getUint16(at + 28, true), dir.getUint16(at + 30, true), dir.getUint16(at + 32, true)]
    const entry: Entry = {
      name: text.decode(new Uint8Array(dir.buffer, dir.byteOffset + at + 46, nameLength)),
      method: dir.getUint16(at + 10, true),
      compressed: dir.getUint32(at + 20, true),
      size: dir.getUint32(at + 24, true),
      offset: dir.getUint32(at + 42, true),
    }
    // Zip64 keeps the numbers that don't fit in an extra field, in this order.
    let extra = at + 46 + nameLength
    const extraEnd = extra + extraLength
    while (extra + 4 <= extraEnd) {
      if (dir.getUint16(extra, true) === 1) {
        let value = extra + 4
        for (const key of ['size', 'compressed', 'offset'] as const) {
          if (entry[key] !== TOO_BIG) continue
          entry[key] = Number(dir.getBigUint64(value, true))
          value += 8
        }
      }
      extra += 4 + dir.getUint16(extra + 2, true)
    }
    found.push(entry)
    at = extraEnd + commentLength
  }
  return found
}

/** The contents of the first choice of `pick`, or null when there is none. */
export async function unzip(file: Blob, pick: (entries: { name: string; size: number }[]) => { name: string } | undefined) {
  const dir = await directory(file)
  if (!dir) return null
  const all = entries(dir)
  const chosen = pick(all)
  const entry = all.find(e => e === chosen)
  if (!entry) return null
  const header = await view(file, entry.offset, entry.offset + 30)
  const start = entry.offset + 30 + header.getUint16(26, true) + header.getUint16(28, true)
  const raw = file.slice(start, start + entry.compressed).stream()
  if (entry.method === 0) return raw
  return entry.method === 8 ? raw.pipeThrough(new DecompressionStream('deflate-raw')) : null
}
