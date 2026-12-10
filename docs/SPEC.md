# MASTER PROMPT: THE JOURNEY OF A URL
## Complete Interactive 3D Web Engineering & Networking Simulator

You are a senior software architect, browser-engineering specialist, computer networking engineer, 3D graphics developer, and full-stack TypeScript engineer.

Your task is to design, build, run, test, and deliver a complete, production-quality, mobile-first interactive 3D web application named:

**The Journey of a URL**

The application must visually and technically explain everything that happens from the moment a user enters a URL in a browser until the requested webpage is rendered on the screen.

This is not a static infographic, a simple networking diagram, or a collection of animated cards.

Build an interactive 3D educational simulator where learners can travel through a complete digital world, inspect devices, follow packets, explore internal mechanisms, examine protocol headers, understand source code execution, and experiment with different networking conditions.

The experience should combine:

- A game-quality 3D environment.
- An accurate networking simulator.
- Interactive technical visualizations.
- Step-by-step educational explanations.
- Realistic protocol and packet representations.
- Browser and operating system internals.
- Backend architecture and execution.
- Performance and security analysis.

Do not ask questions. Make reasonable engineering decisions yourself.

Do not stop at a scaffold, prototype, or partially functional interface. Implement the complete application, run it, test it, fix problems, and document any remaining limitations honestly.

---

# 1. CORE LEARNING OBJECTIVE

A learner should understand the complete journey of a URL:

`https://www.example.com/shop?id=7`

From:

1. Typing a URL.
2. Browser processing and URL parsing.
3. Browser cache inspection.
4. Operating system networking.
5. DNS resolution.
6. Local network communication.
7. Router and ISP processing.
8. Internet routing.
9. Data center entry.
10. TCP or QUIC connection establishment.
11. TLS encryption and HTTPS.
12. HTTP request transmission.
13. Server-side processing.
14. Database communication.
15. HTTP response transmission.
16. Browser parsing and rendering.
17. Final pixels appearing on the display.

Every important operation must be explained and represented visually.

The learner must be able to switch between three explanation levels:

- **Simple:** Explain like the learner has no technical background.
- **Detailed:** Explain the actual technical mechanism and terminology.
- **Expert:** Explain implementation details, protocol fields, internal architecture, algorithms, trade-offs, and edge cases.

Every chapter must include:

- Interactive 3D visualization.
- Step-by-step narration.
- Technical explanation.
- Under-the-hood inspection.
- Real-world analogy.
- Common misconceptions.
- Glossary.
- Knowledge-check questions.
- Practical experiments.

# 2. FIXED TECHNOLOGY STACK

Use the following technologies.

### Frontend
- Vite
- React 18
- TypeScript with strict mode
- Tailwind CSS
- Lucide React

### 3D engine
- Three.js
- @react-three/fiber
- @react-three/drei
- @react-three/postprocessing

### Animation
- GSAP for camera movement and timeline animations.
- Framer Motion for interface animations.

### State management
- Zustand.

### Testing
- Vitest.
- React Testing Library.
- Playwright.
- ESLint.
- Prettier.

### Additional utilities
- Zod for runtime validation where appropriate.
- Web Workers for expensive simulation calculations where appropriate.
- CanvasTexture and procedural SVG generation for 3D assets.
- Web Audio API for optional sound effects.

### Deployment
- Vercel-ready.
- Include vercel.json if required.

Commands must work:

`npm install`

`npm run dev`

`npm run build`

`npm run test`

`npm run lint`

`npm run test:e2e`

Do not introduce unnecessary frameworks or dependencies.

# 3. VISUAL DESIGN DIRECTION

Create a premium interactive 3D world.

### Visual identity

Style: Floating toy diorama mixed with a modern technical simulation.

Visual characteristics:

- Warm cream background.
- Floating islands representing different networking environments.
- Soft pastel materials.
- Dark ink outlines.
- Rounded geometry.
- Soft contact shadows.
- Gentle environmental animations.
- Curved network cables.
- Glowing data packets.
- Animated LEDs.
- Rotating router antennas.
- Moving network signals.
- Realistic but stylized server racks.
- Smooth camera transitions.

Suggested palette:

- Background: #F9F1E8
- Text: #1A1A1A
- Request packets: #F4A261
- Response packets: #8FCF86
- Handshake packets: white with green borders
- Home network: #FDE9D2
- DNS: #FBF0C8
- ISP: #DFF1EE
- Internet: #ECE8E1
- Data center: #E4EBFA

### Camera modes

Implement:

1. Guided camera.
2. Follow packet.
3. Free orbit.
4. Device inspection.
5. Close-up technical inspection.

The camera must move smoothly between zones.

All labels must remain readable.

Do not overload the scene with unnecessary objects.

# 4. COMPLETE LEARNING CURRICULUM

Organize the application into the following chapters.

## CHAPTER 01 — URL INPUT AND BROWSER FUNDAMENTALS

Explain what happens when the user types a URL.

Topics:

