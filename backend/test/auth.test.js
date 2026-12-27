const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { once } = require("node:events");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../index");
const User = require("../models/User");

test("authentication and current database permissions", async t => {
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  const records = [];
  let offline = false;
  let collision = false;
  t.mock.method(User.collection, "findOne", async (filter, options) => {
    if (offline) throw new Error("private database error");
    const row = records.find(r => filter.email ? r.email === filter.email : r._id.equals(filter._id));
    if (!row) return null;
    const copy = { ...row };
    if (options.projection?.password === 0) delete copy.password;
    return copy;
  });
  t.mock.method(User.collection, "insertOne", async row => {
    if (collision) throw Object.assign(new Error("duplicate"), { code: 11000 });
    records.push(row);
    return { acknowledged: true, insertedId: row._id };
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/auth/";
  const password = randomBytes(18).toString("hex");
  const credentials = { email: "Test@Example.test", password };
  const registration = { ...credentials, name: "Test User" };

  async function request(path, status, body, authorization) {
    const response = await fetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", ...(authorization && { authorization }) },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
    assert.equal(response.status, status, path);
    const result = await response.json();
    assert.doesNotMatch(JSON.stringify(result), /\$2[aby]\$|private database error|"password":/);
    assert(!JSON.stringify(result).includes(password));
    return result;
  }

  await request("register", 400, "{");
  for (const patch of [{ email: {} }, { name: " " }, { password: "short" }, { password: "é".repeat(37) }]) {
    await request("register", 400, { ...registration, ...patch });
  }
  await request("register", 403, { ...registration, role: "admin" });
  const { user } = await request("register", 201, { ...registration, isVerified: true, status: "disabled" });
  assert.equal(user.role, "tenant");
  assert.equal(user.email, "test@example.test");
  const row = records[0];
  assert.equal(row.isVerified, false);
  assert.equal(row.status, "active");
  assert.equal(bcrypt.getRounds(row.password), 12);
  assert(await bcrypt.compare(password, row.password));
  assert(!JSON.stringify(User.hydrate(row)).includes(row.password));
  await request("register", 409, { ...registration, email: user.email });
  const owner = { ...registration, role: "owner", email: "owner@example.test" };
  collision = true;
  await request("register", 409, owner);
  collision = false;
  assert.equal((await request("register", 201, owner)).user.role, "owner");

  await request("login", 400, { ...credentials, password: {} });
  await request("login", 401, { ...credentials, password: "incorrect" });
  await request("login", 401, { ...credentials, email: "unknown@example.test" });
  const { token } = await request("login", 200, { ...credentials, role: "admin" });
  const claims = jwt.verify(token, process.env.JWT_SECRET);
  assert.equal(claims.exp - claims.iat, 86400);
  const bearer = "Bearer " + token;
  const get = (path, code, header) => request(path, code, undefined, header);
  const sign = (payload, options) => "Bearer " + jwt.sign(payload, process.env.JWT_SECRET, options);
  for (const header of [undefined, "Basic invalid", "Bearer invalid", bearer + " extra",
    sign({ id: user.id }), sign({ id: "bad" }, { expiresIn: 60 }),
    sign({ id: user.id }, { algorithm: "HS384", expiresIn: 60 }),
    "Bearer " + jwt.sign({ id: user.id }, randomBytes(32), { expiresIn: 60 })]) {
    await get("me", 401, header);
  }
  assert.equal((await get("me", 401, sign({ id: user.id }, { expiresIn: -1 }))).message, "Token expired");
  await get("admin", 403, sign({ id: user.id, role: "admin" }, { expiresIn: 60 }));
  delete row.status; // Legacy accounts predate the status field.
  assert.deepEqual((await get("me", 200, bearer)).user, user);
  const roles = ["tenant", "owner", "admin"];
  for (const path of roles) await get(path, 401);
  for (const role of roles) {
    row.role = role;
    for (const path of roles) await get(path, role === path ? 200 : 403, bearer);
  }
  for (const status of ["suspended", "disabled"]) {
    row.status = status;
    await get("admin", 403, bearer);
    await get("me", 403, bearer);
    await request("login", 403, credentials);
  }
  offline = true;
  await get("me", 500, bearer);
  offline = false;
  records.shift();
  await get("me", 401, bearer);
  for (let n = 0; n < 5; n++) await request("login", 401, credentials);
  await request("login", 429, credentials);
});
