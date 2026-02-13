import { config, version } from "../../package.json";

const AUTH_PREF_KEY = `${config.prefsPrefix}.codexAuth`;
const CLIENT_ID = "app_EMoamEEZ73f0CkXaXp7hrann";
const ISSUER = "https://auth.openai.com";
const USER_AGENT = `${config.addonRef}/${version}`;
const OAUTH_POLLING_SAFETY_MARGIN_MS = 3000;
const DEFAULT_TIMEOUT_MS = 5 * 60 * 1000;

interface CodexAuthToken {
  refresh: string;
  access: string;
  expires: number;
  accountId?: string;
}

interface DeviceAuthResponse {
  device_auth_id: string;
  user_code: string;
  interval: string;
}

interface DeviceTokenResponse {
  authorization_code: string;
  code_verifier: string;
}

interface OAuthTokenResponse {
  id_token?: string;
  access_token: string;
  refresh_token: string;
  expires_in?: number;
}

interface IdTokenClaims {
  chatgpt_account_id?: string;
  organizations?: Array<{ id: string }>;
  "https://api.openai.com/auth"?: {
    chatgpt_account_id?: string;
  };
}

export interface CodexAuthorizationPrompt {
  url: string;
  code: string;
  instructions: string;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseToken(data: OAuthTokenResponse): CodexAuthToken {
  return {
    refresh: data.refresh_token,
    access: data.access_token,
    expires: Date.now() + (data.expires_in ?? 3600) * 1000,
    accountId: extractAccountId(data),
  };
}

function readToken(): CodexAuthToken | undefined {
  const raw = Zotero.Prefs.get(AUTH_PREF_KEY, true) as string | undefined;
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw) as Partial<CodexAuthToken>;
    if (!parsed.refresh || !parsed.access || !parsed.expires) return;
    return {
      refresh: parsed.refresh,
      access: parsed.access,
      expires: parsed.expires,
      accountId: parsed.accountId,
    };
  } catch (_error) {
    return;
  }
}

function writeToken(auth: CodexAuthToken) {
  Zotero.Prefs.set(AUTH_PREF_KEY, JSON.stringify(auth), true);
}

function parseJwtClaims(token: string): IdTokenClaims | undefined {
  const parts = token.split(".");
  if (parts.length !== 3) return;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const normalized = payload.padEnd(Math.ceil(payload.length / 4) * 4, "=");
    return JSON.parse(atob(normalized)) as IdTokenClaims;
  } catch (_error) {
    return;
  }
}

function extractAccountId(tokens: OAuthTokenResponse): string | undefined {
  if (tokens.id_token) {
    const claims = parseJwtClaims(tokens.id_token);
    const accountId = claims && extractAccountIdFromClaims(claims);
    if (accountId) return accountId;
  }
  const accessClaims = parseJwtClaims(tokens.access_token);
  return accessClaims ? extractAccountIdFromClaims(accessClaims) : undefined;
}

function extractAccountIdFromClaims(claims: IdTokenClaims): string | undefined {
  return (
    claims.chatgpt_account_id ||
    claims["https://api.openai.com/auth"]?.chatgpt_account_id ||
    claims.organizations?.[0]?.id
  );
}

function parseJSON<T>(text: string): T {
  return JSON.parse(text) as T;
}

async function refreshToken(refresh: string): Promise<CodexAuthToken> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refresh,
    client_id: CLIENT_ID,
  }).toString();
  const xhr = await Zotero.HTTP.request("POST", `${ISSUER}/oauth/token`, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body,
  });
  return parseToken(parseJSON<OAuthTokenResponse>(xhr.responseText ?? ""));
}

export function isCodexAuthenticated() {
  return Boolean(readToken());
}

export function clearCodexAuth() {
  Zotero.Prefs.clear(AUTH_PREF_KEY, true);
}

export function launchAuthorizationUrl(url: string) {
  try {
    Zotero.launchURL(url);
    return true;
  } catch (_error) {
    return false;
  }
}

export async function getValidAccessToken(): Promise<string | undefined> {
  const token = readToken();
  if (!token) return;
  if (token.expires > Date.now() + 15_000) {
    return token.access;
  }
  try {
    const next = await refreshToken(token.refresh);
    if (!next.accountId && token.accountId) {
      next.accountId = token.accountId;
    }
    writeToken(next);
    return next.access;
  } catch (error) {
    clearCodexAuth();
    throw error;
  }
}

export async function getCodexHeaders() {
  const token = await getValidAccessToken();
  if (!token) return;
  const auth = readToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (auth?.accountId) {
    headers["ChatGPT-Account-Id"] = auth.accountId;
  }
  return headers;
}

export async function authenticateWithCodexDeviceFlow(options?: {
  timeoutMs?: number;
  onPrompt?: (prompt: CodexAuthorizationPrompt) => void;
}) {
  const userCodeXHR = await Zotero.HTTP.request(
    "POST",
    `${ISSUER}/api/accounts/deviceauth/usercode`,
    {
      headers: {
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
      },
      body: JSON.stringify({ client_id: CLIENT_ID }),
    },
  );
  const deviceAuth = parseJSON<DeviceAuthResponse>(
    userCodeXHR.responseText ?? "",
  );
  const prompt = {
    url: `${ISSUER}/codex/device`,
    code: deviceAuth.user_code,
    instructions: `Open the link and enter code ${deviceAuth.user_code}`,
  };
  options?.onPrompt?.(prompt);

  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const startedAt = Date.now();
  const pollInterval =
    Math.max(parseInt(deviceAuth.interval, 10) || 5, 1) * 1000 +
    OAUTH_POLLING_SAFETY_MARGIN_MS;

  while (Date.now() - startedAt < timeoutMs) {
    const pollXHR = await Zotero.HTTP.request(
      "POST",
      `${ISSUER}/api/accounts/deviceauth/token`,
      {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": USER_AGENT,
        },
        body: JSON.stringify({
          device_auth_id: deviceAuth.device_auth_id,
          user_code: deviceAuth.user_code,
        }),
        successCodes: false,
      },
    );

    if (pollXHR.status === 200) {
      const tokenData = parseJSON<DeviceTokenResponse>(
        pollXHR.responseText ?? "",
      );
      const exchangeBody = new URLSearchParams({
        grant_type: "authorization_code",
        code: tokenData.authorization_code,
        redirect_uri: `${ISSUER}/deviceauth/callback`,
        client_id: CLIENT_ID,
        code_verifier: tokenData.code_verifier,
      }).toString();
      const tokenXHR = await Zotero.HTTP.request(
        "POST",
        `${ISSUER}/oauth/token`,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": USER_AGENT,
          },
          body: exchangeBody,
        },
      );
      const auth = parseToken(
        parseJSON<OAuthTokenResponse>(tokenXHR.responseText ?? ""),
      );
      writeToken(auth);
      return auth;
    }

    if (pollXHR.status === 403 || pollXHR.status === 404) {
      await sleep(pollInterval);
      continue;
    }

    throw new Error(`Device authorization failed (${pollXHR.status})`);
  }

  throw new Error("OAuth callback timeout - authorization took too long");
}
