export interface ParsedQueryParam {
  key: string;
  value: string;
  rawKey: string;
  rawValue: string;
}

export type UrlParseKind = 'url' | 'search-query' | 'invalid';

export interface ParsedUrlResult {
  input: string;
  kind: UrlParseKind;
  isValid: boolean;
  assumedScheme: boolean;
  scheme: string;
  username: string;
  password: string;
  hostname: string;
  displayHostname: string;
  isPunycode: boolean;
  port: number | null;
  effectivePort: number | null;
  path: string;
  queryString: string;
  queryParams: ParsedQueryParam[];
  fragment: string;
  origin: string;
  canonicalUrl: string;
  fqdn: string;
  error?: string;
}

const DEFAULT_PORTS: Record<string, number> = {
  http: 80,
  https: 443,
  ws: 80,
  wss: 443,
  ftp: 21,
};

const SCHEME_REGEX = /^([a-zA-Z][a-zA-Z0-9+.-]*):\/\//;

function parseRawQueryParams(queryString: string): ParsedQueryParam[] {
  if (!queryString) {
    return [];
  }
  return queryString
    .split('&')
    .filter((pair) => pair.length > 0)
    .map((pair) => {
      const eqIndex = pair.indexOf('=');
      const rawKey = eqIndex === -1 ? pair : pair.slice(0, eqIndex);
      const rawValue = eqIndex === -1 ? '' : pair.slice(eqIndex + 1);
      return {
        key: safeDecodeComponent(rawKey.replace(/\+/g, ' ')),
        value: safeDecodeComponent(rawValue.replace(/\+/g, ' ')),
        rawKey,
        rawValue,
      };
    });
}

function safeDecodeComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function extractRawDisplayHostname(normalizedInput: string): string {
  const withoutScheme = normalizedInput.replace(SCHEME_REGEX, '');
  const authority = withoutScheme.split(/[/?#]/)[0] ?? '';
  const atIndex = authority.lastIndexOf('@');
  const hostPort = atIndex >= 0 ? authority.slice(atIndex + 1) : authority;
  if (hostPort.startsWith('[')) {
    const closeBracket = hostPort.indexOf(']');
    return closeBracket >= 0 ? hostPort.slice(0, closeBracket + 1) : hostPort;
  }
  const colonIndex = hostPort.indexOf(':');
  return colonIndex >= 0 ? hostPort.slice(0, colonIndex) : hostPort;
}

function buildInvalidResult(
  input: string,
  kind: 'search-query' | 'invalid',
  error: string,
): ParsedUrlResult {
  return {
    input,
    kind,
    isValid: false,
    assumedScheme: false,
    scheme: '',
    username: '',
    password: '',
    hostname: '',
    displayHostname: '',
    isPunycode: false,
    port: null,
    effectivePort: null,
    path: '',
    queryString: '',
    queryParams: [],
    fragment: '',
    origin: '',
    canonicalUrl: '',
    fqdn: '',
    error,
  };
}

function looksLikeHostInput(trimmed: string): boolean {
  if (/\s/.test(trimmed)) {
    return false;
  }
  if (trimmed.startsWith('localhost') || trimmed.startsWith('[')) {
    return true;
  }
  const authority = trimmed.split(/[/?#]/)[0] ?? '';
  return (
    authority.includes('.') && !authority.startsWith('.') && !authority.endsWith('.')
  );
}

export function parseUrl(rawInput: string): ParsedUrlResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return buildInvalidResult(rawInput, 'invalid', 'URL input cannot be empty.');
  }

  const hasScheme = SCHEME_REGEX.test(trimmed);
  if (!hasScheme && !looksLikeHostInput(trimmed)) {
    return buildInvalidResult(
      rawInput,
      'search-query',
      'Input looks like a search query rather than a direct URL.',
    );
  }

  const assumedScheme = !hasScheme;
  const candidate = assumedScheme ? `https://${trimmed}` : trimmed;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return buildInvalidResult(rawInput, 'invalid', 'Malformed URL syntax.');
  }

  const scheme = parsed.protocol.replace(/:$/, '').toLowerCase();
  if (!parsed.hostname) {
    return buildInvalidResult(rawInput, 'invalid', 'URL must include a hostname.');
  }

  const explicitPort = parsed.port ? Number(parsed.port) : null;
  const effectivePort = explicitPort ?? DEFAULT_PORTS[scheme] ?? null;
  const queryString = parsed.search.startsWith('?') ? parsed.search.slice(1) : '';
  const fragment = parsed.hash.startsWith('#') ? parsed.hash.slice(1) : '';
  const displayHostname = extractRawDisplayHostname(candidate) || parsed.hostname;
  const isPunycode =
    parsed.hostname.startsWith('xn--') || parsed.hostname.includes('.xn--');
  const fqdn =
    parsed.hostname.endsWith('.') || parsed.hostname.startsWith('[')
      ? parsed.hostname
      : `${parsed.hostname}.`;

  return {
    input: rawInput,
    kind: 'url',
    isValid: true,
    assumedScheme,
    scheme,
    username: safeDecodeComponent(parsed.username),
    password: safeDecodeComponent(parsed.password),
    hostname: parsed.hostname,
    displayHostname,
    isPunycode,
    port: explicitPort,
    effectivePort,
    path: parsed.pathname || '/',
    queryString,
    queryParams: parseRawQueryParams(queryString),
    fragment: safeDecodeComponent(fragment),
    origin: parsed.origin === 'null' ? `${scheme}://${parsed.host}` : parsed.origin,
    canonicalUrl: parsed.href,
    fqdn,
  };
}
