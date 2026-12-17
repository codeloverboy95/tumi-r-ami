import { SETTINGS } from '../../data/settings.js';

const RETRY_MS = 2500;
const PING_MS = 2000;       // heartbeat so a vanished partner is noticed
const DEAD_MS = 8000;       // no message for this long = partner is gone
const JOIN_TIMEOUT_MS = 9000;

// Two-player link over the free PeerJS signaling server (WebRTC, no game server).
// The first person to use a room code becomes the host, the second joins the host,
// and a third person is turned away while two are connected.
export function createNet(room) {
  const PeerClass = window.Peer || window.peerjs?.Peer;
  const hostId = SETTINGS.roomPrefix + room;
  const options = {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:global.stun.twilio.com:3478' },
        ...SETTINGS.iceServers,
      ],
    },
  };

  let peer = null;
  let conn = null;     // the one live partner connection
  let host = false;
  let lastSeen = 0;
  let gen = 0;         // bumps on every new attempt so old callbacks can be ignored
  let retryTimer = 0;
  let joinTimer = 0;

  const net = {
    onStatus() {},
    onConnect() {},
    onDisconnect() {},
    onMessage() {},
    get connected() { return conn !== null; },
    get isHost() { return host; },
    send(message) {
      if (conn && conn.open) conn.send(message);
    },
    start() {
      if (!PeerClass) return net.onStatus('Could not load the network library (check internet)');
      attempt();
    },
  };

  function closePeer() {
    clearTimeout(joinTimer);
    const old = peer;
    peer = null;
    conn = null;
    if (old) {
      try { old.destroy(); } catch { /* already closed */ }
    }
  }

  function retry(ms) {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(attempt, ms);
  }

  // Step 1: try to take the room id. The first person to arrive becomes the host.
  function attempt() {
    const id = ++gen;
    closePeer();
    host = false;
    net.onStatus('Connecting…');
    const p = new PeerClass(hostId, options);
    peer = p;
    p.on('open', () => {
      if (id !== gen) return;
      host = true;
      net.onStatus(`Waiting for partner · code ${room}`);
    });
    p.on('connection', (c) => { if (id === gen) listen(c, id); });
    p.on('disconnected', () => { if (id === gen && host && !conn) retry(1000); });
    p.on('error', (error) => {
      if (id !== gen) return;
      if (error.type === 'unavailable-id') join(); // the room already has a host
      else { net.onStatus('Connection problem · retrying…'); retry(RETRY_MS); }
    });
  }

  // Step 2: the room has a host, so join it.
  function join() {
    const id = ++gen;
    closePeer();
    net.onStatus('Joining…');
    const p = new PeerClass(options);
    peer = p;
    p.on('open', () => {
      if (id !== gen) return;
      bind(p.connect(hostId, { reliable: true, serialization: 'json' }), id);
      joinTimer = setTimeout(() => { if (id === gen && !conn) retry(500); }, JOIN_TIMEOUT_MS);
    });
    p.on('error', (error) => {
      if (id !== gen) return;
      // peer-unavailable = the host left meanwhile, so try to become host ourselves
      retry(error.type === 'peer-unavailable' ? 500 : RETRY_MS);
    });
  }

  // Host side: someone connected to us
  function listen(c, id) {
    c.on('open', () => {
      if (id !== gen) return c.close();
      if (conn) { // two people are already here
        c.send({ t: 'full' });
        setTimeout(() => c.close(), 300);
        return;
      }
      conn = c;
      lastSeen = performance.now();
      watch(c, id);
      c.send({ t: 'ok' });
      net.onConnect(true);
    });
  }

  // Guest side: wait for the host to say ok (or full)
  function bind(c, id) {
    c.on('data', (message) => {
      if (id !== gen || !message) return;
      if (message.t === 'full') {
        clearTimeout(joinTimer);
        net.onStatus('Room is full · retrying…');
        retry(5000);
      } else if (message.t === 'ok' && !conn) {
        clearTimeout(joinTimer);
        conn = c;
        lastSeen = performance.now();
        watch(c, id);
        net.onConnect(false);
      }
    });
  }

  // Both sides: listen to an accepted connection
  function watch(c, id) {
    c.on('data', (message) => {
      if (id !== gen || c !== conn || !message) return;
      lastSeen = performance.now();
      if (message.t !== 'p') net.onMessage(message); // 'p' is only a heartbeat
    });
    c.on('close', () => lost(c, id));
    c.on('error', () => lost(c, id));
  }

  function lost(c, id) {
    if (id !== gen || c !== conn) return;
    conn = null;
    net.onDisconnect();
    if (host) net.onStatus(`Waiting for partner · code ${room}`);
    else retry(800); // the host may have left: try to become host or rejoin
  }

  setInterval(() => {
    if (!conn) return;
    const c = conn;
    try { c.send({ t: 'p' }); } catch { /* connection is closing */ }
    if (performance.now() - lastSeen > DEAD_MS) {
      try { c.close(); } catch { /* already closed */ }
      lost(c, gen);
    }
  }, PING_MS);

  // Free the room id quickly when the page closes
  window.addEventListener('pagehide', closePeer);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) { net.onDisconnect(); attempt(); }
  });

  return net;
}