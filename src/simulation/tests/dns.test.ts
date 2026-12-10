import { describe, expect, it } from 'vitest';
import {
  DNS_CLASS_IN,
  decodeDnsMessage,
  encodeDnsMessage,
  type DnsMessage,
} from '../protocols/dns';

describe('DNS wire-format encoding and decoding', () => {
  it('encodes and decodes a DNS query and A-record response round-trip', () => {
    const response: DnsMessage = {
      id: 0x4a2f,
      flags: {
        qr: 1,
        opcode: 0,
        aa: false,
        tc: false,
        rd: true,
        ra: true,
        rcode: 0,
      },
      questions: [
        {
          name: 'www.example.com',
          type: 'A',
          classCode: DNS_CLASS_IN,
        },
      ],
      answers: [
        {
          name: 'www.example.com',
          type: 'A',
          classCode: DNS_CLASS_IN,
          ttl: 300,
          data: '93.184.216.34',
        },
      ],
    };

    const wire = encodeDnsMessage(response);
    const decoded = decodeDnsMessage(wire);

    expect(decoded.id).toBe(0x4a2f);
    expect(decoded.flags.qr).toBe(1);
    expect(decoded.flags.rd).toBe(true);
    expect(decoded.flags.ra).toBe(true);
    expect(decoded.questions).toEqual([
      { name: 'www.example.com', type: 'A', classCode: DNS_CLASS_IN },
    ]);
    expect(decoded.answers).toEqual([
      {
        name: 'www.example.com',
        type: 'A',
        classCode: DNS_CLASS_IN,
        ttl: 300,
        data: '93.184.216.34',
      },
    ]);
  });

  it('decodes DNS compression pointers (0xC0) in answer names', () => {
    // Hand-crafted DNS response where Answer NAME is a pointer (0xC0 0x0C) to Question QNAME at offset 12
    const bytes = new Uint8Array([
      0x12,
      0x34, // ID
      0x81,
      0x80, // Flags: QR=1, RD=1, RA=1
      0x00,
      0x01, // QDCOUNT = 1
      0x00,
      0x01, // ANCOUNT = 1
      0x00,
      0x00, // NSCOUNT = 0
      0x00,
      0x00, // ARCOUNT = 0
      // Question at offset 12: example.com
      0x07,
      0x65,
      0x78,
      0x61,
      0x6d,
      0x70,
      0x6c,
      0x65,
      0x03,
      0x63,
      0x6f,
      0x6d,
      0x00,
      0x00,
      0x01, // QTYPE A
      0x00,
      0x01, // QCLASS IN
      // Answer: pointer to offset 12 (0xC00C)
      0xc0,
      0x0c,
      0x00,
      0x01, // TYPE A
      0x00,
      0x01, // CLASS IN
      0x00,
      0x00,
      0x01,
      0x2c, // TTL = 300
      0x00,
      0x04, // RDLENGTH = 4
      93,
      184,
      216,
      34,
    ]);

    const decoded = decodeDnsMessage(bytes);
    expect(decoded.questions[0]?.name).toBe('example.com');
    expect(decoded.answers[0]?.name).toBe('example.com');
    expect(decoded.answers[0]?.ttl).toBe(300);
    expect(decoded.answers[0]?.data).toBe('93.184.216.34');
  });

  it('supports CNAME, AAAA, and TXT records', () => {
    const msg: DnsMessage = {
      id: 0x0099,
      flags: { qr: 1, rd: true, ra: true },
      questions: [{ name: 'www.example.com', type: 'AAAA' }],
      answers: [
        {
          name: 'www.example.com',
          type: 'CNAME',
          ttl: 600,
          data: 'edge.example.net',
        },
        {
          name: 'edge.example.net',
          type: 'AAAA',
          ttl: 120,
          data: '2606:2800:220:1:248:1893:25c8:1946',
        },
        {
          name: 'www.example.com',
          type: 'TXT',
          ttl: 60,
          data: 'v=spf1 -all',
        },
      ],
    };

    const decoded = decodeDnsMessage(encodeDnsMessage(msg));
    expect(decoded.answers[0]?.data).toBe('edge.example.net');
    expect(decoded.answers[1]?.data).toBe('2606:2800:220:1:248:1893:25c8:1946');
    expect(decoded.answers[2]?.data).toBe('v=spf1 -all');
  });
});
