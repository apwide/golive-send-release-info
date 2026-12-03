import {
  ApplicationService,
  EnvironmentInfoRequest,
  EnvironmentService,
  ErrorCollection,
  type PostEnvironmentInformationResponse,
  PostVersionResponse,
  VersionInfoRequest,
  VersionService
} from './client'
import { client } from './client/client.gen'

export type GoliveClientConfig = {
  goliveToken?: string
  goliveUrl?: string
  goliveUsername?: string
  golivePassword?: string
}

export type Logger = {
  debug: (message: string) => void
  error: (message: string) => void
}

const noopLogger: Logger = { debug: () => {}, error: () => {} }

function auth({
  goliveToken,
  goliveUsername,
  golivePassword
}: Omit<GoliveClientConfig, 'goliveUrl'>): Record<string, string> {
  if (goliveUsername) {
    const auth = `${goliveUsername}:${golivePassword}`
    const b64Auth = Buffer.from(auth).toString('base64')
    return {
      Authorization: `Basic ${b64Auth}`
    }
  } else if (goliveToken) {
    return {
      Authorization: `Bearer ${goliveToken}`
    }
  } else {
    return {}
  }
}

export function setupGolive({ goliveUrl, ...authConfig }: GoliveClientConfig) {
  client.setConfig({
    baseUrl: goliveUrl || 'https://golive.apwide.net/api',
    headers: {
      ...(client.getConfig().headers || {}),
      'User-Agent': 'Golive Github Action',
      ...auth(authConfig)
    }
  })
}

function s(o: unknown): string {
  if (!o) {
    return 'n/a'
  }
  try {
    return JSON.stringify(o)
  } catch {
    return `${o}`
  }
}

function removeUndefined<T>(obj: T): T {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const payload = obj as any
  Object.keys(payload).forEach((key) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    payload[key] === undefined && delete payload[key]
    if (typeof payload[key] === 'object') {
      removeUndefined(payload[key])
    }
  })
  return payload
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isErrorCollection(error: any): error is ErrorCollection {
  return error?.errorMessages || error?.errors || error?.status
}

export class GoliveClient {
  private readonly logger: Logger

  constructor(config: GoliveClientConfig, logger: Logger = noopLogger) {
    this.logger = logger
    setupGolive(config)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async handleError<T>(request: any, f: () => Promise<T>): Promise<T> {
    try {
      return await f()
    } catch (e: unknown) {
      if (isErrorCollection(e)) {
        this.logger.error(`
        Golive error:
        - request body: ${s(request)}
        - status: ${e.status}
        - response body: ${s(e)}
        `)
      } else {
        this.logger.error('non-ApiError thrown')
      }
      throw e
    }
  }

  async sendEnvironmentInfo(info: EnvironmentInfoRequest): Promise<PostEnvironmentInformationResponse> {
    this.logger.debug('sending environment info')
    return this.handleError(info, () =>
      EnvironmentService.postEnvironmentInformation({
        body: removeUndefined(info)
      })
    )
  }

  async sendReleaseInfo(info: VersionInfoRequest): Promise<PostVersionResponse> {
    this.logger.debug('sending release info')
    return this.handleError(info, () =>
      VersionService.postVersion({
        body: removeUndefined(info)
      })
    )
  }

  async getApplicationByName(appName: string) {
    const apps = await ApplicationService.getApplications()
    return apps.find((app) => app.name === appName)
  }

  async createApplication(name: string) {
    return ApplicationService.postApplication({ body: { name } })
  }
}
