// Read-only access to Google Search Console with the user's own credentials file.
import { createSign } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const TIMEOUT = 30_000;

/** A problem the user can act on. Its message is shown in the chat. */
export class ToolError extends Error {}

export function credentialsPath(env = process.env) {
  if (env.GSC_CREDENTIALS) return env.GSC_CREDENTIALS;
  if (env.GOOGLE_APPLICATION_CREDENTIALS) return env.GOOGLE_APPLICATION_CREDENTIALS;
  const base = process.platform === 'win32' ? env.APPDATA || homedir() : join(homedir(), '.config');
  return join(base, 'gcloud', 'application_default_credentials.json');
}

const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** The signed request a service account sends for an access token (RFC 7523). */
export function assertion(account, seconds) {
  const body = `${part({ alg: 'RS256', typ: 'JWT' })}.${part({ iss: account.client_email, scope: SCOPE, aud: TOKEN_URL, iat: seconds, exp: seconds + 3600 })}`;
  return `${body}.${createSign('RSA-SHA256').update(body).sign(account.private_key, 'base64url')}`;
}

export class SearchConsole {
  #token = null;
  #expires = 0;

  constructor({ path = credentialsPath(), request = fetch, now = Date.now } = {}) {
    this.path = path;
    this.request = request;
    this.now = now;
  }

  async #accessToken() {
    if (this.#token && this.now() < this.#expires) return this.#token;
    let file;
    try { file = JSON.parse(await readFile(this.path, 'utf8')); } catch {
      throw new ToolError(`No readable Google credentials at ${this.path}. Set GSC_CREDENTIALS to the path of your service account key. The README has the steps.`);
    }
    const form = file.type === 'service_account'
      ? { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: assertion(file, Math.floor(this.now() / 1000)) }
      : file.type === 'authorized_user'
        ? { grant_type: 'refresh_token', client_id: file.client_id, client_secret: file.client_secret, refresh_token: file.refresh_token }
        : null;
    if (!form) throw new ToolError('The credentials file is neither a service account key nor a gcloud user login.');
    const response = await this.#send(TOKEN_URL, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.access_token) throw new ToolError(`Google did not accept the credentials (${body?.error || response.status}). Create a new key or sign in again.`);
    this.#token = body.access_token;
    this.#expires = this.now() + ((Number(body.expires_in) || 3600) - 60) * 1000;
    return this.#token;
  }

  async #send(url, init) {
    try { return await this.request(url, { ...init, signal: AbortSignal.timeout(TIMEOUT) }); } catch {
      throw new ToolError('Google did not answer. Check the connection and try again.');
    }
  }

  async #call(url, body) {
    const token = await this.#accessToken();
    const response = await this.#send(url, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const answer = await response.json().catch(() => null);
    if (response.ok && answer) return answer;
    const reason = answer?.error?.message ? ` Google says: ${String(answer.error.message).slice(0, 300)}` : '';
    if (response.status === 401 || response.status === 403) throw new ToolError(`These credentials cannot read this property.${reason}`);
    if (response.status === 429) throw new ToolError('Google asks to slow down. Try again in a minute.');
    throw new ToolError(`Search Console answered with an error (${response.status}).${reason}`);
  }

  /** Every property the credentials can read, creator profiles included. */
  async properties() {
    const { siteEntry = [] } = await this.#call('https://www.googleapis.com/webmasters/v3/sites');
    return siteEntry.filter((s) => s.siteUrl && s.permissionLevel !== 'siteUnverifiedUser').map((s) => ({
      property: s.siteUrl, permission: s.permissionLevel,
      ...(s.platformProperty?.platform ? { platform: s.platformProperty.platform, handle: s.platformProperty.handle ?? null } : {}),
    }));
  }

  /** Search Analytics rows as Google returns them, at most 25,000. */
  async query(property, body) {
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`;
    return (await this.#call(url, { dataState: 'final', ...body })).rows ?? [];
  }

  async inspect(property, url) {
    const answer = await this.#call('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: property });
    return answer.inspectionResult ?? null;
  }
}
