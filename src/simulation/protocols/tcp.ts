import type { HeaderField } from '../types/network';
import {
  bytesToBinary,
  bytesToHex,
  concatBytes,
  numberToBinary,
  numberToHex,
} from './binary';
import { computeIpv4TransportChecksum, verifyIpv4TransportChecksum } from './checksum';
import { IP_PROTOCOLS } from './ipv4';

export interface TcpFlags {
  cwr?: boolean;
  ece?: boolean;
  urg?: boolean;
  ack?: boolean;
  psh?: boolean;
  rst?: boolean;
  syn?: boolean;
  fin?: boolean;
}

export interface TcpSegmentInput {
  sourcePort: number;
  destinationPort: number;
  sequenceNumber: number;
  acknowledgmentNumber: number;
  flags: TcpFlags;
  windowSize?: number;
  urgentPointer?: number;
  options?: Uint8Array;
  payload?: Uint8Array;
  sourceIp: string;
  destinationIp: string;
}

export interface TcpHeader {
  sourcePort: number;
  destinationPort: number;
  sequenceNumber: number;
  acknowledgmentNumber: number;
  dataOffset: number;
  flagsByte: number;
  flags: Required<TcpFlags>;
  windowSize: number;
  checksum: number;
  urgentPointer: number;
  options: Uint8Array;
}

export interface TcpSegment {
  header: TcpHeader;
  payload: Uint8Array;
  bytes: Uint8Array;
  fields: HeaderField[];
}

function encodeFlagsByte(flags: TcpFlags): number {
  let byte = 0;
  if (flags.fin) byte |= 0x01;
  if (flags.syn) byte |= 0x02;
  if (flags.rst) byte |= 0x04;
  if (flags.psh) byte |= 0x08;
  if (flags.ack) byte |= 0x10;
  if (flags.urg) byte |= 0x20;
  if (flags.ece) byte |= 0x40;
  if (flags.cwr) byte |= 0x80;
  return byte;
}

function decodeFlagsByte(flagsByte: number): Required<TcpFlags> {
  return {
    fin: (flagsByte & 0x01) !== 0,
    syn: (flagsByte & 0x02) !== 0,
    rst: (flagsByte & 0x04) !== 0,
    psh: (flagsByte & 0x08) !== 0,
    ack: (flagsByte & 0x10) !== 0,
    urg: (flagsByte & 0x20) !== 0,
    ece: (flagsByte & 0x40) !== 0,
    cwr: (flagsByte & 0x80) !== 0,
  };
}

export function formatTcpFlags(flags: TcpFlags): string {
  const active: string[] = [];
  if (flags.syn) active.push('SYN');
  if (flags.ack) active.push('ACK');
  if (flags.fin) active.push('FIN');
  if (flags.rst) active.push('RST');
  if (flags.psh) active.push('PSH');
  if (flags.urg) active.push('URG');
  if (flags.ece) active.push('ECE');
  if (flags.cwr) active.push('CWR');
  return active.length > 0 ? active.join(', ') : 'NONE';
}

export function buildMssOption(mss: number): Uint8Array {
  const bytes = new Uint8Array(4);
  bytes[0] = 2; // Kind: Maximum Segment Size
  bytes[1] = 4; // Length: 4 bytes
  bytes[2] = (mss >>> 8) & 0xff;
  bytes[3] = mss & 0xff;
  return bytes;
}

function padOptionsTo4Bytes(options?: Uint8Array): Uint8Array {
  if (!options || options.length === 0) {
    return new Uint8Array(0);
  }
  const remainder = options.length % 4;
  if (remainder === 0) {
    return options;
  }
  const padded = new Uint8Array(options.length + (4 - remainder));
  padded.set(options, 0);
  return padded;
}

