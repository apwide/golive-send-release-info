import { describe, expect, it } from 'vitest'
import { extractIssueKeys, unique } from '../src/issueKeys'

describe('extractIssueKeys', () => {
  it('extracts a single key', () => {
    expect(extractIssueKeys('ABC-123')).toEqual(['ABC-123'])
  })

  it('extracts several keys from a sentence', () => {
    expect(extractIssueKeys('fix: ABC-1 and DEF-22, also GHI_X-3.')).toEqual(['ABC-1', 'DEF-22', 'GHI_X-3'])
  })

  it('extracts keys surrounded by punctuation', () => {
    expect(extractIssueKeys('[ABC-1] (merge) feature/ABC-2: "DEF-3"')).toEqual(['ABC-1', 'ABC-2', 'DEF-3'])
  })

  it('extracts keys separated by newlines', () => {
    expect(extractIssueKeys('ABC-1\nDEF-2')).toEqual(['ABC-1', 'DEF-2'])
  })

  it('ignores lower case and malformed keys', () => {
    expect(extractIssueKeys('abc-123 A-1 ABC-')).toEqual([])
  })

  it('ignores keys glued to other characters', () => {
    expect(extractIssueKeys('xABC-123 ABC-123x')).toEqual([])
  })

  it('returns an empty list when there is no key', () => {
    expect(extractIssueKeys('')).toEqual([])
    expect(extractIssueKeys('nothing to see')).toEqual([])
  })
})

describe('unique', () => {
  it('removes duplicates and keeps the first occurrence order', () => {
    expect(unique(['B-1', 'A-1', 'B-1', 'A-1', 'C-1'])).toEqual(['B-1', 'A-1', 'C-1'])
  })

  it('handles an empty list', () => {
    expect(unique([])).toEqual([])
  })
})
