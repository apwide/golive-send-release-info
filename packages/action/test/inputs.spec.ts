import { describe, expect, it, vi } from 'vitest'
import {
  fixDate,
  getAttributes,
  getBoolean,
  getIssueKeys,
  getNumber,
  getString,
  githubConfig,
  goliveConfig,
  s
} from '../src/inputs'

describe('getString', () => {
  it('returns the trimmed value', () => {
    vi.stubEnv('INPUT_FOO', '  bar  ')
    expect(getString('foo')).toBe('bar')
  })

  it('returns undefined when empty or missing', () => {
    vi.stubEnv('INPUT_FOO', '')
    expect(getString('foo')).toBeUndefined()
    expect(getString('missing')).toBeUndefined()
  })

  it('throws when mandatory and missing', () => {
    expect(() => getString('missing', true)).toThrow(/Input required and not supplied: missing/)
  })
})

describe('getNumber', () => {
  it('parses a number', () => {
    vi.stubEnv('INPUT_NUM', '42')
    expect(getNumber('num')).toBe(42)
  })

  it('returns undefined when missing', () => {
    expect(getNumber('missing')).toBeUndefined()
  })

  it('throws when not a number', () => {
    vi.stubEnv('INPUT_NUM', 'abc')
    expect(() => getNumber('num')).toThrow(/cannot parse number value abc/)
  })
})

describe('getBoolean', () => {
  it.each([
    ['true', true],
    ['TRUE', true],
    [' True ', true],
    ['false', false],
    ['no', false]
  ])('parses %j as %s', (value, expected) => {
    vi.stubEnv('INPUT_FLAG', value)
    expect(getBoolean('flag')).toBe(expected)
  })

  it('returns the default value when missing', () => {
    expect(getBoolean('missing')).toBeUndefined()
    expect(getBoolean('missing', false)).toBe(false)
    expect(getBoolean('missing', true)).toBe(true)
  })
})

describe('getAttributes', () => {
  it('parses a JSON object', () => {
    vi.stubEnv('INPUT_ATTRS', '{"OS":"Linux","Owner":"me@company.com"}')
    expect(getAttributes('attrs')).toEqual({ OS: 'Linux', Owner: 'me@company.com' })
  })

  it('returns undefined when missing', () => {
    expect(getAttributes('missing')).toBeUndefined()
  })

  it('throws on invalid JSON', () => {
    vi.stubEnv('INPUT_ATTRS', '{not json')
    expect(() => getAttributes('attrs')).toThrow(/Could not parse attributes/)
  })
})

describe('getIssueKeys', () => {
  it('splits on commas and removes whitespace', () => {
    vi.stubEnv('INPUT_KEYS', ' ABC-1, DEF-2 ,\nGHI-3 ')
    expect(getIssueKeys('keys')).toEqual(['ABC-1', 'DEF-2', 'GHI-3'])
  })

  it('returns undefined when missing', () => {
    expect(getIssueKeys('missing')).toBeUndefined()
  })
})

describe('fixDate', () => {
  it('converts the Azure style date back to ISO-8601', () => {
    expect(fixDate('01/24/2023 12:00:00')).toBe('2023-01-24T12:00:00Z')
  })

  it('keeps ISO-8601 dates and empty values untouched', () => {
    expect(fixDate('2023-01-24T12:00:00Z')).toBe('2023-01-24T12:00:00Z')
    expect(fixDate(undefined)).toBeUndefined()
  })
})

describe('s', () => {
  it('serializes values', () => {
    expect(s({ a: 1 })).toBe('{"a":1}')
  })

  it('returns n/a for empty values', () => {
    expect(s(undefined)).toBe('n/a')
    expect(s(null)).toBe('n/a')
  })

  it('does not fail on circular structures', () => {
    const o: Record<string, unknown> = {}
    o.self = o
    expect(s(o)).toBe('[object Object]')
  })
})

describe('goliveConfig / githubConfig', () => {
  it('reads golive settings from the inputs', () => {
    vi.stubEnv('INPUT_GOLIVETOKEN', 'tok')
    vi.stubEnv('INPUT_GOLIVEURL', 'https://jira.example.com/rest/apwide/tem/1.1')
    expect(goliveConfig()).toEqual({
      goliveToken: 'tok',
      goliveUrl: 'https://jira.example.com/rest/apwide/tem/1.1',
      goliveUsername: undefined,
      golivePassword: undefined
    })
  })

  it('requires the github token', () => {
    expect(() => githubConfig()).toThrow(/githubToken/)
    vi.stubEnv('INPUT_GITHUBTOKEN', 'gh')
    expect(githubConfig()).toEqual({ githubToken: 'gh' })
  })
})