- What is a URL?
- URL vs URI vs URN.
- URL syntax.
- Scheme.
- Username and password components.
- Hostname.
- Port.
- Path.
- Query parameters.
- Fragment.
- URL parsing.
- Percent encoding.
- Unicode URLs.
- IDN.
- Punycode.
- Domain names.
- Fully Qualified Domain Names.
- Search query vs direct URL.
- Browser omnibox.
- Autocomplete.
- Browser navigation.
- Keyboard events.
- Browser preconnect.
- DNS prefetch.
- Resource prefetch.
- HSTS.
- HSTS preload.
- Safe Browsing.
- Proxy settings.
- PAC files.
- URL canonicalization.

Visualize the URL being separated into individual components.

## CHAPTER 02 — BROWSER ARCHITECTURE AND INTERNALS

Explain how a modern browser is organized.

Topics:

- Browser process.
- Renderer process.
- GPU process.
- Network service.
- Utility processes.
- Multi-process architecture.
- Inter-process communication.
- Browser sandbox.
- Site isolation.
- Same-origin policy.
- Origin.
- Scheme, host and port comparison.
- Browser navigation lifecycle.
- Navigation request.
- Main-frame navigation.
- Subframes.
- Renderer creation.
- Browser security boundaries.
- Browser process communication.

Show a browser cutaway with its internal processes communicating.

Explain that exact process architecture differs between browsers.

## CHAPTER 03 — BROWSER CACHING AND STORAGE

Topics:

- Memory cache.
- Disk cache.
- HTTP cache.
- Cache-Control.
- ETag.
- Last-Modified.
- If-None-Match.
- If-Modified-Since.
- 200 vs 304.
- Cache freshness.
- Cache validation.
- Cache invalidation.
- Service workers.
- Cache Storage API.
- Cookies.
- Session cookies.
- Persistent cookies.
- Secure.
- HttpOnly.
- SameSite.
- LocalStorage.
- SessionStorage.
- IndexedDB.
- Cache partitioning.
- DNS cache.
- HSTS cache.
- Preload cache.

Visualize cache HIT and cache MISS.

Show how a cache hit can avoid a network request.

## CHAPTER 04 — OPERATING SYSTEM INTERNALS

Topics:

- What is an operating system?
- Kernel and user space.
- Processes.
- Threads.
- System calls.
- File descriptors.
- Socket programming.
- Network sockets.
- Socket creation.
- bind().
- listen().
- accept().
- connect().
- send().
- recv().
- Non-blocking I/O.
- Blocking I/O.
- Network interface cards.
- Kernel network stack.
- TCP/IP implementation.
- Routing table.
- Hosts file.
- Stub resolver.
- OS DNS cache.
- Ephemeral ports.
- DHCP.
- IP address.
- Subnet mask.
- Default gateway.
- DNS server.
- Local vs remote network decision.
- ARP cache.
- mDNS.
- LLMNR.

Show the browser communicating with the operating system through system interfaces.

## CHAPTER 05 — LOCAL NETWORK AND ETHERNET

Topics:

- LAN.
- Ethernet.
- Ethernet II frame.
- Source MAC address.
- Destination MAC address.
- EtherType.
- Payload.
- Frame Check Sequence.
- CRC.
- ARP request.
- ARP reply.
- Gratuitous ARP.
- ARP table.
- Switch.
- MAC address learning.
- MAC forwarding table.
- Broadcast.
- Unicast.
- Multicast.
- VLAN.
- IEEE 802.1Q.
- MTU.
- Jumbo frames.
- NIC transmission and reception.

Show an Ethernet frame travelling between a laptop, switch and router.

Visualize how the switch learns MAC addresses.

## CHAPTER 06 — DNS RESOLUTION

Explain DNS from beginning to end.

Topics:

- Domain name resolution.
- Recursive resolver.
- Stub resolver.
- Root DNS servers.
- TLD servers.
- Authoritative DNS servers.
- DNS delegation.
- DNS hierarchy.
- DNS caching.
- DNS TTL.
- Negative caching.
- A records.
- AAAA records.
- CNAME records.
- NS records.
- MX records.
- TXT records.
- SOA records.
- PTR records.
- DNS query.
- DNS response.
- DNS wire format.
- DNS over UDP.
- DNS over TCP.
- DNS over HTTPS.
- DNS over TLS.
- DNSSEC.
- DNS spoofing.
- DNS poisoning.
- Anycast.
- CNAME chains.
- CDN DNS resolution.
- IPv4 and IPv6 resolution.
- Happy Eyeballs.

Visualize a recursive resolver travelling through root, TLD and authoritative servers.

Show DNS packet fields and answers.

## CHAPTER 07 — PHYSICAL NETWORKING AND TRANSMISSION

Topics:

- Physical layer.
- Data Link layer.
- Network layer.
- Transport layer.
- OSI model.
- TCP/IP model.
- Encapsulation.
- Decapsulation.
- Bits.
- Signals.
- Electrical transmission.
- Optical transmission.
- Radio transmission.
- Frequency.
- Bandwidth.
- Throughput.
- Latency.
- Jitter.
- Packet loss.

### Wi-Fi

- 2.4 GHz.
- 5 GHz.
- 6 GHz.
- Channels.
- OFDM.
- QAM.
- Subcarriers.
- CSMA/CA.
- Wireless access points.
- WPA2.
- WPA3.
- Link-layer encryption.
- Wi-Fi frame.
- FCS.

### Alternative connectivity

