import { describe, expect, it } from 'vitest';
import {
  ETHER_TYPES,
  buildEthernetFrame,
  parseEthernetFrame,
} from '../protocols/ethernet';
import { buildUdpDatagram, parseUdpDatagram, verifyUdpChecksum } from '../protocols/udp';

describe('Ethernet II and UDP builders', () => {
  it('builds and parses an Ethernet II frame with 14-byte header', () => {
    const payload = new Uint8Array([0x45, 0x00, 0x00, 0x14]);
    const frame = buildEthernetFrame({
      destinationMac: 'AA:BB:CC:DD:EE:FF',
      sourceMac: '00:11:22:33:44:55',
      etherType: ETHER_TYPES.IPv4,
      payload,
    });

    expect(frame.bytes.length).toBe(14 + payload.length);
    expect(frame.header.destinationMac).toBe('aa:bb:cc:dd:ee:ff');
    expect(frame.header.sourceMac).toBe('00:11:22:33:44:55');
    expect(frame.header.etherType).toBe(0x0800);

    const parsed = parseEthernetFrame(frame.bytes);
    expect(parsed.header).toEqual(frame.header);
    expect(parsed.payload).toEqual(payload);
  });

  it('builds and verifies a UDP datagram checksum over the IPv4 pseudo-header', () => {
    const payload = new TextEncoder().encode('dns-query');
    const datagram = buildUdpDatagram({
      sourceIp: '192.168.1.10',
      destinationIp: '1.1.1.1',
      sourcePort: 53001,
      destinationPort: 53,
      payload,
    });

    expect(datagram.header.length).toBe(8 + payload.length);
    expect(verifyUdpChecksum(datagram.bytes, '192.168.1.10', '1.1.1.1')).toBe(true);
    expect(verifyUdpChecksum(datagram.bytes, '192.168.1.11', '1.1.1.1')).toBe(false);

    const parsed = parseUdpDatagram(datagram.bytes);
    expect(parsed.header.destinationPort).toBe(53);
    expect(parsed.payload).toEqual(payload);
  });
});
