import { describe, expect, it } from 'vitest';
import {
  IP_PROTOCOLS,
  buildIpv4Packet,
  parseIpv4Packet,
  verifyIpv4Checksum,
} from '../protocols/ipv4';

describe('IPv4 packet builder and RFC 1071 checksum', () => {
  it('computes the exact RFC 1071 header checksum for a known IPv4 vector', () => {
    const payload = new Uint8Array(95);
    const packet = buildIpv4Packet({
      sourceIp: '192.168.0.1',
      destinationIp: '192.168.0.199',
      protocol: IP_PROTOCOLS.UDP,
      ttl: 64,
      identification: 0,
      dontFragment: true,
      payload,
    });

    expect(packet.header.totalLength).toBe(115);
    expect(packet.header.headerChecksum).toBe(0xb861);
    expect(verifyIpv4Checksum(packet.bytes)).toBe(true);
  });

  it('detects header corruption and updates checksum when TTL is decremented', () => {
    const packet = buildIpv4Packet({
      sourceIp: '10.0.0.2',
      destinationIp: '93.184.216.34',
      protocol: IP_PROTOCOLS.TCP,
      ttl: 64,
      identification: 0x1234,
      payload: new Uint8Array([1, 2, 3, 4]),
    });

    expect(verifyIpv4Checksum(packet.bytes)).toBe(true);

    // Simulate a router decrementing TTL without recalculating checksum yet.
    const mutated = packet.bytes.slice();
    mutated[8] = 63;
    expect(verifyIpv4Checksum(mutated)).toBe(false);

    // Rebuilding with TTL 63 restores a valid checksum.
    const forwarded = buildIpv4Packet({
      sourceIp: '10.0.0.2',
      destinationIp: '93.184.216.34',
      protocol: IP_PROTOCOLS.TCP,
      ttl: 63,
      identification: 0x1234,
      payload: new Uint8Array([1, 2, 3, 4]),
    });
    expect(verifyIpv4Checksum(forwarded.bytes)).toBe(true);
    expect(forwarded.header.headerChecksum).not.toBe(packet.header.headerChecksum);

    const parsed = parseIpv4Packet(forwarded.bytes);
    expect(parsed.header.ttl).toBe(63);
    expect(parsed.header.sourceIp).toBe('10.0.0.2');
    expect(parsed.header.destinationIp).toBe('93.184.216.34');
  });
});
