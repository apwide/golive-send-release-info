import { describe, expect, it } from 'vitest'
import { extractIssueKeysFromRuns } from '../src/scope'

describe('extractIssueKeysFromRuns', () => {
  it('extracts keys from run titles and commit messages', () => {
    const keys = extractIssueKeysFromRuns([
      { id: 1, title: 'ABC-1 add feature', commitMessage: 'ABC-1 add feature\n\nrefs DEF-2' },
      { id: 2, title: 'merge pull request', commitMessage: 'fix GHI-3' }
    ])
    expect(keys).toEqual(expect.arrayContaining(['ABC-1', 'DEF-2', 'GHI-3']))
  })

  it('does not fail when the commit message is missing', () => {
    expect(extractIssueKeysFromRuns([{ id: 1, title: 'ABC-1 only in title' }])).toEqual(['ABC-1'])
  })

  it('returns an empty list when there are no runs', () => {
    expect(extractIssueKeysFromRuns([])).toEqual([])
  })
})