export function buildTcpSegment(input: TcpSegmentInput): TcpSegment {
  const sourcePort = input.sourcePort & 0xffff;
  const destinationPort = input.destinationPort & 0xffff;
  const sequenceNumber = input.sequenceNumber >>> 0;
  const acknowledgmentNumber = input.acknowledgmentNumber >>> 0;
  const paddedOptions = padOptionsTo4Bytes(input.options);
  const headerLengthBytes = 20 + paddedOptions.length;
  const dataOffset = headerLengthBytes / 4;
  if (dataOffset > 15) {
    throw new Error('TCP options exceed maximum 40-byte length.');
  }

  const flagsByte = encodeFlagsByte(input.flags);
  const decodedFlags = decodeFlagsByte(flagsByte);
  const windowSize = (input.windowSize ?? 65535) & 0xffff;
  const urgentPointer = (input.urgentPointer ?? 0) & 0xffff;
  const payload = input.payload ?? new Uint8Array(0);

  const headerBytes = new Uint8Array(headerLengthBytes);
  const view = new DataView(headerBytes.buffer);
  view.setUint16(0, sourcePort, false);
  view.setUint16(2, destinationPort, false);
  view.setUint32(4, sequenceNumber, false);
  view.setUint32(8, acknowledgmentNumber, false);
  headerBytes[12] = dataOffset << 4;
  headerBytes[13] = flagsByte;
  view.setUint16(14, windowSize, false);
  view.setUint16(16, 0, false);
  view.setUint16(18, urgentPointer, false);

  if (paddedOptions.length > 0) {
    headerBytes.set(paddedOptions, 20);
  }

  const rawSegment = concatBytes(headerBytes, payload);
  const checksum = computeIpv4TransportChecksum(
    input.sourceIp,
    input.destinationIp,
    IP_PROTOCOLS.TCP,
    rawSegment,
  );
  view.setUint16(16, checksum, false);

  const bytes = concatBytes(headerBytes, payload);
  const header: TcpHeader = {
    sourcePort,
    destinationPort,
    sequenceNumber,
    acknowledgmentNumber,
    dataOffset,
    flagsByte,
    flags: decodedFlags,
    windowSize,
    checksum,
    urgentPointer,
    options: paddedOptions,
  };

  return {
    header,
    payload,
    bytes,
    fields: buildTcpFields(header, headerBytes),
  };
}

function buildTcpFields(header: TcpHeader, headerBytes: Uint8Array): HeaderField[] {
  const fields: HeaderField[] = [
    {
      name: 'Source Port',
      value: String(header.sourcePort),
      bitOffset: 0,
      bitLength: 16,
      byteOffset: 0,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(0, 2)),
      binary: bytesToBinary(headerBytes.subarray(0, 2)),
      description: 'Sender TCP port (typically an ephemeral port on the client).',
      purpose: 'Identifies the sending socket on the source host.',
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
      description: 'Target TCP port (e.g., 443 for HTTPS, 80 for HTTP).',
      purpose: 'Routes the segment to the listening server socket.',
    },
    {
      name: 'Sequence Number',
      value: String(header.sequenceNumber),
      bitOffset: 32,
      bitLength: 32,
      byteOffset: 4,
      byteLength: 4,
      hex: bytesToHex(headerBytes.subarray(4, 8)),
      binary: bytesToBinary(headerBytes.subarray(4, 8)),
      description: 'Initial Sequence Number (if SYN=1) or first payload byte index.',
      purpose: 'Orders segments and detects missing or duplicate bytes.',
    },
    {
      name: 'Acknowledgment Number',
      value: String(header.acknowledgmentNumber),
      bitOffset: 64,
      bitLength: 32,
      byteOffset: 8,
      byteLength: 4,
      hex: bytesToHex(headerBytes.subarray(8, 12)),
      binary: bytesToBinary(headerBytes.subarray(8, 12)),
      description: 'Next sequence number the sender expects to receive.',
      purpose: 'Confirms reliable delivery of all prior bytes (and SYN/FIN flags).',
    },
    {
      name: 'Data Offset',
      value: `${header.dataOffset} (${header.dataOffset * 4} bytes)`,
      bitOffset: 96,
      bitLength: 4,
      byteOffset: 12,
      byteLength: 1,
      hex: numberToHex(header.dataOffset, 1),
      binary: numberToBinary(header.dataOffset, 4),
      description: 'TCP header length measured in 32-bit words.',
      purpose: 'Marks where optional TCP options end and application payload starts.',
    },
    {
      name: 'Flags',
      value: formatTcpFlags(header.flags),
      bitOffset: 104,
      bitLength: 8,
      byteOffset: 13,
      byteLength: 1,
      hex: bytesToHex(headerBytes.subarray(13, 14)),
      binary: bytesToBinary(headerBytes.subarray(13, 14)),
      description: 'Control bits (SYN, ACK, FIN, RST, PSH, URG, ECE, CWR).',
      purpose: 'Drives connection setup, data push, congestion signaling, and teardown.',
    },
    {
      name: 'Window Size',
      value: String(header.windowSize),
      bitOffset: 112,
      bitLength: 16,
      byteOffset: 14,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(14, 16)),
      binary: bytesToBinary(headerBytes.subarray(14, 16)),
      description: 'Receive buffer space advertised for TCP flow control.',
      purpose: 'Prevents a fast sender from overwhelming the receiver buffer.',
    },
    {
      name: 'Checksum',
      value: numberToHex(header.checksum, 4),
      bitOffset: 128,
      bitLength: 16,
      byteOffset: 16,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(16, 18)),
      binary: bytesToBinary(headerBytes.subarray(16, 18)),
      description: 'Checksum over the IPv4 pseudo-header, TCP header, and payload.',
      purpose: 'Detects corruption in headers, payload, or pseudo-header addresses.',
    },
    {
      name: 'Urgent Pointer',
      value: String(header.urgentPointer),
      bitOffset: 144,
      bitLength: 16,
      byteOffset: 18,
      byteLength: 2,
      hex: bytesToHex(headerBytes.subarray(18, 20)),
      binary: bytesToBinary(headerBytes.subarray(18, 20)),
      description: 'Offset from sequence number to the end of urgent data when URG=1.',
      purpose: 'Legacy mechanism for signaling out-of-band urgent bytes.',
    },
  ];

  if (header.options.length > 0) {
    fields.push({
      name: 'TCP Options',
      value: `${header.options.length} bytes`,
      bitOffset: 160,
      bitLength: header.options.length * 8,
      byteOffset: 20,
      byteLength: header.options.length,
      hex: bytesToHex(header.options),
      binary: bytesToBinary(header.options),
      description: 'Optional negotiated parameters such as MSS, Window Scale, or SACK.',
      purpose: 'Extends TCP capabilities during handshake or data transfer.',
    });
  }

  return fields;
}

