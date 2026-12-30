// The public explorer returns either a display hash or a bare hexadecimal hash.
// Keep the display form intact on receipts. Only the hex component goes in paths.
export function hexOf(hash: string): string | undefined {
  const match = /^(?:hash:([a-f0-9]{64})#[a-f0-9]{4}|([a-f0-9]{64}))$/iu.exec(hash.trim())
  return (match?.[1] ?? match?.[2])?.toLowerCase()
}

type Row = Record<string, unknown>
function record(input: unknown): Row {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object')
  return input as Row
}

function counter(input: unknown): number {
  if (typeof input === 'string' && /^\d+$/u.test(input)) input = Number(input)
  if (typeof input !== 'number' || !Number.isSafeInteger(input) || input < 0) throw new Error('Invalid count')
  return input
}

function items(input: unknown): Row[] {
  const list = record(input).items
  if (!Array.isArray(list)) throw new Error('Missing items')
  return list.slice(0, 5).map(record)
}

export function receipt(input: unknown, expectedHash?: string) {
  const { hash, block, status, authority } = record(input)
  if (typeof hash !== 'string' || !hexOf(hash) || (expectedHash && hexOf(hash) !== expectedHash)) {
    throw new Error('Unexpected transaction hash')
  }
  if (typeof status !== 'string' || !status) throw new Error('Missing status')
  return {
    hash,
    block: block == null ? null : counter(block),
    status,
    authority: typeof authority === 'string' ? authority : null,
  }
}

export function snapshot(status: unknown, blocks: unknown, transactions: unknown) {
  const info = record(status)
  return {
    height: counter(info.blocks),
    peers: counter(info.peers),
    queued: counter(info.queue_size),
    blocks: items(blocks).map(({ height, hash, transactions_total, transactions_rejected }) => {
      if (typeof hash !== 'string') throw new Error('Missing block hash')
      return {
        height: counter(height),
        hash,
        total: counter(transactions_total),
        rejected: counter(transactions_rejected),
      }
    }),
    transactions: items(transactions).map((row) => receipt(row)),
  }
}

export const exampleAddress = 'testQﾌSﾚtｺ4ﾈﾎｹｦﾗｸﾋﾓQLWNa8ﾜﾜcUcXﾙﾈyzEｱｺﾘdﾁNﾈYcﾑﾄAﾆLｾｽfﾒｹ3joヰ2sNy5C52HK'

// Illustrate the three named address formats. This is deliberately a diagram,
// not a verifier. Use the SDK to check an address before using it.
export function addressParts(address: string) {
  const match =
    /^(test|sora|dev)([1-9A-HJ-NP-Za-km-zｲﾛﾊﾆﾎﾍﾄﾁﾘﾇﾙｦﾜｶﾖﾀﾚｿﾂﾈﾅﾗﾑｳヰﾉｵｸﾔﾏｹﾌｺｴﾃｱｻｷﾕﾒﾐｼヱﾋﾓｾｽ]{59,60})([1-9A-HJ-NP-Y]{6})$/u.exec(
      address,
    )
  if (!match) return
  const [, prefix, payload, checksum] = match
  return { prefix, payload, checksum, discriminant: prefix === 'test' ? 369 : prefix === 'dev' ? 0 : 753 }
}

export const exampleSnapshot = snapshot(
  { blocks: 42, peers: 3, queue_size: 0 },
  {
    items: [
      { height: 42, hash: 'a1'.repeat(32), transactions_total: 2, transactions_rejected: 1 },
      { height: 41, hash: 'b2'.repeat(32), transactions_total: 1, transactions_rejected: 0 },
    ],
  },
  {
    items: [
      { hash: '0123456789abcdef'.repeat(4), block: 42, status: 'Committed', authority: exampleAddress },
      { hash: '31415926'.repeat(8), block: 42, status: 'Rejected', authority: exampleAddress },
      { hash: '2468ace0'.repeat(8), block: 41, status: 'Committed', authority: exampleAddress },
    ],
  },
)

export type Network = 'local' | 'taira' | 'minamoto'

export function clientTemplate(network: Network) {
  const local = network === 'local'
  const chain = {
    local: '<CHAIN_UUID>',
    taira: 'fc56984b-2be7-431d-840e-21514d1883f0',
    minamoto: '00000000-0000-0000-0000-000000000753',
  }[network]
  const url = local ? 'http://127.0.0.1:8080/' : `https://${network}.sora.org/`
  const profile = local ? 'chain_discriminant = 753' : `profile = "${network}"`
  const networkId = local ? 'network_id_file = "genesis.expected_hash"' : 'network_id = "<NETWORK_ID>"'
  return `chain = "${chain}"
${networkId}
torii_url = "${url}"

[account]
${profile}
public_key = "<PUBLIC_KEY>"
private_key_file = "./${network}-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
`
}
