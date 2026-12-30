import { describe, expect, it } from 'vitest'
import { BYTE_LAYOUTS, placeFields } from './byte-layouts'

const ranges = (name: string) =>
  Object.fromEntries(placeFields(BYTE_LAYOUTS[name]).map((field) => [field.name, [field.start, field.end]]))

describe('byte layouts', () => {
  it('matches the 40-byte Norito header', () => {
    expect(ranges('norito')).toEqual({
      magic: [0, 4],
      major: [4, 5],
      minor: [5, 6],
      schema: [6, 22],
      compression: [22, 23],
      length: [23, 31],
      checksum: [31, 39],
      flags: [39, 40],
    })
  })

  it('matches the 48-byte IVM header', () => {
    expect(ranges('ivm')).toEqual({
      magic: [0, 4],
      version_major: [4, 5],
      version_minor: [5, 6],
      mode: [6, 7],
      max_cycles: [7, 15],
      abi_version: [15, 16],
      abi_hash: [16, 48],
    })
  })

  it('spells the magic values in ASCII', () => {
    const magic = (name: string) =>
      String.fromCharCode(...BYTE_LAYOUTS[name].fields[0].cells.map((cell) => Number.parseInt(cell ?? '', 16)))
    expect(magic('norito')).toBe('NRT0')
    expect(magic('ivm')).toBe('IVM\0')
  })
})
