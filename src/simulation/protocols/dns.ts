import { bytesToIpv4, concatBytes, ipv4ToBytes } from './binary';

export type DnsRecordType = 'A' | 'AAAA' | 'CNAME' | 'NS' | 'MX' | 'TXT';

export const DNS_RECORD_TYPES: Record<DnsRecordType, number> = {
  A: 1,
  NS: 2,
  CNAME: 5,
  MX: 15,
  TXT: 16,
  AAAA: 28,
};

const CODE_TO_RECORD_TYPE: Record<number, DnsRecordType> = {
  1: 'A',
  2: 'NS',
  5: 'CNAME',
  15: 'MX',
  16: 'TXT',
  28: 'AAAA',
};

export const DNS_CLASS_IN = 1;

export interface DnsFlags {
  qr: 0 | 1;
  opcode?: number;
  aa?: boolean;
  tc?: boolean;
  rd?: boolean;
  ra?: boolean;
  rcode?: number;
}

export interface DnsQuestion {
  name: string;
  type: DnsRecordType;
  classCode?: number;
}

export interface DnsResourceRecord {
  name: string;
  type: DnsRecordType;
  classCode?: number;
  ttl: number;
  data: string;
}

export interface DnsMessage {
  id: number;
  flags: DnsFlags;
  questions: DnsQuestion[];
  answers: DnsResourceRecord[];
  authorities?: DnsResourceRecord[];
  additionals?: DnsResourceRecord[];
}

export function encodeDnsName(domainName: string): Uint8Array {
  const cleaned = domainName.trim().replace(/\.$/, '');
  if (!cleaned) {
    return new Uint8Array([0]);
  }
  const labels = cleaned.split('.');
  const chunks: Uint8Array[] = [];
  const encoder = new TextEncoder();

  for (const label of labels) {
    const encoded = encoder.encode(label);
    if (encoded.length === 0 || encoded.length > 63) {
      throw new Error(`Invalid DNS label "${label}" in "${domainName}".`);
    }
    const lenByte = new Uint8Array([encoded.length]);
    chunks.push(lenByte, encoded);
  }
  chunks.push(new Uint8Array([0]));
  return concatBytes(...chunks);
}

export function decodeDnsName(
  bytes: Uint8Array,
  startOffset: number,
): { name: string; nextOffset: number } {
  const labels: string[] = [];
  const decoder = new TextDecoder();
  let offset = startOffset;
  let nextOffsetAfterName = -1;
  let jumps = 0;

  while (offset < bytes.length) {
    const len = bytes[offset] ?? 0;

    if (len === 0) {
      if (nextOffsetAfterName === -1) {
        nextOffsetAfterName = offset + 1;
      }
      break;
    }

    // DNS name compression pointer: top two bits are 11 (0xC0)
    if ((len & 0xc0) === 0xc0) {
      if (offset + 1 >= bytes.length) {
        throw new Error('Truncated DNS compression pointer.');
      }
      const pointer = ((len & 0x3f) << 8) | (bytes[offset + 1] ?? 0);
      if (nextOffsetAfterName === -1) {
        nextOffsetAfterName = offset + 2;
      }
      jumps += 1;
      if (jumps > 16) {
        throw new Error('DNS compression pointer loop detected.');
      }
      offset = pointer;
      continue;
    }

    if ((len & 0xc0) !== 0) {
      throw new Error(`Unsupported DNS label length prefix: 0x${len.toString(16)}`);
    }

    const labelStart = offset + 1;
    const labelEnd = labelStart + len;
    if (labelEnd > bytes.length) {
      throw new Error('Truncated DNS label.');
    }
    labels.push(decoder.decode(bytes.subarray(labelStart, labelEnd)));
    offset = labelEnd;
  }

  if (nextOffsetAfterName === -1) {
    throw new Error('Unterminated DNS name.');
  }

  return {
    name: labels.join('.'),
    nextOffset: nextOffsetAfterName,
  };
}