- LTE.
- 5G.
- Cellular towers.
- Cellular core network.
- Fibre optics.
- Light pulses.
- DWDM.
- DSL.
- DOCSIS.
- Ethernet cabling.

Provide a toggle between Wi-Fi, mobile data and wired connectivity.

Show how data is physically transmitted.

## CHAPTER 08 — ROUTERS, ISP AND NETWORK ACCESS

Topics:

- Home router.
- Modem.
- Fibre ONT.
- Router forwarding.
- NAT.
- PAT.
- NAT translation table.
- Source NAT.
- Destination NAT.
- CGNAT.
- Private IP.
- Public IP.
- Firewall.
- Packet filtering.
- Stateful firewall.
- PPPoE.
- BNG.
- ISP aggregation.
- Access network.
- QoS.
- Traffic shaping.
- Traffic policing.
- Queueing.
- Bufferbloat.
- Packet scheduling.

Visualize the NAT table and show how a private IP and port become a public IP and port.

Explain why a router changes Ethernet MAC addresses at every routed hop while normally preserving source and destination IP addresses, except where NAT or other network translation occurs.

## CHAPTER 09 — THE GLOBAL INTERNET

Topics:

- Internet backbone.
- Autonomous Systems.
- AS numbers.
- BGP.
- BGP announcements.
- BGP path selection overview.
- Route propagation.
- Peering.
- Transit.
- Internet Exchange Points.
- IXPs.
- Longest Prefix Match.
- Routing tables.
- Static routing.
- Dynamic routing.
- OSPF.
- Route convergence.
- Packet switching.
- Store-and-forward.
- Multiple paths.
- Network congestion.
- Link failure.
- Rerouting.
- Undersea cables.
- Fibre backbone.
- Propagation delay.
- Speed of light in fibre.
- Latency per hop.
- TTL.
- ICMP.
- Time Exceeded.
- Traceroute.

Provide an interactive traceroute visualization.

Show a network link failing and traffic being rerouted.

## CHAPTER 10 — IP PROTOCOL AND PACKET STRUCTURE

Topics:

### IPv4

- Header fields.
- Version.
- IHL.
- DSCP.
- ECN.
- Total length.
- Identification.
- Flags.
- Fragment offset.
- TTL.
- Protocol.
- Header checksum.
- Source IP.
- Destination IP.
- Options.

### IPv6

- IPv6 header.
- Traffic class.
- Flow label.
- Payload length.
- Next header.
- Hop limit.
- Source and destination addresses.
- Extension headers.
- ICMPv6.
- Neighbor Discovery.
- SLAAC.
- IPv6 address notation.

### Additional concepts

- Fragmentation.
- Reassembly.
- Path MTU Discovery.
- ICMP errors.
- Packet size.
- IP forwarding.

Allow the learner to inspect individual IP header fields.

## CHAPTER 11 — DATA CENTER AND EDGE INFRASTRUCTURE

Topics:

- Data center architecture.
- Edge locations.
- CDN.
- Anycast.
- DDoS mitigation.
- Scrubbing centers.
- Firewall.
- WAF.
- TLS termination.
- Load balancer.
- Layer 4 load balancing.
- Layer 7 load balancing.
- Round Robin.
- Least Connections.
- IP Hash.
- Health checks.
- Backend pools.
- Reverse proxy.
- Nginx.
- Connection pooling.
- CDN cache HIT.
- CDN cache MISS.
- Origin server.
- Origin shielding.

Build a data center island with a cutaway view of its internal infrastructure.

## CHAPTER 12 — TCP, UDP AND QUIC

### TCP

- Connection-oriented communication.
- TCP segment.
- Source port.
- Destination port.
- Sequence number.
- Acknowledgment number.
- Data offset.
- Flags.
- Window size.
- Checksum.
- Urgent pointer.
- TCP options.
- MSS.
- SACK.
- Window scaling.
- Timestamps.
- Three-way handshake.
- SYN.
- SYN-ACK.
- ACK.
- TCP state machine.
- CLOSED.
- LISTEN.
- SYN-SENT.
- SYN-RECEIVED.
- ESTABLISHED.
- FIN-WAIT.
- CLOSE-WAIT.
- TIME-WAIT.
- Connection termination.
- Four-way close.
- Half-close.
- Keep-alive.
- Nagle's algorithm.
- Delayed ACK.
- Retransmission timeout.
- Fast retransmit.

### Flow and congestion control

- Receive window.
- Advertised window.
- Flow control.
- Congestion control.
- Congestion window.
- Slow start.
- Congestion avoidance.
- Fast recovery.
- Packet loss.
- Retransmission.
- RTO.
- Duplicate ACK.

### UDP

- Connectionless communication.
- UDP datagram.
- UDP header.
- UDP checksum.
- Common use cases.

### QUIC

- QUIC over UDP.
- UDP port 443.
- QUIC connection IDs.
- QUIC packet headers.
- QUIC streams.
- TLS 1.3 integration.
- 0-RTT.
- Connection migration.
- Loss recovery.
- HTTP/3.

Visualize TCP handshakes and QUIC connection establishment side by side.

## CHAPTER 13 — TLS, HTTPS AND CRYPTOGRAPHY

Topics:

