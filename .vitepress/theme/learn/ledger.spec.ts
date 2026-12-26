import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { describe, it, expect } from 'vitest'
import { ALL_LOCALES } from '../../../etc/locales'
import { addressParts, clientTemplate, exampleAddress, exampleSnapshot, hexOf, receipt, snapshot } from './ledger'
import labels from './labels.json'

describe('browser examples', () => {
  it('keeps the reference address intact and separates its parts without normalization', () => {
    const ref = readFileSync('src/reference/i105.md', 'utf8')
    expect(ref).toContain(exampleAddress)
    const parts = addressParts(exampleAddress)!
    expect(parts.prefix + parts.payload + parts.checksum).toEqual(exampleAddress)
    expect(parts.discriminant).toBe(369)
    expect(parts.checksum).toBe('5C52HK')
    expect(addressParts(exampleAddress.replace('test', 'sora'))?.discriminant).toBe(753)
    expect(addressParts(exampleAddress.normalize('NFKC'))).toBeUndefined()
    expect(addressParts('example@payments.universal')).toBeUndefined()
    expect(addressParts(exampleAddress + ' ')).toBeUndefined()
  })
  it('only requests hex hashes and compares whole hashes on lookup', () => {
    const sample = exampleSnapshot.transactions[0]
    const display = 'hash:' + sample.hash.toUpperCase() + '#8AFE'
    expect(hexOf(display)).toBe(sample.hash)
    expect(hexOf(' /' + sample.hash)).toBeUndefined()
    expect(hexOf(sample.hash.slice(2))).toBeUndefined()
    expect(receipt({ ...sample, hash: display }, sample.hash).hash).toBe(display)
    expect(() => receipt(sample, 'f'.repeat(64))).toThrow()
    expect(() => receipt({ hash: sample.hash })).toThrow()
  })
  it('distinguishes empty responses from invalid snapshots', () => {
    const status = { blocks: 1, peers: 0, queue_size: 0 }
    expect(snapshot(status, { items: [] }, { items: [] }).height).toBe(1)
    expect(() => snapshot({}, { items: [] }, { items: [] })).toThrow()
    expect(() => snapshot(status, { items: [] }, {})).toThrow()
  })
  it.each(['local', 'taira', 'minamoto'] as const)(
    'uses a separate key file and one network selector for %s',
    (network) => {
      const file = clientTemplate(network)
      expect(file).toContain('private_key_file = "./' + network + '-client-key/private.key"')
      expect(file).not.toContain('private_key =')
      expect(file.match(/^network_id(?:_file)? =/gmu)).toHaveLength(1)
      if (network === 'local') expect(file).toContain('chain_discriminant = 753')
      else {
        expect(file).toContain(`profile = "${network}"`)
        for (const line of file
          .split('\n')
          .filter((line) => /^(?:chain|torii_url|profile|private_key_file) =/u.test(line))) {
          expect(readFileSync('src/get-started/sora-nexus-dataspaces.md', 'utf8')).toContain(line)
        }
      }
    },
  )
  it('covers every interactive control and route in every locale', () => {
    for (const { key, path } of ALL_LOCALES) {
      const dictionary = labels[key as keyof typeof labels]
      expect(Object.keys(dictionary)).toEqual(Object.keys(labels.root))
      expect(Object.values(dictionary).every((value) => value.trim() && !/61[., ]?0\d\d/u.test(value))).toBe(true)
      for (const [route, tag] of [
        ['help/overview', 'DiagnosticGuide'],
        ['get-started/index', 'StartPaths'],
        ['get-started/explore', 'TairaExplorer'],
        ['get-started/using-iroha', 'PaymentPractice'],
        ['get-started/using-iroha', 'AddressInspector'],
        ['guide/configure/client-configuration', 'ClientTemplate'],
      ]) {
        expect(readFileSync(`src/${path}/${route}.md`, 'utf8')).toContain('<' + tag + ' />')
      }
    }
  })
  it('executes each project and compares its output to the guide', () => {
    const guide = readFileSync('src/guide/applications.md', 'utf8')
    const programs = [...guide.matchAll(/node applications\.mjs (\w+)\n```\n\n```text\n([^\n]+)/gu)]
    expect(programs).toHaveLength(6)
    for (const [, name, result] of programs)
      expect(execFileSync(process.execPath, ['src/public/applications.mjs', name], { encoding: 'utf8' }).trim()).toBe(
        result,
      )
  }, 60000)
})
