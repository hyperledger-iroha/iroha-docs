import type { Tone } from './scenes'

export interface ByteField {
  /** Field name as the implementation spells it. */
  name: string
  tone: Tone
  /** One entry per cell. `null` marks a value that differs from message to message. */
  cells: (string | null)[]
}

export interface ByteLayout {
  /** One field per caption in the page's ordered list. */
  fields: ByteField[]
}

const varies = (count: number): null[] => Array.from({ length: count }, () => null)
const zeros = (count: number): string[] => Array.from({ length: count }, () => '00')

export const BYTE_LAYOUTS = {
  norito: {
    fields: [
      { name: 'magic', tone: 'hi', cells: ['4E', '52', '54', '30'] },
      { name: 'major', tone: 'sumi', cells: ['00'] },
      { name: 'minor', tone: 'sumi', cells: ['00'] },
      { name: 'schema', tone: 'ai', cells: varies(16) },
      { name: 'compression', tone: 'yama', cells: ['00'] },
      { name: 'length', tone: 'wakatake', cells: varies(8) },
      { name: 'checksum', tone: 'fuji', cells: varies(8) },
      { name: 'flags', tone: 'yama', cells: varies(1) },
    ],
  },
  ivm: {
    fields: [
      { name: 'magic', tone: 'hi', cells: ['49', '56', '4D', '00'] },
      { name: 'version_major', tone: 'sumi', cells: ['01'] },
      { name: 'version_minor', tone: 'sumi', cells: ['01'] },
      { name: 'mode', tone: 'yama', cells: ['00'] },
      { name: 'max_cycles', tone: 'wakatake', cells: zeros(8) },
      { name: 'abi_version', tone: 'sumi', cells: ['01'] },
      { name: 'abi_hash', tone: 'ai', cells: varies(32) },
    ],
  },
} satisfies Record<string, ByteLayout> as Record<string, ByteLayout>

export type ByteLayoutName = keyof typeof BYTE_LAYOUTS

export interface PlacedField extends ByteField {
  start: number
  /** Exclusive end offset. */
  end: number
}

/** Add byte offsets to each field in wire order. */
export function placeFields(layout: ByteLayout): PlacedField[] {
  let start = 0
  return layout.fields.map((field) => {
    const placed = { ...field, start, end: start + field.cells.length }
    start = placed.end
    return placed
  })
}
