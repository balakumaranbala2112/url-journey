import type { HeaderField } from '../types/network';
import { bytesToBinary, bytesToHex, concatBytes, numberToHex } from './binary';
import { computeIpv4TransportChecksum, verifyIpv4TransportChecksum } from './checksum';
import { IP_PROTOCOLS } from './ipv4';

export interface UdpDatagramInput {
  sourcePort: number;
  destinationPort: number;
  payload: Uint8Array;
  sourceIp: string;
  destinationIp: string;
}

export interface UdpHeader {
  sourcePort: number;
  destinationPort: number;
  length: number;
  checksum: number;
}

export interface UdpDatagram {
  header: UdpHeader;
  payload: Uint8Array;
  bytes: Uint8Array;
  fields: HeaderField[];
}

export function buildUdpDatagram(input: UdpDatagramInput): UdpDatagram {
  const sourcePort = input.sourcePort & 0xffff;
  const destinationPort = input.destinationPort & 0xffff;
  const length = 8 + input.payload.length;

  const headerBytes = new Uint8Array(8);
  const view = new DataView(headerBytes.buffer);
  view.setUint16(0, sourcePort, false);
  view.setUint16(2, destinationPort, false);
  view.setUint16(4, length, false);
  view.setUint16(6, 0, false);

  const rawSegment = concatBytes(headerBytes, input.payload);
  const computed = computeIpv4TransportChecksum(
    input.sourceIp,
    input.destinationIp,
    IP_PROTOCOLS.UDP,
    rawSegment,
  );
  // RFC 768: if the computed checksum is zero, transmit it as all ones (0xFFFF).
  const checksum = computed === 0 ? 0xffff : computed;
  view.setUint16(6, checksum, false);

  const bytes = concatBytes(headerBytes, input.payload);
  const header: UdpHeader = {
    sourcePort,
    destinationPort,
    length,
    checksum,
  };

  return {
    header,
    payload: input.payload,
    bytes,
    fields: buildUdpFields(header, headerBytes),
  };
}

function buildUdpFields(header: UdpHeader, headerBytes: Uint8Array): HeaderField[] {
  return [
    {
      name: 'Source Port',
      value: String(header.sourcePort),
      bitOffset: 0,
      bitLength: 16,
      byteOffset: 0,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(0, 2)),
      binary: bytesToBinary(headerBytes.subarray(0, 2)),
      description: 'Ephemeral or service port on the sender.',
      purpose: 'Allows the remote server to send responses back to the right socket.',
    },
    {
      name: 'Destination Port',
      value: String(header.destinationPort),
      bitOffset: 16,
      bitLength: 16,
      byteOffset: 2,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(2, 4)),
      binary: bytesToBinary(headerBytes.subarray(2, 4)),
      description:
        'Target port on the destination host (e.g., 53 for DNS, 443 for QUIC).',
      purpose: 'Directs the datagram to the listening application.',
    },
    {
      name: 'Length',
      value: `${header.length} bytes`,
      bitOffset: 32,
      bitLength: 16,
      byteOffset: 4,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(4, 6)),
      binary: bytesToBinary(headerBytes.subarray(4, 6)),
      description: 'Combined size of the 8-byte UDP header and payload.',
      purpose: 'Defines the datagram length for framing.',
    },
    {
      name: 'Checksum',
      value: numberToHex(header.checksum, 4),
      bitOffset: 48,
      bitLength: 16,
      byteOffset: 6,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(6, 8)),
      binary: bytesToBinary(headerBytes.subarray(6, 8)),
      description: 'Checksum covering the IPv4 pseudo-header, UDP header, and payload.',
      purpose: 'Verifies end-to-end integrity of addresses, ports, and data.',
    },
  ];
}

export function verifyUdpChecksum(
  segmentBytes: Uint8Array,
  sourceIp: string,
  destinationIp: string,
): boolean {
  if (segmentBytes.length < 8) {
    return false;
  }
  const view = new DataView(
    segmentBytes.buffer,
    segmentBytes.byteOffset,
    segmentBytes.byteLength,
  );
  const storedChecksum = view.getUint16(6, false);
  if (storedChecksum === 0) {
    return false;
  }
  return verifyIpv4TransportChecksum(
    sourceIp,
    destinationIp,
    IP_PROTOCOLS.UDP,
    segmentBytes,
  );
}

export function parseUdpDatagram(bytes: Uint8Array): UdpDatagram {
  if (bytes.length < 8) {
    throw new Error(`UDP datagram too short: ${bytes.length} bytes.`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const sourcePort = view.getUint16(0, false);
  const destinationPort = view.getUint16(2, false);
  const length = view.getUint16(4, false);
  const checksum = view.getUint16(6, false);
  const payload = bytes.slice(8, Math.min(length, bytes.length));
  const header: UdpHeader = { sourcePort, destinationPort, length, checksum };
  return {
    header,
    payload,
    bytes: bytes.slice(),
    fields: buildUdpFields(header, bytes.subarray(0, 8)),
  };
}
