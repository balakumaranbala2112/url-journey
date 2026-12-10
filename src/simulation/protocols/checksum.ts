import { concatBytes, ipv4ToBytes } from './binary';

/**
 * Computes the RFC 1071 16-bit one's complement Internet checksum.
 */
export function computeInternetChecksum(data: Uint8Array): number {
  let sum = 0;
  const len = data.length;

  for (let i = 0; i + 1 < len; i += 2) {
    const word = ((data[i] ?? 0) << 8) | (data[i + 1] ?? 0);
    sum += word;
  }

  if (len % 2 === 1) {
    sum += (data[len - 1] ?? 0) << 8;
  }

  while (sum >>> 16 !== 0) {
    sum = (sum & 0xffff) + (sum >>> 16);
  }

  return ~sum & 0xffff;
}

export function verifyInternetChecksum(data: Uint8Array): boolean {
  return computeInternetChecksum(data) === 0;
}

/**
 * Builds the 12-byte IPv4 pseudo-header used by TCP and UDP checksums:
 * Source IP (4B) + Destination IP (4B) + Zero (1B) + Protocol (1B) + Length (2B)
 */
export function buildIpv4PseudoHeader(
  sourceIp: string,
  destinationIp: string,
  protocol: number,
  upperLayerLength: number,
): Uint8Array {
  const pseudoHeader = new Uint8Array(12);
  pseudoHeader.set(ipv4ToBytes(sourceIp), 0);
  pseudoHeader.set(ipv4ToBytes(destinationIp), 4);
  pseudoHeader[8] = 0;
  pseudoHeader[9] = protocol & 0xff;
  pseudoHeader[10] = (upperLayerLength >>> 8) & 0xff;
  pseudoHeader[11] = upperLayerLength & 0xff;
  return pseudoHeader;
}

export function computeIpv4TransportChecksum(
  sourceIp: string,
  destinationIp: string,
  protocol: number,
  segmentBytesWithZeroChecksum: Uint8Array,
): number {
  const pseudo = buildIpv4PseudoHeader(
    sourceIp,
    destinationIp,
    protocol,
    segmentBytesWithZeroChecksum.length,
  );
  return computeInternetChecksum(concatBytes(pseudo, segmentBytesWithZeroChecksum));
}

export function verifyIpv4TransportChecksum(
  sourceIp: string,
  destinationIp: string,
  protocol: number,
  segmentBytes: Uint8Array,
): boolean {
  const pseudo = buildIpv4PseudoHeader(
    sourceIp,
    destinationIp,
    protocol,
    segmentBytes.length,
  );
  return verifyInternetChecksum(concatBytes(pseudo, segmentBytes));
}
