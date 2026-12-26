interface GeneratorTarget {
  id: string
  label: string
  output: string
}

export const generatorTargets: GeneratorTarget[] = [
  {
    id: 'typescript-fetch',
    label: 'TypeScript fetch',
    output: './iroha-torii-typescript',
  },
  {
    id: 'python',
    label: 'Python',
    output: './iroha-torii-python',
  },
  {
    id: 'rust',
    label: 'Rust',
    output: './iroha-torii-rust',
  },
  {
    id: 'kotlin',
    label: 'Kotlin',
    output: './iroha-torii-kotlin',
  },
  {
    id: 'java',
    label: 'Java',
    output: './iroha-torii-java',
  },
  {
    id: 'swift5',
    label: 'Swift',
    output: './iroha-torii-swift',
  },
]

export function generatorCommand(baseUrl: string, target: GeneratorTarget): string {
  return [
    `export TORII_URL='${baseUrl.replaceAll("'", "'\\''")}'`,
    "node --input-type=module <<'EOF' > iroha-torii.openapi.json &&",
    'const toriiUrl = process.env.TORII_URL',
    'const response = await fetch(`${toriiUrl}/openapi.json`)',
    'if (!response.ok) throw new Error(`HTTP ${response.status}`)',
    'const spec = await response.json()',
    "spec.servers = [{ url: toriiUrl, description: 'Selected Torii endpoint' }]",
    'console.log(JSON.stringify(spec, null, 2))',
    'EOF',
    '',
    'pnpm dlx @openapitools/openapi-generator-cli generate \\',
    '  -i iroha-torii.openapi.json \\',
    `  -g ${target.id} \\`,
    `  -o ${target.output}`,
  ].join('\n')
}