- HTTP vs HTTPS.
- Encryption.
- Symmetric encryption.
- Asymmetric cryptography.
- Public keys.
- Private keys.
- Hashing.
- Digital signatures.
- Key exchange.
- ECDHE.
- Forward secrecy.
- Certificate Authority.
- Certificate chain.
- Root CA.
- Intermediate CA.
- Server certificate.
- SAN.
- Certificate validation.
- Certificate expiration.
- Trust store.
- Signature verification.
- Certificate Transparency.
- CT logs.
- OCSP.
- OCSP stapling.
- SNI.
- ECH.
- ALPN.
- Cipher suites.
- HKDF.
- AEAD.
- AES-GCM.
- Nonces.
- Authentication tags.
- Session tickets.
- Session resumption.
- TLS termination.

### TLS handshake

Explain TLS 1.2 and TLS 1.3 separately.

Show:

1. ClientHello.
2. ServerHello.
3. Key exchange.
4. Certificate transmission.
5. Certificate verification.
6. Finished messages.
7. Encrypted application data.

Correctly represent that TLS 1.3 encrypts handshake messages after ServerHello, including the certificate, and that SNI is generally visible unless ECH is negotiated.

Show encryption and decryption visually.

Explain the difference between Wi-Fi encryption and TLS encryption.

Show what a network sniffer can and cannot see.

Explain the risks of 0-RTT replay.

## CHAPTER 14 — HTTP AND WEB COMMUNICATION

Topics:

- HTTP request.
- HTTP response.
- Request line.
- Status line.
- Methods.
- GET.
- POST.
- PUT.
- PATCH.
- DELETE.
- OPTIONS.
- HEAD.
- Host.
- User-Agent.
- Accept.
- Accept-Encoding.
- Content-Type.
- Content-Length.
- Cookie.
- Authorization.
- Cache-Control.
- Set-Cookie.
- Referer.
- Origin.
- Redirects.
- 301.
- 302.
- 307.
- 308.
- 400.
- 401.
- 403.
- 404.
- 429.
- 500.
- 502.
- 503.
- 504.

### HTTP versions

HTTP/1.1:
- Text-based messages.
- Persistent connections.
- Keep-alive.
- Chunked transfer encoding.
- Connection reuse.
- Head-of-line blocking.

HTTP/2:
- Binary framing.
- Streams.
- Multiplexing.
- HPACK.
- Stream prioritization.
- Flow control.
- Connection-level and stream-level behavior.

HTTP/3:
- QUIC.
- QPACK.
- Multiplexed streams.
- UDP transport.
- Connection migration.
- Reduced transport-level head-of-line blocking.

Also explain:

- Content negotiation.
- Compression.
- Gzip.
- Brotli.
- CORS.
- Preflight.
- Same-origin policy.
- Cross-origin requests.
- Connection pooling.

Provide an interactive HTTP request and response inspector.

## CHAPTER 15 — BACKEND EXECUTION AND SERVER ARCHITECTURE

This chapter must be particularly detailed.

Topics:

### Server infrastructure

- Linux server.
- Processes.
- Threads.
- Ports.
- File descriptors.
- Listening sockets.
- Network interfaces.
- Nginx.
- Reverse proxy.
- Load balancing.
- TLS termination.
- Request forwarding.

### Node.js internals

- What is Node.js?
- V8 engine.
- libuv.
- Event-driven architecture.
- Non-blocking I/O.
- Event loop.
- Call stack.
- Callback queue.
- Microtask queue.
- Timers.
- Poll phase.
- Check phase.
- Close callbacks.
- process.nextTick().
- Promise callbacks.
- setImmediate().
- Thread pool.
- Worker threads.
- Cluster.
- Child processes.
- Event loop blocking.
- Garbage collection.
- Memory management.

Explain that not every asynchronous operation uses the libuv thread pool; distinguish operating-system asynchronous I/O from thread-pool-backed operations.

### Express.js

- Incoming request.
- Middleware.
- Middleware execution order.
- Request and response objects.
- Routing.
- Route parameters.
- Query parameters.
- Body parsing.
- Authentication.
- Authorization.
- Error-handling middleware.
- Response generation.

### Backend architecture

- Monolith.
- Microservices.
- API gateway.
- Reverse proxy.
- Service-to-service communication.
- REST APIs.
- JSON responses.
- SSR.
- Server-side templates.

### Redis

- Cache lookup.
- Cache HIT.
- Cache MISS.
- TTL.
- Invalidation.
- Session storage.
- Cache-aside pattern.

### Database

- SQL database.
- Connection pool.
- Database connection.
- Query execution.
- Query planner.
- Indexes.
- B-tree overview.
- Table scan.
- Transactions.
- ACID.
- Locks.
- Isolation levels.
- Query result.
- Database latency.

### Response processing

- Data serialization.
- JSON.
- Compression.
- Gzip.
- Brotli.
- Response headers.
- Cookies.
- Status codes.
- Error handling.

Show a live request trace:

Browser → Network → Nginx → Node.js → Express Middleware → Authentication → Redis → Database → Response.

The learner must be able to inspect each stage.

## CHAPTER 16 — RESPONSE TRANSMISSION

Topics:

