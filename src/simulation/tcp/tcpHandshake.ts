import { buildMssOption, buildTcpSegment, type TcpSegment } from '../protocols/tcp';

export type TcpConnectionState =
  | 'CLOSED'
  | 'LISTEN'
  | 'SYN-SENT'
  | 'SYN-RECEIVED'
  | 'ESTABLISHED'
  | 'FIN-WAIT-1'
  | 'FIN-WAIT-2'
  | 'CLOSE-WAIT'
  | 'TIME-WAIT';

export interface TcpHandshakeConfig {
  clientIp: string;
  serverIp: string;
  clientPort: number;
  serverPort: number;
  clientIsn: number;
  serverIsn: number;
  mss?: number;
  windowSize?: number;
}

export interface TcpHandshakeStep {
  stepNumber: 1 | 2 | 3;
  label: 'SYN' | 'SYN-ACK' | 'ACK';
  direction: 'client-to-server' | 'server-to-client';
  clientStateBefore: TcpConnectionState;
  clientStateAfter: TcpConnectionState;
  serverStateBefore: TcpConnectionState;
  serverStateAfter: TcpConnectionState;
  segment: TcpSegment;
}

/**
 * Generates a deterministic RFC 9293 TCP 3-way handshake sequence.
 * SYN and SYN-ACK each consume 1 sequence number for the SYN flag.
 */
export function simulateTcpThreeWayHandshake(
  config: TcpHandshakeConfig,
): TcpHandshakeStep[] {
  const clientIsn = config.clientIsn >>> 0;
  const serverIsn = config.serverIsn >>> 0;
  const windowSize = config.windowSize ?? 65535;
  const mssOption = buildMssOption(config.mss ?? 1460);

  const synSegment = buildTcpSegment({
    sourceIp: config.clientIp,
    destinationIp: config.serverIp,
    sourcePort: config.clientPort,
    destinationPort: config.serverPort,
    sequenceNumber: clientIsn,
    acknowledgmentNumber: 0,
    flags: { syn: true },
    windowSize,
    options: mssOption,
  });

  const clientAckForSyn = (clientIsn + 1) >>> 0;
  const synAckSegment = buildTcpSegment({
    sourceIp: config.serverIp,
    destinationIp: config.clientIp,
    sourcePort: config.serverPort,
    destinationPort: config.clientPort,
    sequenceNumber: serverIsn,
    acknowledgmentNumber: clientAckForSyn,
    flags: { syn: true, ack: true },
    windowSize,
    options: mssOption,
  });

  const serverAckForSyn = (serverIsn + 1) >>> 0;
  const ackSegment = buildTcpSegment({
    sourceIp: config.clientIp,
    destinationIp: config.serverIp,
    sourcePort: config.clientPort,
    destinationPort: config.serverPort,
    sequenceNumber: clientAckForSyn,
    acknowledgmentNumber: serverAckForSyn,
    flags: { ack: true },
    windowSize,
  });

  return [
    {
      stepNumber: 1,
      label: 'SYN',
      direction: 'client-to-server',
      clientStateBefore: 'CLOSED',
      clientStateAfter: 'SYN-SENT',
      serverStateBefore: 'LISTEN',
      serverStateAfter: 'SYN-RECEIVED',
      segment: synSegment,
    },
    {
      stepNumber: 2,
      label: 'SYN-ACK',
      direction: 'server-to-client',
      clientStateBefore: 'SYN-SENT',
      clientStateAfter: 'ESTABLISHED',
      serverStateBefore: 'SYN-RECEIVED',
      serverStateAfter: 'SYN-RECEIVED',
      segment: synAckSegment,
    },
    {
      stepNumber: 3,
      label: 'ACK',
      direction: 'client-to-server',
      clientStateBefore: 'ESTABLISHED',
      clientStateAfter: 'ESTABLISHED',
      serverStateBefore: 'SYN-RECEIVED',
      serverStateAfter: 'ESTABLISHED',
      segment: ackSegment,
    },
  ];
}
