const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { execFileSync, spawn } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const nextConfigPath = path.join(repoRoot, 'apps/web/next.config.js');
const apiTsPath = path.join(repoRoot, 'apps/web/src/lib/api.ts');

function loadNextConfigWithEnv(envOverrides) {
  const savedEnv = {};
  const keys = ['NODE_ENV', 'NEXT_PUBLIC_API_URL', 'BACKEND_API_ORIGIN'];
  for (const key of keys) {
    savedEnv[key] = process.env[key];
    if (envOverrides[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = envOverrides[key];
    }
  }

  delete require.cache[require.resolve(nextConfigPath)];
  try {
    return require(nextConfigPath);
  } finally {
    delete require.cache[require.resolve(nextConfigPath)];
    for (const key of keys) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
  }
}

async function getSecurityHeaderMap(config) {
  const entries = await config.headers();
  assert.strictEqual(entries.length > 0, true);
  const map = {};
  for (const header of entries[0].headers) {
    map[header.key] = header.value;
  }
  return map;
}

function compileApiWithEnv(nextPublicApiUrl) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhan-proxy-api-'));
  const tscBin = path.join(repoRoot, 'node_modules/.bin/tsc');

  execFileSync(
    tscBin,
    [
      apiTsPath,
      '--outDir', tmpDir,
      '--module', 'commonjs',
      '--target', 'ES2022',
      '--moduleResolution', 'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--strict'
    ],
    { cwd: repoRoot, stdio: 'pipe' }
  );

  const directPath = path.join(tmpDir, 'api.js');
  const nestedPath = path.join(tmpDir, 'apps/web/src/lib/api.js');
  const target = fs.existsSync(directPath) ? directPath : nestedPath;

  const prevUrl = process.env.NEXT_PUBLIC_API_URL;
  process.env.NEXT_PUBLIC_API_URL = nextPublicApiUrl;
  delete require.cache[require.resolve(target)];
  const mod = require(target);

  return {
    mod,
    cleanup() {
      delete require.cache[require.resolve(target)];
      if (prevUrl === undefined) {
        delete process.env.NEXT_PUBLIC_API_URL;
      } else {
        process.env.NEXT_PUBLIC_API_URL = prevUrl;
      }
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
}

async function runConfigAndClientTests() {
  let passed = 0;

  // 1. Vercel production proxy config: relative /api/v1 + HTTPS BACKEND_API_ORIGIN
  {
    const config = loadNextConfigWithEnv({
      NODE_ENV: 'production',
      NEXT_PUBLIC_API_URL: '/api/v1',
      BACKEND_API_ORIGIN: 'https://bhan-mindmatrix-api.onrender.com/'
    });

    const rewrites = await config.rewrites();
    assert.deepStrictEqual(rewrites, [
      {
        source: '/api/v1/:path*',
        destination: 'https://bhan-mindmatrix-api.onrender.com/api/v1/:path*'
      }
    ]);
    assert.strictEqual(config.env.BACKEND_API_ORIGIN, undefined);

    const headers = await getSecurityHeaderMap(config);
    const csp = headers['Content-Security-Policy'];
    assert.ok(csp.includes("connect-src 'self';"), `Expected strict connect-src 'self', got: ${csp}`);
    assert.ok(!csp.includes('localhost'), `Unexpected localhost in production CSP: ${csp}`);
    assert.ok(!csp.includes('127.0.0.1'), `Unexpected 127.0.0.1 in production CSP: ${csp}`);
    assert.ok(!csp.includes('onrender.com'), `Backend origin should not appear in browser CSP: ${csp}`);
    assert.ok(csp.includes('upgrade-insecure-requests'), `Expected upgrade-insecure-requests in prod CSP: ${csp}`);
    assert.strictEqual(
      headers['Strict-Transport-Security'],
      'max-age=31536000; includeSubDomains'
    );
    passed += 1;
    console.log('PASS [1/5] Vercel production proxy config sets rewrites, strict CSP connect-src, and HSTS');
  }

  // 2. Local development mode preserves localhost API access without rewrites or HSTS
  {
    const config = loadNextConfigWithEnv({
      NODE_ENV: 'development',
      NEXT_PUBLIC_API_URL: 'http://localhost:5001/api/v1',
      BACKEND_API_ORIGIN: ''
    });

    const rewrites = await config.rewrites();
    assert.deepStrictEqual(rewrites, []);

    const headers = await getSecurityHeaderMap(config);
    const csp = headers['Content-Security-Policy'];
    assert.ok(csp.includes("connect-src 'self' http://localhost:5001 http://localhost:* http://127.0.0.1:*"));
    assert.strictEqual(headers['Strict-Transport-Security'], undefined);
    assert.ok(!csp.includes('upgrade-insecure-requests'));
    passed += 1;
    console.log('PASS [2/5] Local development config preserves localhost direct mode cleanly');
  }

  // 3. Local production-style proxy build (http://127.0.0.1 backend) omits localhost from connect-src & avoids HTTPS upgrade on HTTP
  {
    const config = loadNextConfigWithEnv({
      NODE_ENV: 'production',
      NEXT_PUBLIC_API_URL: '/api/v1',
      BACKEND_API_ORIGIN: 'http://127.0.0.1:5059'
    });

    const rewrites = await config.rewrites();
    assert.strictEqual(rewrites[0].destination, 'http://127.0.0.1:5059/api/v1/:path*');

    const headers = await getSecurityHeaderMap(config);
    const csp = headers['Content-Security-Policy'];
    assert.ok(csp.includes("connect-src 'self';"));
    assert.ok(!csp.includes('localhost'));
    assert.strictEqual(headers['Strict-Transport-Security'], undefined);
    passed += 1;
    console.log('PASS [3/5] Local production proxy target excludes localhost from connect-src');
  }

  // 4. Malformed BACKEND_API_ORIGIN fails fast
  {
    assert.throws(() => {
      loadNextConfigWithEnv({
        NODE_ENV: 'production',
        NEXT_PUBLIC_API_URL: '/api/v1',
        BACKEND_API_ORIGIN: 'ftp://invalid-backend.example.com'
      });
    }, /Invalid BACKEND_API_ORIGIN protocol/);
    passed += 1;
    console.log('PASS [4/5] Invalid BACKEND_API_ORIGIN fails fast with explicit error');
  }

  // 5. Compiled frontend api client resolves relative /api/v1/ with trailing slash normalization
  {
    const { mod, cleanup } = compileApiWithEnv('/api/v1/');
    const origFetch = globalThis.fetch;
    try {
      const calls = [];
      globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        return {
          ok: true,
          status: 200,
          statusText: 'OK',
          async json() {
            return { success: true, data: { ok: true } };
          }
        };
      };

      mod.setAccessToken('proxy-bearer-token');
      await mod.api.get('/auth/me');
      assert.strictEqual(calls[0].url, '/api/v1/auth/me');
      assert.strictEqual(calls[0].init.credentials, 'include');
      assert.strictEqual(calls[0].init.headers['Authorization'], 'Bearer proxy-bearer-token');
      mod.clearAuthTokens();
      passed += 1;
      console.log('PASS [5/5] Frontend API client routes to same-origin /api/v1 with Bearer + credentials');
    } finally {
      globalThis.fetch = origFetch;
      cleanup();
    }
  }

  return passed;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = http.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

function startMockAuthBackend(port) {
  const validCookies = new Set();
  const validBearers = new Set();
  const validRefresh = new Set();

  function parseBody(req) {
    return new Promise(resolve => {
      let data = '';
      req.on('data', chunk => {
        data += chunk;
      });
      req.on('end', () => {
        try {
          resolve(data ? JSON.parse(data) : {});
        } catch {
          resolve({});
        }
      });
    });
  }

  function extractCookie(req, name) {
    const raw = req.headers.cookie || '';
    for (const part of raw.split(';')) {
      const [k, ...rest] = part.trim().split('=');
      if (k === name) return rest.join('=');
    }
    return null;
  }

  const server = http.createServer(async (req, res) => {
    const urlPath = (req.url || '').split('?')[0];
    const body = req.method === 'POST' || req.method === 'PUT' ? await parseBody(req) : {};

    res.setHeader('Content-Type', 'application/json');

    if (urlPath === '/api/v1/health' && req.method === 'GET') {
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, status: 'ok' }));
      return;
    }

    if (urlPath === '/api/v1/auth/register' && req.method === 'POST') {
      const cookieVal = 'reg-cookie-token';
      const bearerVal = 'reg-bearer-token';
      const refreshVal = 'reg-refresh-token';
      validCookies.add(cookieVal);
      validBearers.add(bearerVal);
      validRefresh.add(refreshVal);
      res.setHeader('Set-Cookie', `bhan_access_token=${cookieVal}; Path=/; HttpOnly; SameSite=Lax`);
      res.writeHead(201);
      res.end(JSON.stringify({
        success: true,
        data: {
          user: { id: 'u-reg', email: body.email, role: 'student', status: 'active' },
          accessToken: bearerVal,
          refreshToken: refreshVal
        }
      }));
      return;
    }

    if (urlPath === '/api/v1/auth/login' && req.method === 'POST') {
      const cookieVal = 'login-cookie-1';
      const bearerVal = 'login-bearer-1';
      const refreshVal = 'login-refresh-1';
      validCookies.add(cookieVal);
      validBearers.add(bearerVal);
      validRefresh.add(refreshVal);
      res.setHeader('Set-Cookie', `bhan_access_token=${cookieVal}; Path=/; HttpOnly; SameSite=Lax`);
      res.writeHead(200);
      res.end(JSON.stringify({
        success: true,
        data: {
          user: { id: 'u-1', email: body.email, role: 'student', status: 'active' },
          accessToken: bearerVal,
          refreshToken: refreshVal
        }
      }));
      return;
    }

    if (urlPath === '/api/v1/auth/refresh' && req.method === 'POST') {
      if (!body.refreshToken || !validRefresh.has(body.refreshToken)) {
        res.writeHead(401);
        res.end(JSON.stringify({ success: false, error: { code: 'INVALID_REFRESH_TOKEN', message: 'Invalid' } }));
        return;
      }
      validRefresh.delete(body.refreshToken);
      const newCookie = 'login-cookie-2';
      const newBearer = 'login-bearer-2';
      const newRefresh = 'login-refresh-2';
      validCookies.add(newCookie);
      validBearers.add(newBearer);
      validRefresh.add(newRefresh);
      res.setHeader('Set-Cookie', `bhan_access_token=${newCookie}; Path=/; HttpOnly; SameSite=Lax`);
      res.writeHead(200);
      res.end(JSON.stringify({
        success: true,
        data: { accessToken: newBearer, refreshToken: newRefresh }
      }));
      return;
    }

    if (urlPath === '/api/v1/auth/logout' && req.method === 'POST') {
      const cookieVal = extractCookie(req, 'bhan_access_token');
      if (cookieVal) validCookies.delete(cookieVal);
      if (body.refreshToken) validRefresh.delete(body.refreshToken);
      res.setHeader('Set-Cookie', 'bhan_access_token=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: 'Logged out' }));
      return;
    }

    if (urlPath === '/api/v1/auth/me' && req.method === 'GET') {
      const authHeader = req.headers.authorization || '';
      const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      const cookieVal = extractCookie(req, 'bhan_access_token');

      if ((bearer && validBearers.has(bearer)) || (cookieVal && validCookies.has(cookieVal))) {
        res.writeHead(200);
        res.end(JSON.stringify({
          success: true,
          data: {
            user: { id: 'u-1', role: 'student', status: 'active' },
            authMode: bearer ? 'bearer' : 'cookie'
          }
        }));
        return;
      }

      res.writeHead(401);
      res.end(JSON.stringify({ success: false, error: { code: 'UNAUTHORIZED', message: 'No valid token' } }));
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } }));
  });

  return new Promise(resolve => {
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function updateCookieJar(jar, setCookieHeaders) {
  if (!Array.isArray(setCookieHeaders)) return;
  for (const header of setCookieHeaders) {
    const [pair] = header.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const name = pair.slice(0, eqIdx).trim();
    const val = pair.slice(eqIdx + 1).trim();
    if (!val || /max-age=0/i.test(header)) {
      delete jar[name];
    } else {
      jar[name] = val;
    }
  }
}

function formatCookieHeader(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

async function runLiveProxyTest() {
  const mockPort = await getFreePort();
  const nextPort = await getFreePort();
  const backendOrigin = `http://127.0.0.1:${mockPort}`;
  const webEnv = {
    ...process.env,
    NODE_ENV: 'production',
    NEXT_PUBLIC_API_URL: '/api/v1',
    BACKEND_API_ORIGIN: backendOrigin
  };

  const mockServer = await startMockAuthBackend(mockPort);
  let nextProc = null;

  try {
    console.log(`\n[LIVE PROXY] Building @bhan-mindmatrix/web with BACKEND_API_ORIGIN=${backendOrigin}...`);
    execFileSync('npm', ['run', 'build', '--workspace=@bhan-mindmatrix/web'], {
      cwd: repoRoot,
      env: webEnv,
      stdio: 'pipe'
    });

    const nextBin = path.join(repoRoot, 'node_modules/.bin/next');
    nextProc = spawn(nextBin, ['start', '-p', String(nextPort), '-H', '127.0.0.1'], {
      cwd: path.join(repoRoot, 'apps/web'),
      env: webEnv,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    const baseUrl = `http://127.0.0.1:${nextPort}`;
    // Wait for Next.js server readiness
    for (let i = 0; i < 40; i++) {
      try {
        const probe = await fetch(`${baseUrl}/login`);
        if (probe.ok) break;
      } catch {
        // Retry until ready
      }
      await new Promise(r => setTimeout(r, 250));
    }

    // Check /login CSP and ensure BACKEND_API_ORIGIN never leaks into HTML
    const pageRes = await fetch(`${baseUrl}/login`);
    assert.strictEqual(pageRes.status, 200);
    const pageHtml = await pageRes.text();
    assert.ok(!pageHtml.includes(backendOrigin), 'Server-only BACKEND_API_ORIGIN leaked into HTML');
    const csp = pageRes.headers.get('content-security-policy') || '';
    assert.ok(csp.includes("connect-src 'self';"), `Unexpected CSP connect-src: ${csp}`);
    assert.ok(!csp.includes('localhost'), `Unexpected localhost in CSP: ${csp}`);

    const cookieJar = {};

    // Proxy registration + first-party cookie
    const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student.proxy@example.com' })
    });
    assert.strictEqual(regRes.status, 201);
    updateCookieJar(cookieJar, regRes.headers.getSetCookie ? regRes.headers.getSetCookie() : []);
    assert.strictEqual(cookieJar['bhan_access_token'], 'reg-cookie-token');

    // Proxy login + first-party cookie
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student.proxy@example.com' })
    });
    assert.strictEqual(loginRes.status, 200);
    const loginJson = await loginRes.json();
    updateCookieJar(cookieJar, loginRes.headers.getSetCookie ? loginRes.headers.getSetCookie() : []);
    assert.strictEqual(cookieJar['bhan_access_token'], 'login-cookie-1');

    // Simulate page reload (in-memory Bearer wiped; only first-party cookie present)
    const reloadRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: formatCookieHeader(cookieJar) }
    });
    assert.strictEqual(reloadRes.status, 200);
    const reloadJson = await reloadRes.json();
    assert.strictEqual(reloadJson.data.authMode, 'cookie');

    // Bearer auth through proxy (without cookie)
    const bearerRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${loginJson.data.accessToken}` }
    });
    assert.strictEqual(bearerRes.status, 200);
    const bearerJson = await bearerRes.json();
    assert.strictEqual(bearerJson.data.authMode, 'bearer');

    // Refresh token rotation through proxy updates cookie
    const refreshRes = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: loginJson.data.refreshToken })
    });
    assert.strictEqual(refreshRes.status, 200);
    const refreshJson = await refreshRes.json();
    updateCookieJar(cookieJar, refreshRes.headers.getSetCookie ? refreshRes.headers.getSetCookie() : []);
    assert.strictEqual(cookieJar['bhan_access_token'], 'login-cookie-2');
    assert.strictEqual(refreshJson.data.accessToken, 'login-bearer-2');

    // Logout clears first-party cookie and invalidates cookie-based reload
    const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: formatCookieHeader(cookieJar)
      },
      body: JSON.stringify({ refreshToken: refreshJson.data.refreshToken })
    });
    assert.strictEqual(logoutRes.status, 200);
    updateCookieJar(cookieJar, logoutRes.headers.getSetCookie ? logoutRes.headers.getSetCookie() : []);
    assert.strictEqual(cookieJar['bhan_access_token'], undefined);

    const afterLogoutRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: formatCookieHeader(cookieJar) }
    });
    assert.strictEqual(afterLogoutRes.status, 401);

    console.log('PASS [LIVE] Registration, Login, Reload (HttpOnly cookie), Bearer, Refresh, and Logout verified through Next.js rewrite proxy');
  } finally {
    if (nextProc) {
      nextProc.kill('SIGTERM');
    }
    await new Promise(resolve => mockServer.close(resolve));
  }
}

async function main() {
  const passed = await runConfigAndClientTests();
  if (process.env.RUN_LIVE_NEXT_PROXY === '1') {
    await runLiveProxyTest();
  }
  console.log(`\nVERCEL PROXY & AUTH TESTS PASSED (${passed}/5 unit${process.env.RUN_LIVE_NEXT_PROXY === '1' ? ' + live Next.js proxy E2E' : ''})`);
}

main().catch(err => {
  console.error('VERCEL PROXY AUTH TEST FAILURE:', err);
  process.exit(1);
});
