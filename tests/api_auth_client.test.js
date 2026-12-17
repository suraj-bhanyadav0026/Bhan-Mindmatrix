const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

/**
 * Compiles apps/web/src/lib/api.ts into a temporary directory
 * using the workspace TypeScript compiler so tests execute the actual client module.
 */
function loadApiClient() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhan-api-auth-'));
  const repoRoot = path.resolve(__dirname, '..');
  const srcFile = path.join(repoRoot, 'apps/web/src/lib/api.ts');
  const tscBin = path.join(repoRoot, 'node_modules/.bin/tsc');

  execFileSync(
    tscBin,
    [
      srcFile,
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
  const mod = require(target);
  return { mod, tmpDir };
}

function makeJsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 401 ? 'Unauthorized' : 'OK',
    async json() {
      return body;
    }
  };
}

async function runApiAuthTests() {
  const { mod, tmpDir } = loadApiClient();
  const originalFetch = globalThis.fetch;
  let passed = 0;

  try {
    const {
      api,
      getAccessToken,
      setAccessToken,
      getRefreshToken,
      setAuthTokens,
      clearAuthTokens,
      setOnSessionExpiredHandler
    } = mod;

    // 1. Unauthenticated request preserves credentials: 'include' and omits Authorization header
    {
      clearAuthTokens();
      const calls = [];
      globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        return makeJsonResponse(200, { success: true, data: { ok: true } });
      };

      const res = await api.get('/auth/me');
      assert.strictEqual(res.success, true);
      assert.strictEqual(calls.length, 1);
      assert.strictEqual(calls[0].init.credentials, 'include');
      assert.strictEqual(calls[0].init.headers['Content-Type'], 'application/json');
      assert.strictEqual(calls[0].init.headers['Authorization'], undefined);
      passed += 1;
      console.log('PASS [1/8] Unauthenticated request omits Bearer header and keeps credentials: include');
    }

    // 2. Bearer Authorization header is attached when accessToken is set in memory
    {
      clearAuthTokens();
      setAccessToken('jwt-access-abc');
      assert.strictEqual(getAccessToken(), 'jwt-access-abc');

      const calls = [];
      globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        return makeJsonResponse(200, { success: true, data: { id: 'u1' } });
      };

      const res = await api.post('/games/attempt', { questionId: 'q1' });
      assert.strictEqual(res.success, true);
      assert.strictEqual(calls[0].init.headers['Authorization'], 'Bearer jwt-access-abc');
      assert.strictEqual(calls[0].init.credentials, 'include');
      passed += 1;
      console.log('PASS [2/8] Bearer Authorization header attached from in-memory token');
    }

    // 3. Clearing tokens (logout path) removes Authorization header immediately
    {
      setAuthTokens({ accessToken: 'jwt-access-abc', refreshToken: 'jwt-refresh-xyz' });
      clearAuthTokens();
      assert.strictEqual(getAccessToken(), null);
      assert.strictEqual(getRefreshToken(), null);

      const calls = [];
      globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        return makeJsonResponse(200, { success: true });
      };

      await api.post('/auth/logout', {});
      assert.strictEqual(calls[0].init.headers['Authorization'], undefined);
      passed += 1;
      console.log('PASS [3/8] clearAuthTokens removes in-memory tokens and Authorization header');
    }

    // 4. Caller-provided Authorization header is not overwritten
    {
      clearAuthTokens();
      setAccessToken('default-token');
      const calls = [];
      globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        return makeJsonResponse(200, { success: true });
      };

      await api.request('/custom-check', {
        method: 'GET',
        headers: { authorization: 'Bearer caller-override' }
      });
      assert.strictEqual(calls[0].init.headers['authorization'], 'Bearer caller-override');
      assert.strictEqual(calls[0].init.headers['Authorization'], undefined);
      clearAuthTokens();
      passed += 1;
      console.log('PASS [4/8] Caller-provided Authorization header (case-insensitive) is preserved');
    }

    // 5. Expired access token triggers /auth/refresh rotation and single retry with new Bearer token
    {
      clearAuthTokens();
      setAuthTokens({ accessToken: 'expired-access', refreshToken: 'refresh-v1' });

      const calls = [];
      let protectedAttempt = 0;
      globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        if (url.endsWith('/auth/refresh')) {
          assert.strictEqual(JSON.parse(init.body).refreshToken, 'refresh-v1');
          assert.strictEqual(init.credentials, 'include');
          return makeJsonResponse(200, {
            success: true,
            data: { accessToken: 'fresh-access-v2', refreshToken: 'refresh-v2' }
          });
        }
        protectedAttempt += 1;
        if (protectedAttempt === 1) {
          assert.strictEqual(init.headers['Authorization'], 'Bearer expired-access');
          return makeJsonResponse(401, {
            success: false,
            error: { code: 'INVALID_TOKEN', message: 'Expired' }
          });
        }
        assert.strictEqual(init.headers['Authorization'], 'Bearer fresh-access-v2');
        return makeJsonResponse(200, { success: true, data: { xp: 120 } });
      };

      const res = await api.get('/student/dashboard');
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.data.xp, 120);
      assert.strictEqual(getAccessToken(), 'fresh-access-v2');
      assert.strictEqual(getRefreshToken(), 'refresh-v2');
      assert.strictEqual(calls.filter(c => c.url.endsWith('/auth/refresh')).length, 1);
      passed += 1;
      console.log('PASS [5/8] 401 rotates in-memory refresh token and retries with new Bearer token');
    }

    // 6. Concurrent 401 responses share a single-flight /auth/refresh request
    {
      clearAuthTokens();
      setAuthTokens({ accessToken: 'stale-access', refreshToken: 'refresh-concurrent-1' });

      let refreshCalls = 0;
      globalThis.fetch = async (url, init) => {
        if (url.endsWith('/auth/refresh')) {
          refreshCalls += 1;
          await new Promise(resolve => setTimeout(resolve, 15));
          return makeJsonResponse(200, {
            success: true,
            data: { accessToken: 'concurrent-access-2', refreshToken: 'refresh-concurrent-2' }
          });
        }
        if (init.headers['Authorization'] === 'Bearer stale-access') {
          return makeJsonResponse(401, { success: false, error: { code: 'INVALID_TOKEN', message: 'Expired' } });
        }
        assert.strictEqual(init.headers['Authorization'], 'Bearer concurrent-access-2');
        return makeJsonResponse(200, { success: true, data: { endpoint: url } });
      };

      const [r1, r2, r3] = await Promise.all([
        api.get('/student/dashboard'),
        api.get('/student/worlds'),
        api.get('/student/missions')
      ]);
      assert.strictEqual(r1.success, true);
      assert.strictEqual(r2.success, true);
      assert.strictEqual(r3.success, true);
      assert.strictEqual(refreshCalls, 1);
      passed += 1;
      console.log('PASS [6/8] Concurrent 401s deduplicate into a single /auth/refresh call');
    }

    // 7. Failed refresh clears tokens and notifies session-expired handler
    {
      clearAuthTokens();
      setAuthTokens({ accessToken: 'stale-access', refreshToken: 'revoked-refresh' });
      let expiredNotified = 0;
      setOnSessionExpiredHandler(() => {
        expiredNotified += 1;
      });

      globalThis.fetch = async (url) => {
        if (url.endsWith('/auth/refresh')) {
          return makeJsonResponse(403, {
            success: false,
            error: { code: 'SECURITY_ALERT', message: 'Token reuse detected' }
          });
        }
        return makeJsonResponse(401, {
          success: false,
          error: { code: 'INVALID_TOKEN', message: 'Expired' }
        });
      };

      const res = await api.get('/student/dashboard');
      assert.strictEqual(res.success, false);
      assert.strictEqual(res.statusCode, 401);
      assert.strictEqual(getAccessToken(), null);
      assert.strictEqual(getRefreshToken(), null);
      assert.strictEqual(expiredNotified, 1);
      setOnSessionExpiredHandler(null);
      passed += 1;
      console.log('PASS [7/8] Failed refresh clears in-memory tokens and triggers expiry handler');
    }

    // 8. Auth endpoints (/auth/login) returning 401 never trigger refresh recursion
    {
      clearAuthTokens();
      setAuthTokens({ accessToken: null, refreshToken: 'existing-refresh' });
      let refreshCount = 0;
      globalThis.fetch = async (url) => {
        if (url.endsWith('/auth/refresh')) {
          refreshCount += 1;
        }
        return makeJsonResponse(401, {
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials.' }
        });
      };

      const res = await api.post('/auth/login', { email: 'a@b.c', password: 'wrong' });
      assert.strictEqual(res.success, false);
      assert.strictEqual(res.error.code, 'INVALID_CREDENTIALS');
      assert.strictEqual(refreshCount, 0);
      clearAuthTokens();
      passed += 1;
      console.log('PASS [8/8] Auth endpoint 401 responses skip refresh retry loop');
    }

    console.log(`\nALL API AUTH CLIENT TESTS PASSED (${passed}/8)`);
  } finally {
    globalThis.fetch = originalFetch;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runApiAuthTests().catch(err => {
  console.error('API AUTH CLIENT TEST FAILURE:', err);
  process.exit(1);
});
