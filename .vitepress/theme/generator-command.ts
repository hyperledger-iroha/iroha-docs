export function buildGeneratorCommand(baseUrl: string, target: { id: string; output: string }): string {
  // The selected URL may come from a shared link. Keep it literal in a POSIX shell.
  const quotedUrl = `'${baseUrl.replaceAll("'", "'\\''")}'`
  return [
    `export TORII_URL=${quotedUrl}`,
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