function ipv6ToBytes(address: string): Uint8Array {
  const normalized = address.trim();
  const [leftRaw, rightRaw] = normalized.split('::');
  if (normalized.split('::').length > 2) {
    throw new Error(`Invalid IPv6 address: "${address}"`);
  }
  const leftParts = leftRaw ? leftRaw.split(':').filter((p) => p.length > 0) : [];
  const rightParts = rightRaw ? rightRaw.split(':').filter((p) => p.length > 0) : [];
  const missingGroups = 8 - (leftParts.length + rightParts.length);
  if (missingGroups < 0 || (!normalized.includes('::') && missingGroups !== 0)) {
    throw new Error(`Invalid IPv6 address group count: "${address}"`);
  }
  const groups = [
    ...leftParts,
    ...Array.from({ length: missingGroups }, () => '0'),
    ...rightParts,
  ];
  const bytes = new Uint8Array(16);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < 8; i++) {
    const val = parseInt(groups[i] ?? '0', 16);
    if (Number.isNaN(val) || val < 0 || val > 0xffff) {
      throw new Error(`Invalid IPv6 group "${groups[i]}" in "${address}"`);
    }
    view.setUint16(i * 2, val, false);
  }
  return bytes;
}

function bytesToIpv6(bytes: Uint8Array): string {
  if (bytes.length !== 16) {
    throw new Error('IPv6 RDATA must be 16 bytes.');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const groups: string[] = [];
  for (let i = 0; i < 8; i++) {
    groups.push(view.getUint16(i * 2, false).toString(16));
  }
  return groups.join(':');
}

function encodeRdata(record: DnsResourceRecord): Uint8Array {
  switch (record.type) {
    case 'A':
      return ipv4ToBytes(record.data);
    case 'AAAA':
      return ipv6ToBytes(record.data);
    case 'CNAME':
    case 'NS':
      return encodeDnsName(record.data);
    case 'MX': {
      const spaceIdx = record.data.indexOf(' ');
      const pref = spaceIdx > 0 ? Number(record.data.slice(0, spaceIdx)) : 10;
      const exchange = spaceIdx > 0 ? record.data.slice(spaceIdx + 1) : record.data;
      const prefBytes = new Uint8Array(2);
      new DataView(prefBytes.buffer).setUint16(0, pref & 0xffff, false);
      return concatBytes(prefBytes, encodeDnsName(exchange));
    }
    case 'TXT': {
      const textBytes = new TextEncoder().encode(record.data);
      if (textBytes.length > 255) {
        throw new Error('TXT string exceeds 255 bytes.');
      }
      return concatBytes(new Uint8Array([textBytes.length]), textBytes);
    }
  }
}

function decodeRdata(
  type: DnsRecordType,
  bytes: Uint8Array,
  rdataOffset: number,
  rdLength: number,
): string {
  const slice = bytes.subarray(rdataOffset, rdataOffset + rdLength);
  switch (type) {
    case 'A':
      if (rdLength !== 4) {
        throw new Error(`Invalid A record length: ${rdLength}`);
      }
      return bytesToIpv4(slice, 0);
    case 'AAAA':
      if (rdLength !== 16) {
        throw new Error(`Invalid AAAA record length: ${rdLength}`);
      }
      return bytesToIpv6(slice);
    case 'CNAME':
    case 'NS':
      return decodeDnsName(bytes, rdataOffset).name;
    case 'MX': {
      if (rdLength < 3) {
        throw new Error(`Invalid MX record length: ${rdLength}`);
      }
      const pref = new DataView(
        bytes.buffer,
        bytes.byteOffset + rdataOffset,
        2,
      ).getUint16(0, false);
      const exchange = decodeDnsName(bytes, rdataOffset + 2).name;
      return `${pref} ${exchange}`;
    }
    case 'TXT': {
      if (rdLength < 1) {
        return '';
      }
      const txtLen = slice[0] ?? 0;
      return new TextDecoder().decode(slice.subarray(1, 1 + txtLen));
    }
  }
}

function encodeFlags(flags: DnsFlags): number {
  let word = 0;
  word |= (flags.qr & 0x1) << 15;
  word |= ((flags.opcode ?? 0) & 0xf) << 11;
  if (flags.aa) word |= 1 << 10;
  if (flags.tc) word |= 1 << 9;
  if (flags.rd) word |= 1 << 8;
  if (flags.ra) word |= 1 << 7;
  word |= (flags.rcode ?? 0) & 0xf;
  return word;
}

function decodeFlags(word: number): DnsFlags {
  return {
    qr: ((word >>> 15) & 0x1) as 0 | 1,
    opcode: (word >>> 11) & 0xf,
    aa: ((word >>> 10) & 0x1) === 1,
    tc: ((word >>> 9) & 0x1) === 1,
    rd: ((word >>> 8) & 0x1) === 1,
    ra: ((word >>> 7) & 0x1) === 1,
    rcode: word & 0xf,
  };
}

function encodeResourceRecord(record: DnsResourceRecord): Uint8Array {
  const nameBytes = encodeDnsName(record.name);
  const rdata = encodeRdata(record);
  const meta = new Uint8Array(10);
  const view = new DataView(meta.buffer);
  view.setUint16(0, DNS_RECORD_TYPES[record.type], false);
  view.setUint16(2, record.classCode ?? DNS_CLASS_IN, false);
  view.setUint32(4, record.ttl >>> 0, false);
  view.setUint16(8, rdata.length, false);
  return concatBytes(nameBytes, meta, rdata);
}

export function encodeDnsMessage(message: DnsMessage): Uint8Array {
  const authorities = message.authorities ?? [];
  const additionals = message.additionals ?? [];

  const header = new Uint8Array(12);
  const view = new DataView(header.buffer);
  view.setUint16(0, message.id & 0xffff, false);
  view.setUint16(2, encodeFlags(message.flags), false);
  view.setUint16(4, message.questions.length, false);
  view.setUint16(6, message.answers.length, false);
  view.setUint16(8, authorities.length, false);
  view.setUint16(10, additionals.length, false);

  const parts: Uint8Array[] = [header];

  for (const question of message.questions) {
    const qname = encodeDnsName(question.name);
    const tail = new Uint8Array(4);
    const tailView = new DataView(tail.buffer);
    tailView.setUint16(0, DNS_RECORD_TYPES[question.type], false);
    tailView.setUint16(2, question.classCode ?? DNS_CLASS_IN, false);
    parts.push(qname, tail);
  }

  for (const rr of [...message.answers, ...authorities, ...additionals]) {
    parts.push(encodeResourceRecord(rr));
  }

  return concatBytes(...parts);
}

function decodeResourceRecords(
  bytes: Uint8Array,
  startOffset: number,
  count: number,
): { records: DnsResourceRecord[]; nextOffset: number } {
  const records: DnsResourceRecord[] = [];
  let offset = startOffset;

  for (let i = 0; i < count; i++) {
    const nameResult = decodeDnsName(bytes, offset);
    offset = nameResult.nextOffset;
    if (offset + 10 > bytes.length) {
      throw new Error('Truncated DNS resource record header.');
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const typeCode = view.getUint16(offset, false);
    const classCode = view.getUint16(offset + 2, false);
    const ttl = view.getUint32(offset + 4, false);
    const rdLength = view.getUint16(offset + 8, false);
    offset += 10;

    if (offset + rdLength > bytes.length) {
      throw new Error('Truncated DNS RDATA.');
    }
    const type = CODE_TO_RECORD_TYPE[typeCode];
    if (!type) {
      throw new Error(`Unsupported DNS record type code: ${typeCode}`);
    }
    const data = decodeRdata(type, bytes, offset, rdLength);
    offset += rdLength;
    records.push({
      name: nameResult.name,
      type,
      classCode,
      ttl,
      data,
    });
  }

  return { records, nextOffset: offset };
}

export function decodeDnsMessage(bytes: Uint8Array): DnsMessage {
  if (bytes.length < 12) {
    throw new Error(`DNS message too short: ${bytes.length} bytes.`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const id = view.getUint16(0, false);
  const flags = decodeFlags(view.getUint16(2, false));
  const qdCount = view.getUint16(4, false);
  const anCount = view.getUint16(6, false);
  const nsCount = view.getUint16(8, false);
  const arCount = view.getUint16(10, false);

  let offset = 12;
  const questions: DnsQuestion[] = [];
  for (let i = 0; i < qdCount; i++) {
    const nameResult = decodeDnsName(bytes, offset);
    offset = nameResult.nextOffset;
    if (offset + 4 > bytes.length) {
      throw new Error('Truncated DNS question section.');
    }
    const typeCode = view.getUint16(offset, false);
    const classCode = view.getUint16(offset + 2, false);
    offset += 4;
    const type = CODE_TO_RECORD_TYPE[typeCode];
    if (!type) {
      throw new Error(`Unsupported DNS QTYPE code: ${typeCode}`);
    }
    questions.push({ name: nameResult.name, type, classCode });
  }

  const anResult = decodeResourceRecords(bytes, offset, anCount);
  const nsResult = decodeResourceRecords(bytes, anResult.nextOffset, nsCount);
  const arResult = decodeResourceRecords(bytes, nsResult.nextOffset, arCount);

  return {
    id,
    flags,
    questions,
    answers: anResult.records,
    authorities: nsResult.records,
    additionals: arResult.records,
  };
}
