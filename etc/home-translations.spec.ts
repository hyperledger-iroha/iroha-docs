import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { HOME_TRANSLATIONS } from './home-translations'
import { TRANSLATED_LOCALES } from './locales'

/** Collect the prose fields of the home page front matter, joining folded lines. */
async function homeStrings(): Promise<string[]> {
  const source = await readFile(path.resolve(__dirname, '..', 'src', 'index.md'), 'utf8')
  const lines = source.split('---')[1].split('\n')
  const strings = new Set<string>()
  for (let index = 0; index < lines.length; index += 1) {
    const field = /^(\s*(?:-\s*)?)(?:alt|details|tagline|text|title):(?:\s*(.*))?$/u.exec(lines[index])
    if (!field) continue
    const value = [field[2]?.trim()]
    while (lines[index + 1]?.trim() && lines[index + 1].search(/\S/u) > field[1].length) {
      index += 1
      value.push(lines[index].trim())
    }
    const text = value.filter(Boolean).join(' ')
    if (text) strings.add(text)
  }
  return [...strings]
}

describe('home page translations', () => {
  test.each(TRANSLATED_LOCALES.map(({ key }) => key))('covers the English home page in %s', async (key) => {
    expect(Object.keys(HOME_TRANSLATIONS[key]).sort()).toEqual((await homeStrings()).sort())
    for (const translation of Object.values(HOME_TRANSLATIONS[key])) expect(translation.trim()).not.toBe('')
  })
})