- HTTP response generation.
- TCP segmentation.
- MSS.
- Segment creation.
- Sequence numbers.
- Acknowledgments.
- Packet reordering.
- Reassembly.
- Receive buffer.
- Flow control.
- Congestion window.
- Slow start.
- Congestion avoidance.
- Packet loss.
- Retransmission.
- Fast retransmit.
- Duplicate ACK.
- RTO.
- Connection keep-alive.
- FIN.
- ACK.
- TCP connection closure.

Show the response travelling backwards through the network.

Allow the learner to introduce packet loss and watch recovery.

## CHAPTER 17 — BROWSER RENDERING ENGINE

This is the final major chapter.

Explain exactly how the browser converts received resources into visible pixels.

### HTML processing

- HTML download.
- HTML tokenizer.
- Token generation.
- Tree construction.
- DOM.
- DOM tree.
- Preload scanner.
- Parser blocking.
- Script execution.
- Async scripts.
- Defer scripts.
- Module scripts.

### CSS processing

- CSS download.
- CSS parsing.
- CSSOM.
- CSS rules.
- Selector matching.
- Cascade.
- Specificity.
- Inheritance.
- Computed styles.

### JavaScript engine

- JavaScript parsing.
- AST.
- Bytecode.
- V8 Ignition interpreter.
- Sparkplug.
- Maglev.
- TurboFan.
- JIT compilation.
- Garbage collection.
- Execution contexts.
- Call stack.
- Event loop.
- Microtasks.
- Tasks.
- Rendering opportunities.
- requestAnimationFrame().

Clearly distinguish V8-specific implementation details from general browser behavior.

### Rendering pipeline

- DOM.
- CSSOM.
- Render tree.
- Style calculation.
- Layout.
- Reflow.
- Paint.
- Paint records.
- Rasterization.
- Layers.
- GPU compositing.
- Display.
- Pixels.

### Additional rendering concepts

- Critical rendering path.
- Render-blocking CSS.
- JavaScript blocking.
- Layout thrashing.
- Forced synchronous layout.
- Repaint.
- Reflow.
- Layer promotion.
- GPU acceleration.
- Image decoding.
- Font loading.
- Font swapping.
- Lazy loading.
- Responsive images.
- Subresource requests.
- Parallel downloads.

### Performance metrics

- TTFB.
- FCP.
- LCP.
- CLS.
- INP.
- Core Web Vitals.
- Long tasks.
- Main-thread blocking.
- Resource prioritization.

Build a visual rendering pipeline showing HTML, CSS and JavaScript converging into the final rendered webpage.

## CHAPTER 18 — COMPLETE JOURNEY RECAP AND DEBUGGING

Show the entire journey from beginning to end.

Provide:

- Complete network timeline.
- Every major event.
- DNS timing.
- Connection timing.
- TLS timing.
- Request timing.
- Server processing time.
- TTFB.
- Download time.
- Rendering time.
- Total latency breakdown.
- Browser network waterfall.
- Packet log.
- Performance breakdown.
- Common failure scenarios.

Create a Chrome DevTools-inspired network waterfall.

Allow the learner to click an event and jump directly to its 3D location.

# 5. ADDITIONAL SECURITY LAB

Build a separate interactive security learning environment.

Topics:

- HTTP sniffing.
- HTTPS sniffing.
- Man-in-the-middle attack.
- DNS spoofing.
- DNS cache poisoning.
- ARP spoofing.
- IP spoofing.
- SYN flood.
- DDoS.
- XSS.
- CSRF.
- SQL injection.
- CSP.
- CORS.
- SameSite cookies.
- Secure cookies.
- HttpOnly cookies.
- Certificate validation.
- HSTS.
- TLS downgrade attacks.
- Session hijacking.

Use isolated, educational simulations only. Do not generate real attacks or send malicious traffic.

Show defensive mechanisms and explain how each vulnerability can be prevented.

# 6. INTERACTIVE WHAT-IF LAB

The learner must be able to change networking conditions and rerun the simulation.

Implement these scenarios:

1. Wi-Fi vs mobile data.
2. HTTP vs HTTPS.
3. Cached vs uncached DNS.
4. TCP vs QUIC.
5. HTTP/1.1 vs HTTP/2 vs HTTP/3.
6. IPv4 vs IPv6.
7. CDN enabled vs disabled.
8. Packet loss percentage.
9. High network latency.
10. Low bandwidth.
11. Server unavailable.
12. Expired TLS certificate.
13. DNS server unavailable.
14. Router failure.
15. Database slow query.
16. Redis cache HIT vs MISS.
17. Connection reuse vs new connection.
18. Browser cache enabled vs disabled.

Every scenario must modify the relevant simulation events and produce a meaningful comparison.

Show:

- Before and after timelines.
- Total simulated latency.
- Number of round trips.
- Number of packets.
- Cache hits.
- Connection establishment time.
- Server processing time.
- Failure reason.

Do not invent scientifically meaningless performance results.

Clearly distinguish illustrative simulation values from measured real-world benchmarks.

# 7. BYTE-LEVEL PACKET SIMULATION ENGINE

Create a deterministic TypeScript simulation engine.

Location:

`/src/simulation`

This engine is the single source of truth.

