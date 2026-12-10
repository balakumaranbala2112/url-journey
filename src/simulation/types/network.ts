export type NodeType =
  | 'client'
  | 'switch'
  | 'router'
  | 'modem'
  | 'dns-resolver'
  | 'dns-root'
  | 'dns-tld'
  | 'dns-authoritative'
  | 'isp'
  | 'backbone-router'
  | 'load-balancer'
  | 'server'
  | 'redis'
  | 'database';

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface QueueItem {
  packetId: string;
  enqueuedAtMs: number;
  sizeBytes: number;
}

export interface NodeQueueState {
  capacityPackets: number;
  items: QueueItem[];
}

export interface NetworkNode {
  id: string;
  type: NodeType;
  label: string;
  location: Position3D;
  incomingConnections: string[];
  outgoingConnections: string[];
  internalState: Record<string, unknown>;
  processingDelayMs: number;
  queueState: NodeQueueState;
}

export type LinkConnectionState = 'up' | 'degraded' | 'down';

export interface NetworkLink {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  bandwidthMbps: number;
  propagationDelayMs: number;
  queueingDelayMs: number;
  packetLossProbability: number;
  connectionState: LinkConnectionState;
}

export type ProtocolName =
  | 'Ethernet II'
  | 'ARP'
  | 'IPv4'
  | 'IPv6'
  | 'ICMP'
  | 'TCP'
  | 'UDP'
  | 'DNS'
  | 'TLS'
  | 'HTTP/1.1'
  | 'HTTP/2'
  | 'QUIC';

export interface HeaderField {
  name: string;
  value: string;
  bitOffset: number;
  bitLength: number;
  byteOffset: number;
  byteLength: number;
  hex: string;
  binary: string;
  description: string;
  purpose: string;
}

export interface EncapsulationLayer {
  protocol: ProtocolName;
  summary: string;
  byteOffset: number;
  byteLength: number;
  fields: HeaderField[];
  rawBytes: Uint8Array;
}

export interface HopRecord {
  nodeId: string;
  arrivedAtMs: number;
  departedAtMs: number;
  action: string;
  notes: string;
}

export type TransmissionStatus =
  'queued' | 'in-flight' | 'delivered' | 'dropped' | 'retransmitted';

export interface PacketEndpoint {
  nodeId: string;
  ip?: string;
  mac?: string;
  port?: number;
}

export interface Packet {
  id: string;
  protocol: ProtocolName;
  source: PacketEndpoint;
  destination: PacketEndpoint;
  sizeBytes: number;
  headerFields: HeaderField[];
  encapsulationLayers: EncapsulationLayer[];
  currentLocation: Position3D;
  destinationLocation: Position3D;
  travelPath: string[];
  hopHistory: HopRecord[];
  transmissionStatus: TransmissionStatus;
  simulatedTimestampMs: number;
  rawBytes: Uint8Array;
}
