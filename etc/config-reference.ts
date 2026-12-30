/**
 * Derives the complete list of node settings from the configuration structs in
 * the pinned Iroha source. The input is the text of `parameters/user.rs`, its
 * submodules and `parameters/defaults.rs`, so no Rust toolchain is needed.
 */

export interface ConfigField {
  name: string
  type: string
  doc: string
  nested: boolean
  env?: string
  /** `undefined` means that the source declares no default. */
  defaultExpression?: string
}

export interface ConfigRow {
  path: string
  type: string
  defaultValue: string
  env?: string
  doc: string
}

const WRAPPERS = /^(?:WithOrigin|Box|Arc|Redacted|SecretString)<(.+)>$/u
const TYPE_LABELS: Record<string, string> = {
  bool: 'boolean',
  String: 'string',
  PathBuf: 'path',
  Duration: 'milliseconds',
  DurationMs: 'milliseconds',
  TelemetryMinRetryPeriod: 'milliseconds',
  TelemetryMaxRetryDelayExponent: 'integer',
  Bytes: 'bytes',
  HexBytes: 'hex string',
  Numeric: 'decimal string',
  Quantity: 'decimal string',
  XorQuantity: 'decimal string',
  PublicKey: 'public key',
  PrivateKey: 'private key',
  AccountId: 'account ID',
  AssetDefinitionId: 'asset definition ID',
  NetworkId: 'network ID',
  ChainId: 'string',
  ChainIdInConfig: 'string',
  MlKemSuiteParam: 'string',
  RamLfeSecret: 'string',
  HiddenRamFheProgram: 'table',
  KagemushaEnrollmentWorker: 'table',
  ComputeSandboxRules: 'table',
  ComputeResourceBudget: 'table',
  ComputePriceWeights: 'table',
  ComputePriceDeltaBounds: 'table',
  ComputePriceAmplifiers: 'table',
  ComputeFeeSplit: 'table',
  ComputeSponsorPolicy: 'table',
  PerProviderSubmittersConfig: 'table of list of string',
  Name: 'name',
  SocketAddr: 'socket address',
  ConfigSocketAddr: 'socket address',
  Url: 'URL',
  Json: 'JSON value',
  JsonValue: 'JSON value',
  Level: 'log level',
  Directives: 'log filter',
  Algorithm: 'key algorithm',
  AlgorithmListConfig: 'list of string',
  CurveIdListConfig: 'list of integer',
  TrustedPeers: 'list of peer',
  TrustedPeerPops: 'list of tables',
  ToriiApiTokens: 'list of string',
  f32: 'number',
  f64: 'number',
}
/** Names under which the configuration imports an enum that another module declares. */
const ENUM_ALIASES: Record<string, string> = {
  KuraInitMode: 'InitMode',
  KuraFsyncMode: 'FsyncMode',
  SnapshotMode: 'Mode',
  LoggerFormat: 'Format',
}

export interface ConfigEnum {
  /** Rust variant name to its spelling in the TOML file, in declaration order. */
  spellings: Map<string, string>
  defaultVariant?: string
}

/** Index just after the delimiter that closes the one at `open`, ignoring string contents. */
function closingIndex(source: string, open: number): number {
  const pairs: Record<string, string> = { '[': ']', '(': ')', '{': '}', '<': '>' }
  const opener = source[open]
  const closer = pairs[opener]
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    const character = source[index]
    if (character === '"') {
      index += 1
      while (index < source.length && source[index] !== '"') index += source[index] === '\\' ? 2 : 1
    } else if (character === opener) depth += 1
    else if (character === closer && (depth -= 1) === 0) return index + 1
  }
  throw new Error(`Unbalanced ${opener} in configuration source`)
}

