import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { generateConfigReference, parseDefaults, resolveDefault } from './config-reference'

interface Setting {
  path: string
  type: string
  default: string
  env?: string
  doc?: string
}

const USER = `
pub struct Root {
    /// Name of the chain.
    ///
    /// A second paragraph that the table does not need.
    #[config(env = "CHAIN")]
    chain: WithOrigin<String>,
    #[config(nested)]
    queue: Queue,
    /// Extra peers, with a \`,\` in the comment.
    #[config(default)]
    peers: Vec<ExtraPeer>,
}
struct Queue {
    /// Transactions that can wait.
    #[config(default = "defaults::queue::CAPACITY")]
    capacity: NonZeroUsize,
    #[config(default = "defaults::queue::TTL.into()")]
    ttl_ms: DurationMs,
    #[config(default = "PathBuf::from(defaults::queue::DIR)")]
    dir: PathBuf,
    #[config(default = "Self::hosts()")]
    hosts: Vec<String>,
    #[config(default)]
    mode: Mode,
    /// Sink for rejected transactions.
    sink: Option<Sink>,
    #[config(default = "std::env::temp_dir()")]
    scratch: PathBuf,
}
impl Queue {
    fn hosts() -> Vec<String> {
        vec!["127.0.0.1/32".to_owned(), "::1/128".to_owned()]
    }
}
struct Sink {
    url: Url,
    #[norito(default = "default_retries")]
    retries: u32,
}
fn default_retries() -> u32 {
    3
}
struct ExtraPeer {
    address: SocketAddr,
}
`

const DEFAULTS = `
pub mod queue {
    use super::*;
    const KIB: usize = 1024; // bytes
    /// Capacity.
    pub const CAPACITY: NonZeroUsize = nonzero!(4 * KIB);
    pub const TTL: Duration = Duration::from_secs(60);
    pub const DIR: &str = "./storage";
}
iroha_config_base::config_enum! {
    pub enum Mode {
        Strict => "strict",
        #[default]
        ReadWrite => "read_write",
    }
}
`

function settings(user = USER, defaults = DEFAULTS): Map<string, Setting> {
  const { settings: rows } = JSON.parse(generateConfigReference([user], [defaults])) as { settings: Setting[] }
  return new Map(rows.map((row) => [row.path, row]))
}

describe('configuration reference generator', () => {
  test('lists nested tables and list entries under their full path', () => {
    expect([...settings().keys()]).toEqual([
      'chain',
      'queue.capacity',
      'queue.ttl_ms',
      'queue.dir',
      'queue.hosts',
      'queue.mode',
      'queue.sink',
      'queue.sink.url',
      'queue.sink.retries',
      'queue.scratch',
      'peers',
      'peers[].address',
    ])
  })

  test('describes a required setting with its environment variable', () => {
    expect(settings().get('chain')).toEqual({
      path: 'chain',
      type: 'string',
      default: 'required',
      env: 'CHAIN',
      doc: 'Name of the chain. All nodes of a network use the same value.',
    })
  })

  test('evaluates constants, durations, getters and enum spellings', () => {
    const rows = settings()
    expect(rows.get('queue.capacity')).toMatchObject({ type: 'integer, not 0', default: '`4096`' })
    expect(rows.get('queue.ttl_ms')).toMatchObject({ type: 'milliseconds', default: '`60000`' })
    expect(rows.get('queue.dir')?.default).toBe('`"./storage"`')
    expect(rows.get('queue.hosts')?.default).toBe('`["127.0.0.1/32", "::1/128"]`')
    expect(rows.get('queue.mode')).toMatchObject({ type: '`"strict"` or `"read_write"`', default: '`"read_write"`' })
    expect(rows.get('queue.sink')?.default).toBe('none')
    expect(rows.get('queue.sink.retries')?.default).toBe('`3`')
  })

  test('does not publish a Rust expression as a value', () => {
    expect(settings().get('queue.scratch')?.default).toBe('derived')
  })

  test('reads defaults from a hand-written reader', () => {
    const rows = settings(`
pub struct Root {
    /// Mask.
    pub bits: WithOrigin<u32>,
}
impl ReadConfigTrait for Root {
    fn read(reader: &mut ConfigReader) -> FinalWrap<Self> {
        let bits = reader
            .read_parameter::<u32>(["bits"])
            .value_or_else(|| 7)
            .finish_with_origin();
    }
}
`)
    expect(rows.get('bits')?.default).toBe('`7`')
  })

  test('fails when a nested struct is missing from the sources', () => {
    expect(() => settings('pub struct Root {\n    #[config(nested)]\n    queue: Queue,\n}\n')).toThrow('struct Queue')
  })

  test('keeps Rust integer semantics', () => {
    const constants = parseDefaults('pub const BIG: u64 = 7;\n')
    expect(resolveDefault('(((BIG - 1) >> 1) + 1) << 33', constants)).toBe(String(4 * 2 ** 33))
    expect(resolveDefault('0x02F1', constants)).toBe('753')
    expect(resolveDefault('BIG / 2', constants)).toBe('3')
  })
})

describe('published configuration reference', () => {
  test('has one documented entry for each setting', async () => {
    const file = path.join(process.cwd(), 'src/public/config-parameters.json')
    const { settings: rows } = JSON.parse(await readFile(file, 'utf8')) as { settings: Setting[] }
    expect(new Set(rows.map((row) => row.path)).size).toBe(rows.length)
    expect(rows.filter((row) => !row.doc || !row.type || !row.default)).toEqual([])
    expect(rows.find((row) => row.path === 'torii.address')).toMatchObject({ default: 'required', env: 'API_ADDRESS' })
  })
})
