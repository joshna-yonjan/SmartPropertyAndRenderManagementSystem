const mongoose = require("mongoose");

// Driver messages can contain connection details. Report only known causes.
function connectionDiagnostic(error) {
  const servers = Array.from(error.reason?.servers?.values() || []);
  const failures = [error, ...servers.map(server => server.error)].filter(Boolean);
  const codes = failures.flatMap(e => [e.code, e.cause?.code, e.cause?.cause?.code]);
  if (codes.includes("ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR")) {
    return "TLS handshake rejected (ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR). Check Atlas IP Access List, cluster availability and network TLS filtering.";
  }
  if (failures.some(e => /auth.*fail|bad auth/i.test(e.message)) || codes.includes(18)) {
    return "Authentication failed. Check database user credentials and authSource in MONGO_URI.";
  }
  if (error.name === "MongoParseError" || codes.includes("ERR_INVALID_URL")) {
    return "Invalid MONGO_URI. Check connection string format and credential encoding.";
  }
  if (failures.some(e => /certificate|ssl|tls/i.test(e.message))) {
    return "TLS verification or handshake failed. Check certificates, network and system clock.";
  }
  const code = ["ENOTFOUND", "EAI_AGAIN", "ESERVFAIL", "ECONNREFUSED", "ETIMEDOUT", "ECONNRESET", "ENETUNREACH"].find(c => codes.includes(c));
  if (code) return code + ". Check DNS, network connectivity and Atlas IP Access List.";
  if (error.name === "MongooseServerSelectionError") return "No reachable MongoDB server. Check Atlas cluster status and network access.";
  return "Unexpected MongoDB connection failure.";
}

function logConnection(message) {
  console.info(`[MongoDB ${new Date().toISOString()}] ${message} (readyState=${mongoose.connection.readyState})`);
}

async function connectDB() {
  const db = mongoose.connection;
  let connectedBefore = false;
  db.on("connected", () => {
    logConnection(connectedBefore ? "Connection restored" : "Connected");
    connectedBefore = true;
  });
  db.on("disconnected", () => {
    if (connectedBefore) logConnection("Disconnected.");
  });
  db.on("error", error => {
    if (connectedBefore) logConnection(connectionDiagnostic(error));
  });
  await attemptConnection();
}

// Retry initial failures only. The driver handles outages after connection.
async function attemptConnection() {
  logConnection("Starting connection attempt");
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  } catch (error) {
    const count = error.reason?.servers?.size;
    const targets = Number.isInteger(count) ? ` Servers discovered: ${count}.` : "";
    logConnection(connectionDiagnostic(error) + targets + " Retrying in 30 seconds.");
    setTimeout(attemptConnection, 30000).unref();
  }
}

module.exports = connectDB;
