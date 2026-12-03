import { describe, expect, it, vi } from 'vitest'
import { sendReleaseInfoInput } from '../src/input'

describe('sendReleaseInfoInput', () => {
  it('requires the github token', () => {
    vi.stubEnv('INPUT_TARGETAPPLICATIONID', '1')
    expect(() => sendReleaseInfoInput()).toThrow(/githubToken/)
  })

  it('requires an application id or name', () => {
    vi.stubEnv('INPUT_GITHUBTOKEN', 'gh')
    expect(() => sendReleaseInfoInput()).toThrow(/At least one of applicationId\/applicationName must be provided/)
  })

  it('accepts an application name only and applies defaults', () => {
    vi.stubEnv('INPUT_GITHUBTOKEN', 'gh')
    vi.stubEnv('INPUT_TARGETAPPLICATIONNAME', 'Shop')
    vi.stubEnv('INPUT_VERSIONNAME', '1.0.0')
    const input = sendReleaseInfoInput()

    expect(input.targetApplicationName).toBe('Shop')
    expect(input.targetApplicationId).toBeUndefined()
    expect(input.issueKeysFromCommitHistory).toBe(false)
    expect(input.versionReleased).toBeUndefined()
  })

  it('parses every kind of input', () => {
    vi.stubEnv('INPUT_GITHUBTOKEN', 'gh')
    vi.stubEnv('INPUT_GOLIVETOKEN', 'tok')
    vi.stubEnv('INPUT_TARGETAPPLICATIONID', '7')
    vi.stubEnv('INPUT_TARGETAUTOCREATE', 'true')
    vi.stubEnv('INPUT_VERSIONNAME', '1.0.0')
    vi.stubEnv('INPUT_VERSIONRELEASED', 'true')
    vi.stubEnv('INPUT_ISSUEKEYS', 'ABC-1, DEF-2')
    vi.stubEnv('INPUT_ISSUEKEYSFROMCOMMITHISTORY', 'true')
    vi.stubEnv('INPUT_ISSUESFROMJQL', 'project = ABC')

    expect(sendReleaseInfoInput()).toMatchObject({
      goliveToken: 'tok',
      targetApplicationId: 7,
      targetAutoCreate: true,
      versionName: '1.0.0',
      versionReleased: true,
      issueKeys: ['ABC-1', 'DEF-2'],
      issueKeysFromCommitHistory: true,
      issuesFromJql: 'project = ABC'
    })
  })
})
