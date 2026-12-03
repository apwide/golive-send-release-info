import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { GoliveClient } from '../src'

type Received = { method?: string; url?: string; headers: http.IncomingHttpHeaders; body: unknown }

let server: http.Server
let baseUrl: string
let received: Received[]
let respond: (res: http.ServerResponse) => void

beforeAll(async () => {
  server = http.createServer((req, res) => {
    let raw = ''
    req.on('data', (chunk) => (raw += chunk))
    req.on('end', () => {
      received.push({ method: req.method, url: req.url, headers: req.headers, body: raw ? JSON.parse(raw) : undefined })
      respond(res)
    })
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(() => {
  server.close()
})

beforeEach(() => {
  received = []
  respond = (res) => {
    res.setHeader('content-type', 'application/json')
    res.end('{}')
  }
})

describe('GoliveClient', () => {
  it('authenticates with a bearer token and sets the user agent', async () => {
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 'secret' })
    await client.sendReleaseInfo({ application: { id: 1 }, versionName: '1.0.0' })

    expect(received).toHaveLength(1)
    expect(received[0].method).toBe('POST')
    expect(received[0].url).toBe('/version')
    expect(received[0].headers.authorization).toBe('Bearer secret')
    expect(received[0].headers['user-agent']).toBe('Golive Github Action')
  })

  it('authenticates with basic auth when a username is given', async () => {
    const client = new GoliveClient({
      goliveUrl: baseUrl,
      goliveToken: 'ignored',
      goliveUsername: 'jane',
      golivePassword: 'pwd'
    })
    await client.sendReleaseInfo({ application: { id: 1 }, versionName: '1.0.0' })

    expect(received[0].headers.authorization).toBe(`Basic ${Buffer.from('jane:pwd').toString('base64')}`)
  })

  it('posts environment information on the environment endpoint', async () => {
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 't' })
    await client.sendEnvironmentInfo({
      environmentSelector: { environment: { name: 'Prod' } },
      environment: {},
      status: { name: 'Up' }
    })

    expect(received[0].method).toBe('POST')
    expect(received[0].url).toBe('/environment/information')
  })

  it('sends a payload without the undefined fields', async () => {
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 't' })
    await client.sendReleaseInfo({
      application: { id: 1 },
      versionName: '1.0.0',
      versionDescription: undefined,
      issues: { issueKeys: ['ABC-1'], jql: undefined }
    })

    expect(received[0].body).toEqual({
      application: { id: 1 },
      versionName: '1.0.0',
      issues: { issueKeys: ['ABC-1'] }
    })
  })

  it('finds an application by name', async () => {
    respond = (res) => {
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify([{ id: 1, name: 'Shop' }, { id: 2, name: 'Pay' }]))
    }
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 't' })

    expect(await client.getApplicationByName('Pay')).toEqual({ id: 2, name: 'Pay' })
    expect(await client.getApplicationByName('Unknown')).toBeUndefined()
  })

  it('creates an application', async () => {
    respond = (res) => {
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ id: 9, name: 'New' }))
    }
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 't' })

    expect(await client.createApplication('New')).toEqual({ id: 9, name: 'New' })
    expect(received[0].method).toBe('POST')
    expect(received[0].body).toEqual({ name: 'New' })
  })

  it('logs the golive error then rethrows it', async () => {
    respond = (res) => {
      res.statusCode = 400
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ errorMessages: ['version is invalid'] }))
    }
    const logger = { debug: vi.fn(), error: vi.fn() }
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 't' }, logger)

    await expect(client.sendReleaseInfo({ application: { id: 1 }, versionName: 'bad' })).rejects.toBeDefined()

    expect(logger.debug).toHaveBeenCalledWith('sending release info')
    expect(logger.error).toHaveBeenCalledTimes(1)
    expect(logger.error.mock.calls[0][0]).toContain('version is invalid')
    expect(logger.error.mock.calls[0][0]).toContain('"versionName":"bad"')
  })

  it('works without a logger', async () => {
    respond = (res) => {
      res.statusCode = 500
      res.setHeader('content-type', 'application/json')
      res.end('{"errorMessages":["boom"]}')
    }
    const client = new GoliveClient({ goliveUrl: baseUrl, goliveToken: 't' })

    await expect(client.sendReleaseInfo({ application: { id: 1 }, versionName: '1' })).rejects.toBeDefined()
  })
})
