export function macToBytes(mac: string): Uint8Array {
  const parts = mac.trim().split(/[:-]/);
  if (parts.length !== 6) {
    throw new Error(`Invalid MAC address: "${mac}"`);
  }
  const bytes = new Uint8Array(6);
  for (let i = 0; i < 6; i++) {
    const part = parts[i] ?? '';
    if (!/^[0-9a-fA-F]{2}$/.test(part)) {
      throw new Error(`Invalid MAC octet "${part}" in "${mac}"`);
    }
    bytes[i] = parseInt(part, 16);
  }
  return bytes;
}

export function bytesToMac(bytes: Uint8Array, offset = 0): string {
  if (offset + 6 > bytes.length) {
    throw new Error('Not enough bytes to read MAC address.');
  }
  const octets: string[] = [];
  for (let i = 0; i < 6; i++) {
    octets.push((bytes[offset + i] ?? 0).toString(16).padStart(2, '0'));
  }
  return octets.join(':');
}

export function ipv4ToBytes(ip: string): Uint8Array {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) {
    throw new Error(`Invalid IPv4 address: "${ip}"`);
  }
  const bytes = new Uint8Array(4);
  for (let i = 0; i < 4; i++) {
    const part = parts[i] ?? '';
    if (!/^\d+$/.test(part)) {
      throw new Error(`Invalid IPv4 octet "${part}" in "${ip}"`);
    }
    const num = Number(part);
    if (num < 0 || num > 255) {
      throw new Error(`IPv4 octet out of range "${part}" in "${ip}"`);
    }
    bytes[i] = num;
  }
  return bytes;
}

export function bytesToIpv4(bytes: Uint8Array, offset = 0): string {
  if (offset + 4 > bytes.length) {
    throw new Error('Not enough bytes to read IPv4 address.');
  }
  return `${bytes[offset]}.${bytes[offset + 1]}.${bytes[offset + 2]}.${bytes[offset + 3]}`;
}

export function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(' ');
}

export function bytesToBinary(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' ');
}

export function numberToHex(value: number, hexDigits: number): string {
  return `0x${(value >>> 0).toString(16).padStart(hexDigits, '0')}`;
}

export function numberToBinary(value: number, bitWidth: number): string {
  return (value >>> 0).toString(2).padStart(bitWidth, '0');
}
