/**
 * Formats any thrown value into a readable message.
 * The Golive client throws the raw API error body (a plain object), for which String(e) gives "[object Object]".
 */
export function errorMessage(e: unknown): string {
  if (e instanceof Error) {
    return e.message
  }
  if (typeof e === 'string') {
    return e
  }
  if (e && typeof e === 'object') {
    const { status, errorMessages, errors, message } = e as {
      status?: unknown
      errorMessages?: unknown
      errors?: unknown
      message?: unknown
    }
    const parts: string[] = []
    if (status !== undefined) parts.push(`status ${status}`)
    if (typeof message === 'string') parts.push(message)
    if (Array.isArray(errorMessages)) parts.push(...errorMessages.map(String))
    if (errors && typeof errors === 'object') {
      parts.push(...Object.entries(errors).map(([k, v]) => `${k}: ${v}`))
    }
    if (parts.length > 0) return `Golive error: ${parts.join(' - ')}`
    try {
      return JSON.stringify(e)
    } catch {
      /* fall through */
    }
  }
  return String(e)
}
