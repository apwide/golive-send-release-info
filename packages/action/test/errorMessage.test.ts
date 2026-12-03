import { describe, expect, it } from 'vitest'
import { errorMessage } from '../src/errorMessage'

describe('errorMessage', () => {
  it('uses Error message', () => expect(errorMessage(new Error('boom'))).toBe('boom'))
  it('formats Golive error collection', () =>
    expect(errorMessage({ status: 404, errorMessages: ['not found'], errors: { app: 'unknown' } })).toBe(
      'Golive error: status 404 - not found - app: unknown'
    ))
  it('falls back to JSON for plain objects', () => expect(errorMessage({ foo: 'bar' })).toBe('{"foo":"bar"}'))
  it('handles strings', () => expect(errorMessage('x')).toBe('x'))
})