The 3D scene, narration, timeline, packet inspector, device inspector, logs and quizzes must read from the same simulation data.

Do not independently hard-code networking behavior inside React components.

### Packet representations

Implement educational byte-level representations of:

- Ethernet II.
- ARP.
- IPv4.
- IPv6.
- ICMP.
- TCP.
- UDP.
- DNS.
- TLS records.
- HTTP/1.1.
- HTTP/2 frames.
- QUIC packets.

Implement:

- Correct Ethernet header structure.
- Correct IPv4 header checksum.
- TCP checksum using the appropriate pseudo-header.
- UDP checksum where applicable.
- DNS wire encoding and decoding.
- TCP sequence and acknowledgment numbers.
- TCP options.
- HTTP/2 9-byte frame header.
- Illustrative HPACK-style header representations.
- QUIC long and short header representations.
- TLS record framing.
- Deterministic illustrative ciphertext and authentication tags.

Do not label synthetic encryption as real TLS encryption.

Where a complete standards-compliant protocol implementation is outside the simulator's scope, identify it as an educational model.

### Per-hop packet changes

Show:

- Ethernet MAC rewriting.
- TTL decrement.
- IPv4 checksum recalculation.
- NAT address translation.
- NAT port translation.
- TCP checksum recalculation after NAT.
- Routing decisions.
- Packet forwarding.

### Simulation model

Each packet must contain:

- Unique ID.
- Protocol.
- Source.
- Destination.
- Size in bytes.
- Header fields.
- Encapsulation layers.
- Current location.
- Destination location.
- Travel path.
- Hop history.
- Transmission status.
- Simulated timestamp.

Each network node must contain:

- ID.
- Type.
- Location.
- Incoming connections.
- Outgoing connections.
- Internal state.
- Processing delay.
- Queue state.

Each link must contain:

- Bandwidth.
- Propagation delay.
- Queueing delay.
- Packet loss probability.
- Connection state.

### Simulation clock

Maintain two independent clocks:

- Simulated network time.
- Animation playback time.

Default simulated journey should be configurable, with illustrative timings.

Playback speed:

0.25x to 4x.

Allow:

- Play.
- Pause.
- Restart.
- Step forward.
- Step backward.
- Timeline scrubbing.

# 8. PACKET X-RAY INSPECTOR

Clicking any moving packet must pause the simulation and open a technical inspection interface.

Show an exploded encapsulation view:

Ethernet Frame → IP Packet → TCP/UDP Segment → TLS Record → HTTP Data.

Allow users to select individual layers.

Show:

- Field name.
- Field value.
- Field size.
- Byte offset.
- Binary representation.
- Hexadecimal representation.
- Plain-English explanation.
- Why the field exists.

Implement a Wireshark-inspired interface:

1. Packet list.
2. Protocol field tree.
3. Hex dump.

When a user selects a field, highlight its exact bytes in the hex dump.

Additional controls:

- Binary mode.
- Hex mode.
- ASCII mode.
- Per-hop packet comparison.
- Show changed fields.
- Decrypt illustrative TLS payload when the simulation explicitly provides the required session key.

# 9. DEVICE INTERNAL INSPECTOR

Every device must be clickable.

Show a cutaway model with live internal state.

### Laptop

- Browser.
- Browser process.
- Renderer.
- Operating system.
- DNS cache.
- HTTP cache.
- Socket.
- NIC.

### Router

- Routing table.
- NAT table.
- ARP table.
- Firewall rules.
- Packet queue.

### DNS server

- Resolver cache.
- Zone records.
- Query processing.
- TTL.

### Internet router

- Routing table.
- Longest-prefix-match lookup.
- BGP route information.

### Load balancer

- Backend pool.
- Health checks.
- Distribution algorithm.
- Active connections.

### Server

- Nginx.
- Node.js.
- Express.
- Middleware.
- Redis.
- Database.

### Database

- Connections.
- Query.
- Index lookup.
- Execution.
- Result.

Every inspection must display the current simulation state, not static decorative content.

# 10. 3D ASSET GENERATION

Generate all essential 3D assets procedurally.

Do not depend on external assets.

Required objects:

- Laptop.
- Phone.
- Desk.
- User avatar.
- Wi-Fi router.
- Modem.
- Fibre ONT.
- Fibre cabinet.
- ISP building.
- DNS servers.
- Root server.
- TLD server.
- Authoritative server.
- Backbone routers.
- IXP switch.
- Undersea cable station.
- CDN edge server.
- Firewall.
- WAF.
- Load balancer.
- Reverse proxy.
- Web server.
- Application server.
- Redis server.
- SQL database.
- Storage system.
- Network cables.
- Packets.
- Network signals.

Use reusable components and shared geometries.

Optional: Download CC0 models from reputable sources if available. Record licenses in CREDITS.md.

Every external model must have a procedural fallback.

# 11. USER INTERFACE AND EXPERIENCE

### Desktop

- Main 3D world.
- Left chapter navigation.
- Right explanation panel.
- Bottom timeline.
- Floating playback controls.
- Packet inspector.
- Device inspector.

### Mobile

- Full-screen 3D environment.
- Bottom sheet.
- Peek, half and full states.
- Touch-friendly controls.
- Responsive typography.
- Simplified technical tables.

