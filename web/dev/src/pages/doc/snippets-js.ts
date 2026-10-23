// Code that customers copy and paste (React JavaScript). Each block is a string.

export const idlinkCode = `// src/idlink.js
export const IDLINK = {
  authorizeUrl: 'https://api.idlink.duckdns.org/oauth2/authorize',
  tokenUrl: 'https://api.idlink.duckdns.org/auth/token',
  meUrl: 'https://api.idlink.duckdns.org/users/me',
  clientId: 'YOUR_CLIENT_ID',
  // Must match the Redirect URI registered in step 2
  redirectUri: window.location.origin + '/callback',
};

// ---------- PKCE helpers ----------
function base64url(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
}

function randomString(len) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return base64url(bytes).slice(0, len);
}

async function sha256(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
}

// ---------- Step 1: redirect to IDLink ----------
export async function login() {
  const verifier = randomString(64);
  const challenge = base64url(await sha256(verifier));
  const state = randomString(16);

  sessionStorage.setItem('pkce', JSON.stringify({ verifier, state }));

  window.location.href =
    \`\${IDLINK.authorizeUrl}?client_id=\${encodeURIComponent(IDLINK.clientId)}\` +
    \`&redirect_uri=\${encodeURIComponent(IDLINK.redirectUri)}\` +
    \`&state=\${state}&code_challenge=\${challenge}&code_challenge_method=S256\`;
}

// ---------- Step 2: exchange the code for tokens ----------
export async function handleCallback(params) {
  const error = params.get('error');
  if (error) {
    throw new Error(params.get('error_description') || error);
  }

  const code = params.get('code');
  const stored = JSON.parse(sessionStorage.getItem('pkce') || 'null');

  if (!code || !stored) {
    throw new Error('PKCE data not found. Please restart the login.');
  }
  if (params.get('state') !== stored.state) {
    throw new Error('Invalid state (CSRF protection).');
  }

  const res = await fetch(IDLINK.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      code,
      code_verifier: stored.verifier,
      client_id: IDLINK.clientId,
      redirect_uri: IDLINK.redirectUri,
    }),
  });

  const tokens = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(\`Failed to exchange the code (HTTP \${res.status})\`);
  }

  sessionStorage.removeItem('pkce');
  return tokens; // { accessToken, ... }
}

// ---------- Step 3: get the signed-in user ----------
export async function getMe(accessToken) {
  const res = await fetch(IDLINK.meUrl, {
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  if (!res.ok) {
    throw new Error(\`Unable to fetch the user (HTTP \${res.status})\`);
  }
  return res.json();
}
`;

export const homeCode = `// src/Home.jsx
import { login } from './idlink';

export default function Home() {
  return <button onClick={login}>Sign in with IDLink</button>;
}
`;

export const callbackCode = `// src/Callback.jsx
import { useEffect, useRef, useState } from 'react';
import { handleCallback, getMe } from './idlink';

export default function Callback() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const done = useRef(false); // prevents a double call in StrictMode

  useEffect(() => {
    if (done.current) return;
    done.current = true;

    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tokens = await handleCallback(params);

        // Clean the URL so the code is not replayed on refresh
        window.history.replaceState({}, '', window.location.pathname);

        const me = await getMe(tokens.accessToken);
        setUser(me);
        // You decide where to store the token (global state, React context, etc.)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error');
      }
    })();
  }, []);

  if (error) return <p>Error: {error}</p>;
  if (!user) return <p>Signing you in…</p>;
  return <p>Welcome {JSON.stringify(user)}</p>;
}
`;

export const installCode = `npm install react-router-dom
`;

export const appCode = `// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Home';
import Callback from './Callback';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/callback" element={<Callback />} />
      </Routes>
    </BrowserRouter>
  );
}
`;