export function verifyTcpChecksum(
  segmentBytes: Uint8Array,
  sourceIp: string,
  destinationIp: string,
): boolean {
  if (segmentBytes.length < 20) {
    return false;
  }
  const dataOffset = ((segmentBytes[12] ?? 0) >>> 4) * 4;
  if (dataOffset < 20 || segmentBytes.length < dataOffset) {
    return false;
  }
  return verifyIpv4TransportChecksum(
    sourceIp,
    destinationIp,
    IP_PROTOCOLS.TCP,
    segmentBytes,
  );
}

export function parseTcpSegment(bytes: Uint8Array): TcpSegment {
  if (bytes.length < 20) {
    throw new Error(`TCP segment too short: ${bytes.length} bytes.`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const sourcePort = view.getUint16(0, false);
  const destinationPort = view.getUint16(2, false);
  const sequenceNumber = view.getUint32(4, false);
  const acknowledgmentNumber = view.getUint32(8, false);
  const dataOffset = (bytes[12] ?? 0) >>> 4;
  const headerLengthBytes = dataOffset * 4;
  if (dataOffset < 5 || bytes.length < headerLengthBytes) {
    throw new Error(`Invalid TCP data offset: ${dataOffset}`);
  }
  const flagsByte = bytes[13] ?? 0;
  const windowSize = view.getUint16(14, false);
  const checksum = view.getUint16(16, false);
  const urgentPointer = view.getUint16(18, false);
  const options = bytes.slice(20, headerLengthBytes);
  const payload = bytes.slice(headerLengthBytes);

  const header: TcpHeader = {
    sourcePort,
    destinationPort,
    sequenceNumber,
    acknowledgmentNumber,
    dataOffset,
    flagsByte,
    flags: decodeFlagsByte(flagsByte),
    windowSize,
    checksum,
    urgentPointer,
    options,
  };

  return {
    header,
    payload,
    bytes: bytes.slice(),
    fields: buildTcpFields(header, bytes.subarray(0, headerLengthBytes)),
  };
}
