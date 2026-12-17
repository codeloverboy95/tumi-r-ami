// All tunable numbers live here.
export const SETTINGS = {
  maxPixelRatio: 1.5,      // lower = cooler phone
  maxFps: 45,
  islandRadius: 12,
  moveSpeed: 4.5,
  turnSpeed: 12,
  cameraDistance: 7,
  dragSensitivity: 0.005,
  bondNearDistance: 4,     // bond grows slowly while closer than this
  bondPerSecond: 0.15,     // passive growth per second
  showRanges: true,        // soft rings on the ground showing interaction ranges
  debug: true,             // keys: B = bond +20, R = reset bond (set false before publishing)

  // Entry
  passwordOn: false,       // true = the start screen asks for the password
  password: '641042',      // your 6 digit password

  // Multiplayer
  roomCode: 'ourplace',        // both players join this room (letters and numbers only)
  roomPrefix: 'tumirami-duo-', // keeps room ids unique to this game on the free PeerJS server
  netSendRate: 15,             // position updates per second
  iceServers: [],              // extra TURN servers if some networks cannot connect, e.g.
                               // { urls: 'turn:example.com:3478', username: 'user', credential: 'pass' }
};