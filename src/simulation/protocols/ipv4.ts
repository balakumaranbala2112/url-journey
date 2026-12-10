import type { HeaderField } from '../types/network';
import {
  bytesToBinary,
  bytesToHex,
  bytesToIpv4,
  concatBytes,
  ipv4ToBytes,
  numberToBinary,
  numberToHex,
} from './binary';
import { computeInternetChecksum, verifyInternetChecksum } from './checksum';

export const IP_PROTOCOLS = {
  ICMP: 1,
  TCP: 6,
  UDP: 17,
} as const;

export interface Ipv4PacketInput {
  sourceIp: string;
  destinationIp: string;
  protocol: number;
  payload: Uint8Array;
  ttl?: number;
  identification?: number;
  dscp?: number;
  ecn?: number;
  dontFragment?: boolean;
  moreFragments?: boolean;
  fragmentOffset?: number;
}

export interface Ipv4Header {
  version: 4;
  ihl: number;
  dscp: number;
  ecn: number;
  totalLength: number;
  identification: number;
  flags: number;
  fragmentOffset: number;
  ttl: number;
  protocol: number;
  headerChecksum: number;
  sourceIp: string;
  destinationIp: string;
}

export interface Ipv4Packet {
  header: Ipv4Header;
  payload: Uint8Array;
  bytes: Uint8Array;
  fields: HeaderField[];
}

export function buildIpv4Packet(input: Ipv4PacketInput): Ipv4Packet {
  const version = 4;
  const ihl = 5;
  const dscp = (input.dscp ?? 0) & 0x3f;
  const ecn = (input.ecn ?? 0) & 0x03;
  const headerLengthBytes = ihl * 4;
  const totalLength = headerLengthBytes + input.payload.length;
  const identification = (input.identification ?? 1) & 0xffff;

  const dfBit = input.dontFragment === false ? 0 : 0b010;
  const mfBit = input.moreFragments ? 0b001 : 0;
  const flags = dfBit | mfBit;
  const fragmentOffset = (input.fragmentOffset ?? 0) & 0x1fff;
  const ttl = (input.ttl ?? 64) & 0xff;
  const protocol = input.protocol & 0xff;

  const headerBytes = new Uint8Array(headerLengthBytes);
  const view = new DataView(headerBytes.buffer);

  headerBytes[0] = (version << 4) | ihl;
  headerBytes[1] = (dscp << 2) | ecn;
  view.setUint16(2, totalLength, false);
  view.setUint16(4, identification, false);
  view.setUint16(6, (flags << 13) | fragmentOffset, false);
  headerBytes[8] = ttl;
  headerBytes[9] = protocol;
  view.setUint16(10, 0, false);
  headerBytes.set(ipv4ToBytes(input.sourceIp), 12);
  headerBytes.set(ipv4ToBytes(input.destinationIp), 16);

  const headerChecksum = computeInternetChecksum(headerBytes);
  view.setUint16(10, headerChecksum, false);

  const bytes = concatBytes(headerBytes, input.payload);
  const srcIp = bytesToIpv4(headerBytes, 12);
  const dstIp = bytesToIpv4(headerBytes, 16);

  const fields = buildIpv4Fields(
    {
      version,
      ihl,
      dscp,
      ecn,
      totalLength,
      identification,
      flags,
      fragmentOffset,
      ttl,
      protocol,
      headerChecksum,
      sourceIp: srcIp,
      destinationIp: dstIp,
    },
    headerBytes,
  );

  return {
    header: {
      version,
      ihl,
      dscp,
      ecn,
      totalLength,
      identification,
      flags,
      fragmentOffset,
      ttl,
      protocol,
      headerChecksum,
      sourceIp: srcIp,
      destinationIp: dstIp,
    },
    payload: input.payload,
    bytes,
    fields,
  };
}