### Persistent controls

- Play/pause.
- Previous step.
- Next step.
- Speed adjustment.
- Timeline.
- Chapter selection.
- Explanation level.
- Packet log.
- Camera mode.
- Layer filter.
- Minimap.
- Quiz access.
- Audio toggle.

### Educational functionality

- Searchable glossary.
- Tooltips.
- Chapter progress.
- Bookmarks.
- Knowledge checks.
- Chapter quizzes.
- Overall completion.
- Keyboard navigation.
- Reduced-motion mode.
- Low-power mode.

### OSI/TCP-IP filter

Allow users to highlight the scene by protocol layer.

Show the relationship between OSI and TCP/IP models.

Do not incorrectly imply that every modern protocol maps perfectly to only one OSI layer.

# 12. EDUCATIONAL CONTENT ARCHITECTURE

Store educational content separately from components.

Location:

`/src/content`

Each learning step must support:

- Step ID.
- Chapter ID.
- Title.
- Short explanation.
- Simple explanation.
- Detailed explanation.
- Expert explanation.
- Technical terms.
- Real-world analogy.
- Common misconceptions.
- Related packets.
- Related devices.
- Related protocol fields.
- Quiz questions.
- References to relevant simulation events.

Use strongly typed content schemas.

The learner must be able to change explanation levels without restarting the simulation.

# 13. ARCHITECTURE AND PROJECT STRUCTURE

Use a modular and maintainable architecture.

Suggested structure:

```text
src/
├── app/
├── simulation/
│   ├── engine/
│   ├── clock/
│   ├── events/
│   ├── network/
│   ├── packets/
│   ├── protocols/
│   ├── routing/
│   ├── devices/
│   ├── scenarios/
│   └── tests/
│
├── scene/
│   ├── world/
│   ├── zones/
│   ├── nodes/
│   ├── devices/
│   ├── packets/
│   ├── cables/
│   ├── cameras/
│   ├── effects/
│   └── lighting/
│
├── ui/
│   ├── navigation/
│   ├── panels/
│   ├── bottom-sheet/
│   ├── timeline/
│   ├── packet-inspector/
│   ├── device-inspector/
│   ├── network-waterfall/
│   ├── glossary/
│   ├── quiz/
│   ├── security-lab/
│   └── what-if/
│
├── content/
├── store/
├── hooks/
├── assets/
├── types/
├── utils/
└── tests/
```

Use clean separation between:

- Simulation logic.
- Rendering logic.
- Educational content.
- UI state.
- Application state.
- Testing.

# 14. PERFORMANCE REQUIREMENTS

Target 60 FPS on reasonably capable mobile devices, but measure rather than assume.

Implement:

- Adaptive device pixel ratio.
- Maximum DPR of 2.
- Instanced meshes.
- Geometry reuse.
- Frustum culling.
- Level of detail.
- Lazy loading.
- Texture optimization.
- Efficient particle systems.
- Avoid per-frame React rerenders.
- useFrame and refs for animation.
- Demand rendering while paused where practical.
- FPS monitoring.
- Automatic quality reduction.
- Low-power mode.

Do not compromise technical accuracy for visual effects.

# 15. ACCESSIBILITY AND RELIABILITY

Implement:

- Keyboard navigation.
- Screen-reader-friendly narration.
- ARIA live regions.
- Reduced-motion support.
- High contrast text.
- Text descriptions for 3D scenes.
- Mobile accessibility.
- WebGL unavailable fallback.
- Loading progress.
- Error boundaries.
- Graceful handling of unsupported devices.

# 16. TESTING REQUIREMENTS

Use Vitest for simulation correctness.

Test at least:

- URL parsing.
- DNS encoding and decoding.
- TCP handshake.
- Sequence numbers.
- Acknowledgment numbers.
- TCP state transitions.
- IPv4 checksum.
- TCP checksum.
- TTL decrement.
- NAT translation.
- Ethernet address rewriting.
- Packet encapsulation.
- Packet decapsulation.
- TCP segmentation.
- Response reassembly.
- Cache HIT and MISS.
- Routing decisions.
- Packet loss and retransmission.
- Simulation determinism.
- What-if scenario changes.

Use Playwright for end-to-end tests.

Test these viewport sizes:

- 390 × 844.
- 1440 × 900.

Verify:

- Application loads.
- 3D canvas is not blank.
- Chapters can be navigated.
- Playback works.
- Timeline works.
- Explanation levels work.
- Packet inspection opens.
- Device inspection opens.
- What-if controls work.
- Mobile layout works.
- No critical console errors.

Save screenshots of important stages.

# 17. ACCURACY REQUIREMENTS

Technical correctness is more important than visual complexity.

Follow these rules:

