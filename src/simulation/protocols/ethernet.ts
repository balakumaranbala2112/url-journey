import type { HeaderField } from '../types/network';
import {
  bytesToBinary,
  bytesToHex,
  bytesToMac,
  concatBytes,
  macToBytes,
  numberToHex,
} from './binary';

export const ETHER_TYPES = {
  IPv4: 0x0800,
  ARP: 0x0806,
  IPv6: 0x86dd,
} as const;

export interface EthernetFrameInput {
  destinationMac: string;
  sourceMac: string;
  etherType: number;
  payload: Uint8Array;
}

export interface EthernetHeader {
  destinationMac: string;
  sourceMac: string;
  etherType: number;
}

export interface EthernetFrame {
  header: EthernetHeader;
  payload: Uint8Array;
  bytes: Uint8Array;
  fields: HeaderField[];
}

export function buildEthernetFrame(input: EthernetFrameInput): EthernetFrame {
  const dstBytes = macToBytes(input.destinationMac);
  const srcBytes = macToBytes(input.sourceMac);
  const etherTypeBytes = new Uint8Array([
    (input.etherType >>> 8) & 0xff,
    input.etherType & 0xff,
  ]);

  const headerBytes = concatBytes(dstBytes, srcBytes, etherTypeBytes);
  const bytes = concatBytes(headerBytes, input.payload);

  const normalizedDst = bytesToMac(dstBytes);
  const normalizedSrc = bytesToMac(srcBytes);

  const fields: HeaderField[] = [
    {
      name: 'Destination MAC',
      value: normalizedDst,
      bitOffset: 0,
      bitLength: 48,
      byteOffset: 0,
      byteLength: 6,
      hex: bytesToHex(dstBytes),
      binary: bytesToBinary(dstBytes),
      description: 'Hardware MAC address of the next-hop receiver on the local link.',
      purpose: 'Allows local switches and NICs to deliver the frame on the LAN.',
    },
    {
      name: 'Source MAC',
      value: normalizedSrc,
      bitOffset: 48,
      bitLength: 48,
      byteOffset: 6,
      byteLength: 6,
      hex: bytesToHex(srcBytes),
      binary: bytesToBinary(srcBytes),
      description: 'Hardware MAC address of the sender on the current link.',
      purpose: 'Enables switches to learn port-to-MAC mappings and receivers to reply.',
    },
    {
      name: 'EtherType',
      value: numberToHex(input.etherType, 4),
      bitOffset: 96,
      bitLength: 16,
      byteOffset: 12,
      byteLength: 2,
      hex: bytesToHex(etherTypeBytes),
      binary: bytesToBinary(etherTypeBytes),
      description: 'Identifies the network-layer protocol encapsulated in the payload.',
      purpose: 'Tells the receiving OS whether the payload is IPv4, IPv6, or ARP.',
    },
  ];

  return {
    header: {
      destinationMac: normalizedDst,
      sourceMac: normalizedSrc,
      etherType: input.etherType & 0xffff,
    },
    payload: input.payload,
    bytes,
    fields,
  };
}

export function parseEthernetFrame(bytes: Uint8Array): EthernetFrame {
  if (bytes.length < 14) {
    throw new Error(`Ethernet II frame too short: ${bytes.length} bytes.`);
  }
  const destinationMac = bytesToMac(bytes, 0);
  const sourceMac = bytesToMac(bytes, 6);
  const etherType = ((bytes[12] ?? 0) << 8) | (bytes[13] ?? 0);
  const payload = bytes.slice(14);
  return buildEthernetFrame({
    destinationMac,
    sourceMac,
    etherType,
    payload,
  });
}