function buildIpv4Fields(header: Ipv4Header, headerBytes: Uint8Array): HeaderField[] {
  return [
    {
      name: 'Version',
      value: String(header.version),
      bitOffset: 0,
      bitLength: 4,
      byteOffset: 0,
      byteLength: 1,
      hex: numberToHex(header.version, 1),
      binary: numberToBinary(header.version, 4),
      description: 'IP version number (4 for IPv4).',
      purpose: 'Tells routers how to parse the rest of the IP header.',
    },
    {
      name: 'IHL',
      value: `${header.ihl} (${header.ihl * 4} bytes)`,
      bitOffset: 4,
      bitLength: 4,
      byteOffset: 0,
      byteLength: 1,
      hex: numberToHex(header.ihl, 1),
      binary: numberToBinary(header.ihl, 4),
      description: 'Internet Header Length in 32-bit words.',
      purpose: 'Marks where the IPv4 header ends and the payload begins.',
    },
    {
      name: 'DSCP / ECN',
      value: `DSCP ${header.dscp}, ECN ${header.ecn}`,
      bitOffset: 8,
      bitLength: 8,
      byteOffset: 1,
      byteLength: 1,
      hex: bytesToHex(headerBytes.subarray(1, 2)),
      binary: bytesToBinary(headerBytes.subarray(1, 2)),
      description:
        'Differentiated Services Code Point and Explicit Congestion Notification.',
      purpose: 'Supports traffic prioritization and congestion signaling.',
    },
    {
      name: 'Total Length',
      value: `${header.totalLength} bytes`,
      bitOffset: 16,
      bitLength: 16,
      byteOffset: 2,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(2, 4)),
      binary: bytesToBinary(headerBytes.subarray(2, 4)),
      description: 'Total size of the IPv4 header plus payload in bytes.',
      purpose: 'Identifies exact packet boundaries.',
    },
    {
      name: 'Identification',
      value: numberToHex(header.identification, 4),
      bitOffset: 32,
      bitLength: 16,
      byteOffset: 4,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(4, 6)),
      binary: bytesToBinary(headerBytes.subarray(4, 6)),
      description: 'Packet identifier shared across fragments of the same datagram.',
      purpose: 'Allows receivers to reassemble fragmented IP packets.',
    },
    {
      name: 'Flags & Fragment Offset',
      value: `Flags ${numberToBinary(header.flags, 3)}, Offset ${header.fragmentOffset}`,
      bitOffset: 48,
      bitLength: 16,
      byteOffset: 6,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(6, 8)),
      binary: bytesToBinary(headerBytes.subarray(6, 8)),
      description: 'Fragmentation control flags (DF/MF) and 8-byte fragment offset.',
      purpose: 'Controls whether routers may fragment the packet and orders fragments.',
    },
    {
      name: 'TTL',
      value: String(header.ttl),
      bitOffset: 64,
      bitLength: 8,
      byteOffset: 8,
      byteLength: 1,
      hex: bytesToHex(headerBytes.subarray(8, 9)),
      binary: bytesToBinary(headerBytes.subarray(8, 9)),
      description: 'Time To Live hop counter, decremented by 1 at each router.',
      purpose: 'Prevents packets from looping forever on the Internet.',
    },
    {
      name: 'Protocol',
      value: String(header.protocol),
      bitOffset: 72,
      bitLength: 8,
      byteOffset: 9,
      byteLength: 1,
      hex: bytesToHex(headerBytes.subarray(9, 10)),
      binary: bytesToBinary(headerBytes.subarray(9, 10)),
      description: 'Transport protocol number (6 = TCP, 17 = UDP, 1 = ICMP).',
      purpose: 'Tells the destination OS which transport handler receives the payload.',
    },
    {
      name: 'Header Checksum',
      value: numberToHex(header.headerChecksum, 4),
      bitOffset: 80,
      bitLength: 16,
      byteOffset: 10,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(10, 12)),
      binary: bytesToBinary(headerBytes.subarray(10, 12)),
      description: "16-bit one's complement checksum over the IPv4 header only.",
      purpose: 'Detects header corruption; recalculated whenever TTL or IP changes.',
    },
    {
      name: 'Source IP',
      value: header.sourceIp,
      bitOffset: 96,
      bitLength: 32,
      byteOffset: 12,
      byteLength: 4,
      hex: bytesToHex(headerBytes.subarray(12, 16)),
      binary: bytesToBinary(headerBytes.subarray(12, 16)),
      description: '32-bit IPv4 address of the sender (or NAT gateway).',
      purpose: 'Identifies where replies should be routed.',
    },
    {
      name: 'Destination IP',
      value: header.destinationIp,
      bitOffset: 128,
      bitLength: 32,
      byteOffset: 16,
      byteLength: 4,
      hex: bytesToHex(headerBytes.subarray(16, 20)),
      binary: bytesToBinary(headerBytes.subarray(16, 20)),
      description: '32-bit IPv4 address of the intended recipient.',
      purpose: 'Used by routers for longest-prefix-match forwarding.',
    },
  ];
}

export function verifyIpv4Checksum(packetBytes: Uint8Array): boolean {
  if (packetBytes.length < 20) {
    return false;
  }
  const version = (packetBytes[0] ?? 0) >>> 4;
  const ihl = (packetBytes[0] ?? 0) & 0x0f;
  if (version !== 4 || ihl < 5) {
    return false;
  }
  const headerLength = ihl * 4;
  if (packetBytes.length < headerLength) {
    return false;
  }
  return verifyInternetChecksum(packetBytes.subarray(0, headerLength));
}

export function parseIpv4Packet(bytes: Uint8Array): Ipv4Packet {
  if (bytes.length < 20) {
    throw new Error(`IPv4 packet too short: ${bytes.length} bytes.`);
  }
  const version = (bytes[0] ?? 0) >>> 4;
  const ihl = (bytes[0] ?? 0) & 0x0f;
  if (version !== 4 || ihl < 5) {
    throw new Error(`Invalid IPv4 version (${version}) or IHL (${ihl}).`);
  }
  const headerLength = ihl * 4;
  if (bytes.length < headerLength) {
    throw new Error('IPv4 packet shorter than declared IHL.');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dscp = (bytes[1] ?? 0) >>> 2;
  const ecn = (bytes[1] ?? 0) & 0x03;
  const totalLength = view.getUint16(2, false);
  const identification = view.getUint16(4, false);
  const flagsFrag = view.getUint16(6, false);
  const flags = flagsFrag >>> 13;
  const fragmentOffset = flagsFrag & 0x1fff;
  const ttl = bytes[8] ?? 0;
  const protocol = bytes[9] ?? 0;
  const headerChecksum = view.getUint16(10, false);
  const sourceIp = bytesToIpv4(bytes, 12);
  const destinationIp = bytesToIpv4(bytes, 16);

  const header: Ipv4Header = {
    version: 4,
    ihl,
    dscp,
    ecn,
    totalLength,
    identification,
    flags,
    fragmentOffset,
    ttl,
    protocol,
    headerChecksum,
    sourceIp,
    destinationIp,
  };

  const payload = bytes.slice(headerLength, Math.min(totalLength, bytes.length));
  return {
    header,
    payload,
    bytes: bytes.slice(),
    fields: buildIpv4Fields(header, bytes.subarray(0, 20)),
  };
}