1. Never invent networking behavior.
2. Distinguish real protocol specifications from simplified teaching models.
3. Explain when browser implementations differ.
4. Explain when operating system implementations differ.
5. Distinguish application data from transport headers.
6. Distinguish encryption from encoding and hashing.
7. Distinguish DNS resolution from TCP connection establishment.
8. Distinguish TCP from HTTP.
9. Distinguish TLS from HTTP.
10. Distinguish Wi-Fi encryption from HTTPS encryption.
11. Explain MAC address changes at routing boundaries.
12. Explain IP address changes caused by NAT.
13. Explain the difference between bandwidth, throughput and latency.
14. Explain the difference between TCP flow control and congestion control.
15. Explain the difference between a browser rendering engine and JavaScript engine.
16. Explain the difference between Node.js, V8 and libuv.
17. Explain the difference between HTTP/2 multiplexing and HTTP/3 transport behavior.
18. Never claim a simulated packet was captured from a real network.
19. Never claim synthetic encryption is cryptographically secure.
20. Clearly label illustrative timings and synthetic IP addresses.

Use standards-based terminology and reference relevant RFCs or official documentation in the learning content where practical.

# 18. IMPLEMENTATION WORKFLOW

Work milestone by milestone.

Do not attempt to generate the entire application as one giant unstructured component.

### Milestone 1 — Foundation

- Initialize project.
- Configure TypeScript.
- Configure Vite.
- Install dependencies.
- Establish architecture.
- Create basic interface.
- Verify initial build.

### Milestone 2 — Simulation engine

- Implement simulation clock.
- Implement event timeline.
- Implement network nodes.
- Implement links.
- Implement packet models.
- Implement deterministic event generation.
- Implement protocol structures.
- Write unit tests.

### Milestone 3 — 3D world

- Build zones.
- Create procedural assets.
- Implement network cables.
- Implement packet animation.
- Implement camera system.
- Implement device interaction.

### Milestone 4 — Educational chapters

- Implement all chapters.
- Add explanation levels.
- Add narration.
- Add glossary.
- Add common misconceptions.
- Add quizzes.

### Milestone 5 — Technical inspection

- Implement packet X-ray.
- Implement byte inspection.
- Implement hexadecimal dump.
- Implement per-hop comparison.
- Implement device cutaways.
- Connect everything to simulation state.

### Milestone 6 — User interface

- Desktop interface.
- Mobile interface.
- Timeline.
- Playback.
- Navigation.
- Explanation panel.
- Packet log.
- Minimap.

### Milestone 7 — Advanced laboratories

- What-if scenarios.
- Security lab.
- Network waterfall.
- Performance comparison.
- Error scenarios.

### Milestone 8 — Optimization and verification

- Performance optimization.
- Accessibility.
- Responsive testing.
- Unit testing.
- Playwright testing.
- Production build.
- Bug fixing.

Do not declare a milestone complete until its acceptance tests pass.

# 19. FINAL ACCEPTANCE CHECKLIST

The project is complete only when:

- [ ] All 18 chapters are implemented.
- [ ] Every listed concept is explained or explicitly identified as an intentional advanced extension.
- [ ] The complete URL journey is navigable.
- [ ] The simulation is deterministic.
- [ ] Packets travel through the 3D world.
- [ ] Packet X-ray works.
- [ ] Device cutaways work.
- [ ] Byte-level representations are inspectable.
- [ ] Protocol headers are accurate within the declared simulation scope.
- [ ] TCP and QUIC can be compared.
- [ ] TLS handshake is explained accurately.
- [ ] Backend execution is visualized.
- [ ] Browser rendering is visualized.
- [ ] What-if scenarios change simulation results.
- [ ] Network waterfall works.
- [ ] Desktop layout works.
- [ ] Mobile layout works.
- [ ] Accessibility features work.
- [ ] Unit tests pass.
- [ ] Playwright tests pass.
- [ ] Lint passes.
- [ ] Production build succeeds.
- [ ] No critical console errors.
- [ ] No missing assets.
- [ ] No placeholder components.
- [ ] No unfinished TODOs.

# 20. DOCUMENTATION AND DELIVERY

Create:

**README.md**
- Project overview.
- Technology stack.
- Installation.
- Running locally.
- Architecture.
- Simulation engine explanation.
- How to add chapters.
- How to add protocol implementations.
- How to add 3D devices.
- Testing.
- Deployment.

**CREDITS.md**
- External assets.
- Asset licenses.
- Third-party attribution.

**ARCHITECTURE.md**
- Application architecture.
- Simulation architecture.
- Event lifecycle.
- Packet data structures.
- Rendering architecture.
- State management.

**LIMITATIONS.md**
- Simplified protocol implementations.
- Synthetic network behavior.
- Browser implementation differences.
- Unsupported features.
- Known performance constraints.

At the end, provide:

1. What was implemented.
2. Which chapters are complete.
3. Which tests passed.
4. How to run the application.
5. How to build for production.
6. How to deploy to Vercel.
7. Any known limitations.

Do not falsely claim a feature or test works unless you actually verified it.

---

# FINAL INSTRUCTION

Build this as a complete interactive learning product, not a demonstration of Three.js.

The learner should be able to start with a simple question:

**"What happens when I type a URL and press Enter?"**

And progressively discover the complete engineering system behind that action.

Every animation should teach something.

Every device should have a purpose.

Every packet should have inspectable data.

Every protocol should have a technical explanation.

Every chapter should connect to the next.

The learner should be able to move from beginner understanding to advanced engineering-level understanding without leaving the application.

Prioritize technical accuracy, visual clarity, educational depth, maintainable architecture and functional completeness.

**Build the entire experience. Run it. Test it. Fix it. Deliver it.**