/** Split on commas that are not inside brackets or strings. */
function splitTopLevel(source: string): string[] {
  const parts: string[] = []
  let start = 0
  for (let index = 0; index < source.length; index += 1) {
    if (source[index] === '"' || '([{'.includes(source[index])) {
      if (source[index] === '"') {
        index += 1
        while (index < source.length && source[index] !== '"') index += source[index] === '\\' ? 2 : 1
      } else index = closingIndex(source, index) - 1
    } else if (source[index] === ',') {
      parts.push(source.slice(start, index))
      start = index + 1
    }
  }
  parts.push(source.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

function parseFields(body: string): ConfigField[] {
  const fields: ConfigField[] = []
  let doc: string[] = []
  let config = ''
  let index = 0
  while (index < body.length) {
    const rest = body.slice(index)
    const blank = /^\s+/u.exec(rest)
    if (blank) {
      index += blank[0].length
      continue
    }
    const comment = /^\/\/(\/?)([^\n]*)/u.exec(rest)
    if (comment) {
      if (comment[1]) doc.push(comment[2].trim())
      index += comment[0].length
      continue
    }
    if (rest.startsWith('#[')) {
      const end = closingIndex(body, index + 1)
      // Tables inside an optional table take their defaults from `norito` attributes.
      const attribute = /^(config|norito)\(([\s\S]*)\)$/u.exec(body.slice(index + 2, end - 1).trim())
      if (attribute)
        config += `,${attribute[1] === 'norito' ? attribute[2].replace(/^(default = "\w[\w:]*)"$/u, '$1()"') : attribute[2]}`
      index = end
      continue
    }
    const declaration = /^(?:pub(?:\([^)]*\))?\s+)?([a-z_][a-z0-9_]*)\s*:\s*/u.exec(rest)
    if (!declaration) throw new Error(`Unexpected configuration field near: ${rest.slice(0, 80)}`)
    index += declaration[0].length
    const typeStart = index
    while (index < body.length && body[index] !== ',') {
      index = '<([{'.includes(body[index]) ? closingIndex(body, index) : index + 1
    }
    const field: ConfigField = {
      name: declaration[1],
      type: body.slice(typeStart, index).replace(/\s+/gu, ' ').trim(),
      doc: doc.join('\n'),
      nested: false,
    }
    for (const option of splitTopLevel(config)) {
      if (option === 'nested') field.nested = true
      else if (option === 'default') field.defaultExpression = ''
      else if (option.startsWith('default')) {
        field.defaultExpression = option
          .replace(/^default\s*=\s*"/u, '')
          .replace(/"$/u, '')
          .replace(/\\"/gu, '"')
      } else if (option.startsWith('env')) field.env = /"([^"]+)"/u.exec(option)?.[1]
    }
    fields.push(field)
    doc = []
    config = ''
    index += 1
  }
  return fields
}

/** Structs with named fields that are declared at the top level of a source file. */
export function parseConfigStructs(sources: string[]): Map<string, ConfigField[]> {
  const structs = new Map<string, ConfigField[]>()
  for (const source of sources) {
    for (const match of source.matchAll(/^(?:pub(?:\([^)]*\))? )?struct (\w+) \{\n/gmu)) {
      const open = match.index + match[0].length - 2
      const end = source.indexOf('\n}', open)
      if (end < 0) throw new Error(`Unterminated struct ${match[1]}`)
      structs.set(match[1], parseFields(source.slice(open + 1, end + 1)))
    }
    // A few structs have a hand-written reader, which states the defaults in code.
    for (const reader of source.matchAll(/^impl ReadConfigTrait for (\w+) \{\n[\s\S]*?\n\}/gmu)) {
      const defaults =
        /\.read_parameter::<[^(]+>\(\["(\w+)"\]\)\s*\.value_or_else\((\|\| )?([\s\S]+?)\)\s*\.finish_with_origin/gu
      for (const [, name, closure, expression] of reader[0].matchAll(defaults)) {
        const field = structs.get(reader[1])?.find((candidate) => candidate.name === name)
        if (field) field.defaultExpression = closure ? expression : `${expression}()`
      }
    }
  }
  return structs
}

/** Enums whose spelling is declared by `config_enum!` or by a `"text" => Ok(Self::Variant)` parser. */
export function parseConfigEnums(sources: string[]): Map<string, ConfigEnum> {
  const enums = new Map<string, ConfigEnum>()
  for (const source of sources) {
    for (const match of source.matchAll(/^( *)(?:pub(?:\([^)]*\))? )?enum (\w+) \{\n/gmu)) {
      const [declaration, indent, name] = match
      const start = match.index + declaration.length
      const end = source.indexOf(`\n${indent}}`, start - 1)
      if (end < 0 || enums.has(name)) continue
      const body = source.slice(start, end)
      const spellings = new Map<string, string>()
      for (const variant of body.matchAll(/^\s*(\w+) => "([^"]*)",?$/gmu)) spellings.set(variant[1], variant[2])
      if (spellings.size === 0) {
        const parser = new RegExp(
          `impl (?:std::str::)?(?:FromStr|json::JsonDeserialize) for ${name} \\{[\\s\\S]*?\\n\\}`,
          'gu',
        )
        for (const [implementation] of source.matchAll(parser)) {
          for (const arm of implementation.matchAll(/^\s*"([^"]+)"[^=\n]*=> (?:Ok\()?(?:Self|\w+)::(\w+)/gmu)) {
            if (!spellings.has(arm[2])) spellings.set(arm[2], arm[1])
          }
        }
      }
      if (spellings.size === 0) continue
      enums.set(name, { spellings, defaultVariant: /#\[default\]\s*(\w+)/u.exec(body)?.[1] })
    }
  }
  return enums
}

/** Constants and argument-free functions, keyed by path such as `queue::CAPACITY`. */
export function parseDefaults(source: string): Map<string, string> {
  const constants = new Map<string, string>()
  const modules: Array<{ indent: number; name: string }> = []
  const lines = source.split('\n')
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const indent = line.length - line.trimStart().length
    if (line.trim() === '}' && modules.at(-1)?.indent === indent) modules.pop()
    const module = /^\s*(?:pub(?:\([^)]*\))? )?mod (\w+) \{$/u.exec(line) ?? /^impl (?:\w+ for )?(\w+) \{$/u.exec(line)
    if (module) modules.push({ indent, name: module[1] })
    // `mod defaults` is a naming convention for the constants of one file, not part of the key.
    const path = modules.map(({ name }) => name).filter((name) => name !== 'defaults')
    const withoutComment = (text: string) => text.replace(/\s*\/\/.*$/u, '').trim()
    const constant = /^\s*(?:pub(?:\([^)]*\))? )?const (\w+): [^=]+=(.*)$/u.exec(line)
    if (constant) {
      let value = withoutComment(constant[2])
      while (!value.endsWith(';') && index + 1 < lines.length) value += ` ${withoutComment(lines[(index += 1)])}`
      constants.set([...path, constant[1]].join('::'), value.replace(/;$/u, '').trim())
    }
    const getter = /^\s*(?:pub(?:\([^)]*\))? )?(?:const )?fn (\w+)\(\) -> [^{]+\{$/u.exec(line)
    if (getter) {
      const end = lines.indexOf(`${' '.repeat(indent)}}`, index)
      const body = lines
        .slice(index + 1, end)
        .map(withoutComment)
        .join(' ')
        .trim()
      // Statements need the node to run. A single expression can be read as a value.
      if (end > index && body && !/;|\blet\b/u.test(body)) constants.set([...path, `${getter[1]}()`].join('::'), body)
    }
  }
  return constants
}

function evaluateInteger(expression: string): number | undefined {
  const source = expression
    .replace(/\b0x[\da-f_]+\b/giu, (hex) => String(Number(hex.replace(/_/gu, ''))))
    .replace(/\b(\d(?:_?\d)*)_?[ui](?:8|16|32|64|128|size)\b/gu, '$1')
    .replace(/\bas [ui](?:8|16|32|64|128|size)\b/gu, '')
    .replace(/(?<=\d)_(?=\d)/gu, '')
    .replace(/\b(\d+)\.pow\((\d+)\)/gu, '($1**$2)')
  if (!/^(?:[\d\s()*+\-/]|<<|>>)+$/u.test(source) || !/\d/u.test(source)) return undefined
  // The pattern above admits only integers, parentheses and arithmetic operators.
  // BigInt gives Rust integer division and shifts beyond 32 bits.
  const value = Number(new Function(`return (${source.replace(/\d+/gu, '$&n')})`)())
  return Number.isSafeInteger(value) ? value : undefined
}

const DURATION_UNITS: Record<string, number> = {
  millis: 1,
  secs: 1_000,
  mins: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
}

const PATH = /^(?:::)?(?:(?:crate|super|self|Self|actual)::)*(?:parameters::)?(?:defaults::)?((?:\w+::)*\w+(?:\(\))?)$/u
const VALUE_WRAPPER =
  /^(?:\w+::)*(?:nonzero!|Some|ms|name|PathBuf::from|String::from|DurationMs|Bytes|Name::from|Quantity::(?:from|from_str)|NonZero\w+::new)\((.+)\)$/u
const VALUE_SUFFIX =
  /\s*\.(?:(?:into|to_owned|to_string|to_vec|clone|to_path_buf|get|parse|unwrap)\(\)|expect\("[^"]*"\))$/u

/** Evaluate a default expression as far as the pinned constants allow. Unknown parts are returned as they are. */
export function resolveDefault(expression: string, constants: Map<string, string>, scope = '', depth = 0): string {
  let value = expression.trim().replace(/\s+/gu, ' ')
  while (VALUE_SUFFIX.test(value)) value = value.replace(VALUE_SUFFIX, '')
  if (depth > 12) return value
  const resolve = (next: string, nextScope = scope) => resolveDefault(next, constants, nextScope, depth + 1)

  const path = PATH.exec(value)
  if (path) {
    // A constant can name a sibling in its own module or in an enclosing one.
    for (let module = scope; ; module = module.split('::').slice(0, -1).join('::')) {
      const key = module ? `${module}::${path[1]}` : path[1]
      const known = constants.get(key)
      if (known !== undefined && known !== value) return resolve(known, key.split('::').slice(0, -1).join('::'))
      if (!module) break
    }
    // Constants of another crate or file are supplied without the path of that file.
    const external = /^(?:::)?[a-z]\w*::(?:\w+::)*(\w+(?:\(\))?)$/u.exec(value)
    const known = external && constants.get(external[1])
    if (known) return resolve(known, '')
  }

  const open = value.search(/[([]/u)
  const wrapped = open > 0 && closingIndex(value, open) === value.length
  const wrapper = VALUE_WRAPPER.exec(value)
  if (wrapper && wrapped) return resolve(wrapper[1].replace(/,$/u, ''))
  const list = /^vec!\[([\s\S]*)\]$/u.exec(value)
  if (list && wrapped)
    return `[${splitTopLevel(list[1])
      .map((item) => resolve(item))
      .join(', ')}]`
  const duration = /^(?:std::time::|core::time::)?Duration::from_(\w+)\((.+?),?\s*\)$/u.exec(value)
  if (duration && wrapped && DURATION_UNITS[duration[1]] !== undefined) {
    const amount = evaluateInteger(resolve(duration[2]))
    if (amount !== undefined) return String(amount * DURATION_UNITS[duration[1]])
  }
  const seconds = /^(.+)\.as_secs\(\)$/u.exec(value)
  if (seconds) {
    const milliseconds = evaluateInteger(resolve(seconds[1]))
    if (milliseconds !== undefined) return String(milliseconds / 1_000)
  }
  if (/^(?:Duration::ZERO|(?:Quantity|Numeric)::zero\(\))$/u.test(value)) return '0'
  if (/^(?:String|PathBuf)::new\(\)$/u.test(value)) return '""'
  if (/^Vec::(?:<[^>]+>::)?new\(\)$/u.test(value) || value === 'BTreeSet::new()') return '[]'
  if (value === 'BTreeMap::new()') return '{}'

  if (/^[\w\s:()*+\-/<>.]+$/u.test(value) && /[*+\-/<>]|\bas\b/u.test(value)) {
    const substituted = value.replace(/\b(?:\w+::)*[A-Z][A-Z\d_]+\b(?:\.get\(\))?/gu, (name) => `(${resolve(name)})`)
    const arithmetic = evaluateInteger(substituted)
    if (arithmetic !== undefined) return String(arithmetic)
  }
  const integer = evaluateInteger(value)
  return integer === undefined ? value : String(integer)
}

/** Remove `Option` and wrapper types that the TOML file does not show. */
function innerType(type: string): { type: string; optional: boolean } {
  let current = type
  let optional = false
  for (;;) {
    const option = /^Option<(.+)>$/u.exec(current)
    const wrapper = WRAPPERS.exec(current)
    if (option) {
      optional = true
      current = option[1]
    } else if (wrapper) current = wrapper[1]
    else return { type: current, optional }
  }
}

function typeLabel(type: string, enums: Map<string, ConfigEnum>): string {
  const { type: inner } = innerType(type.replace(/\s/gu, ' '))
  const list = /^(?:Vec|BTreeSet|UniqueVec)<(.+)>$/u.exec(inner)
  if (list) return `list of ${typeLabel(list[1], enums)}`
  const map = /^(?:BTreeMap|IndexMap)<.+?, (.+)>$/u.exec(inner)
  if (map) return `table of ${typeLabel(map[1], enums)}`
  if (/^(?:\w+::)*NonZero(?:[UI]\d+|[UI]size)$/u.test(inner)) return 'integer, not 0'
  if (/^[ui](?:\d+|size)$/u.test(inner)) return 'integer'
  const name = inner.replace(/^(?:\w+::)+/u, '')
  const choices = enums.get(ENUM_ALIASES[name] ?? name)
  if (choices) return [...choices.spellings.values()].map((spelling) => `\`"${spelling}"\``).join(' or ')
  return TYPE_LABELS[name] ?? `\`${name}\``
}

function summary(doc: string): string {
  const paragraph = doc
    .split(/\n\s*\n/u)[0]
    .replace(/\s+/gu, ' ')
    .trim()
  const sentence = /^.*?[^.\s]{2,}[.;:](?=\s+[A-Z[`(])/u.exec(paragraph)?.[0] ?? paragraph
  return sentence
    .replace(/[;:]$/u, '.')
    .replace(/\[(`[^`]+`)\](?:\([^)]*\))?/gu, '$1')
    .replace(/`((?:\w+::)+)(\w+)`/gu, '`$2`')
}

const DERIVED = 'derived'

/** Settings that the pinned source declares without a comment, or whose default is set by a hand-written parser. */
const SUPPLEMENT: Record<string, Partial<ConfigRow>> = {
  chain: { doc: 'Name of the chain. All nodes of a network use the same value.' },
  public_key: { doc: 'Public key that identifies this node to its peers.' },
  private_key: { doc: 'Private key of `public_key`. Prefer `private_key_file`.' },
  trusted_peers: { doc: 'Peers that this node connects to at startup.' },
  chain_discriminant: { doc: 'Network prefix of I105 account addresses.' },
  telemetry: { doc: 'Export of telemetry to an external collector. Omit the table to turn it off.' },
  'telemetry.url': { doc: 'Address of the telemetry collector.' },
  'telemetry.min_retry_period_ms': {
    doc: 'Shortest delay before a failed connection is retried.',
    defaultValue: '`1000`',
  },
  'telemetry.max_retry_delay_exponent': {
    doc: 'Limits the exponential growth of the retry delay.',
    defaultValue: '`4`',
  },
  'kura.debug.output_new_blocks': { doc: 'Also write every new block as JSON. For debugging only.' },
  'logger.level': { defaultValue: '`"INFO"`' },
  'network.soranet_handshake.descriptor_commit': { doc: 'Descriptor commitment that the node advertises, 32 bytes.' },
  'network.soranet_handshake.client_capabilities': { doc: 'Encoded client capability records.' },
  'network.soranet_handshake.relay_capabilities': { doc: 'Encoded relay capability records.' },
  'network.soranet_handshake.trust_gossip': { doc: 'Offer trust gossip in the handshake.' },
  'network.soranet_handshake.kem_id': { doc: 'Identifier of the negotiated ML-KEM suite.' },
  'network.soranet_handshake.sig_id': { doc: 'Identifier of the negotiated signature suite.' },
  'network.soranet_handshake.resume_hash': { doc: 'Resume hash that the node advertises to peers.' },
  'network.soranet_handshake.pow.difficulty': {
    doc: 'Leading zero bits that a ticket digest must have.',
    defaultValue: '`6`',
  },
  'network.soranet_handshake.pow.max_future_skew_secs': {
    doc: 'How far ahead of the local clock a ticket may expire.',
  },
  'network.soranet_handshake.pow.min_ticket_ttl_secs': { doc: 'Shortest remaining lifetime of an accepted ticket.' },
  'network.soranet_handshake.pow.ticket_ttl_secs': { doc: 'Lifetime of tickets that this node creates.' },
  'network.soranet_handshake.pow.outbound_mint_capacity': { doc: 'Tickets that the node creates at the same time.' },
  'network.soranet_handshake.pow.inbound_verify_capacity': { doc: 'Tickets that the node verifies at the same time.' },
  'network.soranet_handshake.pow.revocation_store_capacity': {
    doc: 'Revoked tickets kept on disk.',
    defaultValue: '`65536`',
  },
  'network.soranet_handshake.pow.revocation_store_ttl_secs': { doc: 'Longest lifetime of a revoked ticket entry.' },
  'network.soranet_handshake.pow.revocation_store_path': { doc: 'File that keeps the revoked tickets.' },
  'network.soranet_handshake.pow.puzzle.memory_kib': { doc: 'Argon2id memory cost in KiB.' },
  'network.soranet_handshake.pow.puzzle.time_cost': { doc: 'Argon2id number of passes.' },
  'network.soranet_handshake.pow.puzzle.lanes': { doc: 'Argon2id degree of parallelism.' },
  'torii.account_onboarding.private_key': {
    type: 'not accepted',
    doc: 'The node rejects an inline key. Use `private_key_file`.',
  },
  'torii.account_onboarding.credentials[].token': { type: 'not accepted', doc: 'The node rejects an inline token.' },
}

export interface ConfigSchema {
  structs: Map<string, ConfigField[]>
  constants: Map<string, string>
  enums: Map<string, ConfigEnum>
}

function defaultLabel(field: ConfigField, { constants, enums }: ConfigSchema, struct: string): string {
  const { type, optional } = innerType(field.type)
  if (field.defaultExpression === undefined) return optional ? 'none' : 'required'
  const name = type.replace(/^(?:\w+::)+/u, '')
  const choices = enums.get(ENUM_ALIASES[name] ?? name)
  if (field.defaultExpression) {
    const value = resolveDefault(field.defaultExpression, constants, struct)
    if (value === 'None') return 'none'
    const variant = choices?.spellings.get(value.replace(/^(?:\w+::)+/u, ''))
    if (variant) return `\`"${variant}"\``
    // Show values only. An expression that needs the node to run is not a value.
    if (/^-?[\d.]+$/u.test(value) && TYPE_LABELS[name] === 'decimal string') return `\`"${value}"\``
    if (/^(?:-?[\d.]+|true|false|\[\]|\{\}|"[^"]*"|\["[^"]*"(?:, "[^"]*")*\])$/u.test(value)) return `\`${value}\``
    return DERIVED
  }
  if (optional) return 'none'
  const variant = choices?.defaultVariant && choices.spellings.get(choices.defaultVariant)
  if (variant) return `\`"${variant}"\``
  if (/^(?:Vec|BTreeSet|UniqueVec|TrustedPeer)/u.test(type)) return '`[]`'
  if (/^(?:BTreeMap|IndexMap)</u.test(type)) return '`{}`'
  if (type === 'bool') return '`false`'
  if (/^[ui](?:\d+|size)$/u.test(type)) return '`0`'
  return DERIVED
}

export function collectRows(schema: ConfigSchema, root = 'Root'): ConfigRow[] {
  const { structs, enums } = schema
  const rows: ConfigRow[] = []
  const visit = (struct: string, prefix: string, ancestors: string[]) => {
    const fields = structs.get(struct)
    if (!fields) throw new Error(`Configuration struct ${struct} is not declared in the pinned source`)
    for (const field of fields) {
      const path = prefix ? `${prefix}.${field.name}` : field.name
      const { type } = innerType(field.type)
      const list = /^Vec<(.+)>$/u.exec(type)
      const table = (list ? innerType(list[1]).type : type).replace(/^(?:\w+::)+/u, '')
      if (field.nested || (structs.has(table) && !ancestors.includes(table))) {
        if (list || !field.nested) {
          rows.push({
            path,
            type: list ? 'list of tables' : 'table',
            // A nested table takes each default from its own settings, which follow it.
            defaultValue:
              list || defaultLabel(field, schema, struct) !== DERIVED
                ? defaultLabel(field, schema, struct)
                : 'as below',
            env: field.env,
            doc: summary(field.doc),
          })
        }
        visit(table, list ? `${path}[]` : path, [...ancestors, table])
        continue
      }
      rows.push({
        path,
        type: typeLabel(field.type, enums),
        defaultValue: defaultLabel(field, schema, struct),
        env: field.env,
        doc: summary(field.doc),
      })
    }
  }
  visit(root, '', [root])
  return rows.map((row) => ({ ...row, ...SUPPLEMENT[row.path] }))
}

/** Render the settings as the JSON file that the settings table on the reference page loads. */
export function renderConfigReference(rows: ConfigRow[]): string {
  const settings = rows.map(({ path, type, defaultValue, env, doc }) => ({
    path,
    type,
    default: defaultValue,
    ...(env && { env }),
    ...(doc && { doc: /[.!?]$/u.test(doc) ? doc : `${doc}.` }),
  }))
  // One setting per line keeps the diff of a refresh readable.
  return `{"settings":[\n${settings.map((setting) => JSON.stringify(setting)).join(',\n')}\n]}\n`
}

/**
 * `userSources` declare the settings. `valueSources` declare the constants and
 * enums that they use; the last source to declare a constant wins.
 */
export function generateConfigReference(userSources: string[], valueSources: string[]): string {
  // `use defaults::amx_relay as defaults` shortens the paths in one file. Restore them.
  const settingSources = userSources.map((source) => {
    const alias = /defaults::(\w+) as defaults\b/u.exec(source)?.[1]
    return alias ? source.replace(/\bdefaults::(?=[A-Z])/gu, `defaults::${alias}::`) : source
  })
  const sources = [...settingSources, ...valueSources]
  return renderConfigReference(
    collectRows({
      structs: parseConfigStructs(settingSources),
      constants: new Map(sources.flatMap((source) => [...parseDefaults(source)])),
      enums: parseConfigEnums(sources),
    }),
  )
}

/** Generate the reference from pinned files by path. `parameters/user*` declares the settings. */
export function extractConfigReference(sources: ReadonlyMap<string, string>): string {
  const declaresSettings = (source: string) => /\/parameters\/user(?:\.rs$|\/)/u.test(source)
  const select = (user: boolean) =>
    [...sources].filter(([source]) => declaresSettings(source) === user).map(([, text]) => text)
  return generateConfigReference(select(true), select(false))
}
