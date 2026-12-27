export async function copyCode(code: string): Promise<'copied' | 'copyFailed'> {
  try {
    await navigator.clipboard.writeText(code)
    return 'copied'
  } catch {
    // Browsers may omit the API or reject writes when permission is denied.
    return 'copyFailed'
  }
}
