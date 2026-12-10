import { describe, expect, it } from 'vitest';
import { buildTcpSegment, parseTcpSegment, verifyTcpChecksum } from '../protocols/tcp';
import { simulateTcpThreeWayHandshake } from '../tcp/tcpHandshake';

describe('TCP segment checksum and three-way handshake', () => {
  it('computes and verifies the TCP checksum using the IPv4 pseudo-header', () => {
    const payload = new TextEncoder().encode('GET / HTTP/1.1\r\n');
    const segment = buildTcpSegment({
      sourceIp: '192.168.1.42',
      destinationIp: '93.184.216.34',
      sourcePort: 54321,
      destinationPort: 443,
      sequenceNumber: 1001,
      acknowledgmentNumber: 5001,
      flags: { ack: true, psh: true },
      windowSize: 64240,
      payload,
    });

    expect(verifyTcpChecksum(segment.bytes, '192.168.1.42', '93.184.216.34')).toBe(true);
    // Changing the pseudo-header source IP (e.g. NAT without checksum update) invalidates it.
    expect(verifyTcpChecksum(segment.bytes, '203.0.113.5', '93.184.216.34')).toBe(false);

    // Flipping a payload byte invalidates the checksum.
    const corrupted = segment.bytes.slice();
    corrupted[corrupted.length - 1] = (corrupted[corrupted.length - 1] ?? 0) ^ 0xff;
    expect(verifyTcpChecksum(corrupted, '192.168.1.42', '93.184.216.34')).toBe(false);

    const parsed = parseTcpSegment(segment.bytes);
    expect(parsed.header.sourcePort).toBe(54321);
    expect(parsed.header.destinationPort).toBe(443);
    expect(parsed.header.flags.ack).toBe(true);
    expect(parsed.header.flags.psh).toBe(true);
  });

  it('tracks accurate sequence/ack numbers and state transitions during 3-way handshake', () => {
    const clientIsn = 1_000_000;
    const serverIsn = 5_000_000;

    const steps = simulateTcpThreeWayHandshake({
      clientIp: '192.168.1.10',
      serverIp: '93.184.216.34',
      clientPort: 51234,
      serverPort: 443,
      clientIsn,
      serverIsn,
      mss: 1460,
    });

    expect(steps).toHaveLength(3);

    const [syn, synAck, ack] = steps;
    expect(syn).toBeDefined();
    expect(synAck).toBeDefined();
    expect(ack).toBeDefined();

    // 1. SYN
    expect(syn!.label).toBe('SYN');
    expect(syn!.segment.header.flags.syn).toBe(true);
    expect(syn!.segment.header.flags.ack).toBe(false);
    expect(syn!.segment.header.sequenceNumber).toBe(1_000_000);
    expect(syn!.segment.header.acknowledgmentNumber).toBe(0);
    expect(syn!.clientStateAfter).toBe('SYN-SENT');
    expect(syn!.serverStateAfter).toBe('SYN-RECEIVED');
    expect(verifyTcpChecksum(syn!.segment.bytes, '192.168.1.10', '93.184.216.34')).toBe(
      true,
    );

    // 2. SYN-ACK
    expect(synAck!.label).toBe('SYN-ACK');
    expect(synAck!.segment.header.flags.syn).toBe(true);
    expect(synAck!.segment.header.flags.ack).toBe(true);
    expect(synAck!.segment.header.sequenceNumber).toBe(5_000_000);
    expect(synAck!.segment.header.acknowledgmentNumber).toBe(1_000_001);
    expect(synAck!.clientStateAfter).toBe('ESTABLISHED');
    expect(
      verifyTcpChecksum(synAck!.segment.bytes, '93.184.216.34', '192.168.1.10'),
    ).toBe(true);

    // 3. ACK
    expect(ack!.label).toBe('ACK');
    expect(ack!.segment.header.flags.syn).toBe(false);
    expect(ack!.segment.header.flags.ack).toBe(true);
    expect(ack!.segment.header.sequenceNumber).toBe(1_000_001);
    expect(ack!.segment.header.acknowledgmentNumber).toBe(5_000_001);
    expect(ack!.serverStateAfter).toBe('ESTABLISHED');
    expect(verifyTcpChecksum(ack!.segment.bytes, '192.168.1.10', '93.184.216.34')).toBe(
      true,
    );
  });

  it('handles 32-bit sequence number wrap-around correctly', () => {
    const steps = simulateTcpThreeWayHandshake({
      clientIp: '192.168.1.10',
      serverIp: '93.184.216.34',
      clientPort: 51234,
      serverPort: 443,
      clientIsn: 0xffffffff,
      serverIsn: 0x00000010,
    });

    expect(steps[1]?.segment.header.acknowledgmentNumber).toBe(0);
    expect(steps[2]?.segment.header.sequenceNumber).toBe(0);
    expect(steps[2]?.segment.header.acknowledgmentNumber).toBe(0x00000011);
  });
});
