import { getInput } from '@actions/core'
import { GithubConfig } from '@apwide/github-client'
import { GoliveClientConfig } from '@apwide/golive-client'

export function fixDate(date?: string) {
  // azure-pipelines-task-lib seems to automatically transform string with a ISO-8601 date format
  // from 2023-01-24T12:00:00Z to 01/24/2023 12:00:00
  // so we do the reverse
  const matches = (date || '').match(/(\d{2})\/(\d{2})\/(\d{4})\s{1}(\d{2}):(\d{2}):(\d{2})/)
  if (!matches?.length) {
    return date
  }
  const M = matches[1]
  const d = matches[2]
  const y = matches[3]
  const H = matches[4]
  const m = matches[5]
  const s = matches[6]

  return `${y}-${M}-${d}T${H}:${m}:${s}Z`
}

export function getNumber(key: string) {
  const input = getInput(key)
  if (input) {
    const value = parseInt(input)
    if (Number.isNaN(value)) {
      throw new Error(`cannot parse number value ${input}`)
    }
    return value
  }
  return undefined
}

export function getBoolean(key: string, defaultValue?: boolean) {
  const input = getInput(key)
  return input ? input.toLocaleLowerCase().trim() === 'true' : defaultValue
}

export function getAttributes(key: string): Record<string, string> | undefined {
  const attributes = getInput(key)
  try {
    return attributes ? JSON.parse(attributes) : undefined
  } catch (e) {
    throw new Error('Could not parse attributes: ' + e)
  }
}

export function getString(key: string, mandatory = false): string | undefined {
  const value = getInput(key, { trimWhitespace: true, required: mandatory })
  return value.length ? value : undefined
}

export function getIssueKeys(key: string): string[] | undefined {
  const issueKeys = getString(key)
  if (!issueKeys) {
    return undefined
  }
  return issueKeys.replace(/\s/g, '').split(',')
}

export function s(o: unknown): string {
  if (!o) {
    return 'n/a'
  }
  try {
    return JSON.stringify(o)
  } catch {
    return `${o}`
  }
}

export function githubConfig(): GithubConfig {
  return {
    githubToken: getString('githubToken', true)!
  }
}

export function goliveConfig(): GoliveClientConfig {
  return {
    goliveToken: getString('goliveToken'),
    goliveUrl: getString('goliveUrl'),
    goliveUsername: getString('goliveUsername'),
    golivePassword: getString('golivePassword')
  }
}
