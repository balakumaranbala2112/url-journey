import { describe, expect, it } from 'vitest';
import { parseUrl } from '../url/urlParser';

describe('parseUrl', () => {
  it('parses the canonical curriculum URL with scheme, host, path, and query', () => {
    const result = parseUrl('https://www.example.com/shop?id=7');

    expect(result.isValid).toBe(true);
    expect(result.kind).toBe('url');
    expect(result.assumedScheme).toBe(false);
    expect(result.scheme).toBe('https');
    expect(result.hostname).toBe('www.example.com');
    expect(result.fqdn).toBe('www.example.com.');
    expect(result.port).toBeNull();
    expect(result.effectivePort).toBe(443);
    expect(result.path).toBe('/shop');
    expect(result.queryString).toBe('id=7');
    expect(result.queryParams).toEqual([
      { key: 'id', value: '7', rawKey: 'id', rawValue: '7' },
    ]);
    expect(result.fragment).toBe('');
    expect(result.origin).toBe('https://www.example.com');
  });

  it('parses credentials, explicit port, multiple query params, and fragment', () => {
    const result = parseUrl(
      'http://alice:s3cr3t@api.example.com:8080/v1/items?tag=net%20work&page=2#details',
    );

    expect(result.isValid).toBe(true);
    expect(result.scheme).toBe('http');
    expect(result.username).toBe('alice');
    expect(result.password).toBe('s3cr3t');
    expect(result.hostname).toBe('api.example.com');
    expect(result.port).toBe(8080);
    expect(result.effectivePort).toBe(8080);
    expect(result.path).toBe('/v1/items');
    expect(result.queryParams).toEqual([
      { key: 'tag', value: 'net work', rawKey: 'tag', rawValue: 'net%20work' },
      { key: 'page', value: '2', rawKey: 'page', rawValue: '2' },
    ]);
    expect(result.fragment).toBe('details');
  });

  it('assumes https when the user omits the scheme for a domain', () => {
    const result = parseUrl('example.com/docs');

    expect(result.isValid).toBe(true);
    expect(result.assumedScheme).toBe(true);
    expect(result.scheme).toBe('https');
    expect(result.hostname).toBe('example.com');
    expect(result.path).toBe('/docs');
    expect(result.canonicalUrl).toBe('https://example.com/docs');
  });

  it('handles internationalized domain names via punycode', () => {
    const result = parseUrl('https://bücher.example/hello');

    expect(result.isValid).toBe(true);
    expect(result.displayHostname).toBe('bücher.example');
    expect(result.hostname).toBe('xn--bcher-kva.example');
    expect(result.isPunycode).toBe(true);
  });

  it('distinguishes search queries and invalid empty strings from URLs', () => {
    const search = parseUrl('how does dns work');
    expect(search.isValid).toBe(false);
    expect(search.kind).toBe('search-query');

    const empty = parseUrl('   ');
    expect(empty.isValid).toBe(false);
    expect(empty.kind).toBe('invalid');
  });
});
