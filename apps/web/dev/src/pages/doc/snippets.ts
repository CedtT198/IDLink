// Code copié-collé par les clients. Chaque bloc est une chaîne de caractères.

export const idlinkCode = `// src/idlink.ts
export const IDLINK = {
  authorizeUrl: 'https://api.idlink.duckdns.org/oauth2/authorize',
  tokenUrl: 'https://api.idlink.duckdns.org/auth/token',
  meUrl: 'https://api.idlink.duckdns.org/users/me',
  clientId: 'VOTRE_CLIENT_ID',
  // Doit être identique à la Redirect URI enregistrée à l'étape 2
  redirectUri: window.location.origin + '/callback',
} as const;

export interface TokenResponse {
  accessToken: string;
  [key: string]: unknown;
}

export type IdLinkUser = Record<string, unknown>;

interface PkceSession {
  verifier: string;
  state: string;
}

// ---------- Utilitaires PKCE ----------
function base64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
}

function randomString(len: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return base64url(bytes).slice(0, len);
}

async function sha256(text: string): Promise<ArrayBuffer> {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
}

// ---------- Étape 1 : redirection vers IDLink ----------
export async function login(): Promise<void> {
  const verifier = randomString(64);
  const challenge = base64url(await sha256(verifier));
  const state = randomString(16);

  const session: PkceSession = { verifier, state };
  sessionStorage.setItem('pkce', JSON.stringify(session));

  window.location.href =
    \`\${IDLINK.authorizeUrl}?client_id=\${encodeURIComponent(IDLINK.clientId)}\` +
    \`&redirect_uri=\${encodeURIComponent(IDLINK.redirectUri)}\` +
    \`&state=\${state}&code_challenge=\${challenge}&code_challenge_method=S256\`;
}

// ---------- Étape 2 : échange du code contre les tokens ----------
export async function handleCallback(params: URLSearchParams): Promise<TokenResponse> {
  const error = params.get('error');
  if (error) {
    throw new Error(params.get('error_description') || error);
  }

  const code = params.get('code');
  const stored: PkceSession | null = JSON.parse(sessionStorage.getItem('pkce') || 'null');

  if (!code || !stored) {
    throw new Error('Données PKCE introuvables. Relancez la connexion.');
  }
  if (params.get('state') !== stored.state) {
    throw new Error('state invalide (protection CSRF).');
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

  const tokens = (await res.json().catch(() => ({}))) as TokenResponse;
  if (!res.ok) {
    throw new Error(\`Échec de l'échange du code (HTTP \${res.status})\`);
  }

  sessionStorage.removeItem('pkce');
  return tokens;
}

// ---------- Étape 3 : récupérer l'utilisateur connecté ----------
export async function getMe(accessToken: string): Promise<IdLinkUser> {
  const res = await fetch(IDLINK.meUrl, {
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  if (!res.ok) {
    throw new Error(\`Impossible de récupérer l'utilisateur (HTTP \${res.status})\`);
  }
  return res.json();
}
`;

export const homeCode = `// src/Home.tsx
import { login } from './idlink';

export default function Home() {
  return <button onClick={login}>Se connecter avec IDLink</button>;
}
`;

export const callbackCode = `// src/Callback.tsx
import { useEffect, useRef, useState } from 'react';
import { handleCallback, getMe, type IdLinkUser } from './idlink';

export default function Callback() {
  const [user, setUser] = useState<IdLinkUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const done = useRef<boolean>(false); // évite le double appel en mode StrictMode

  useEffect(() => {
    if (done.current) return;
    done.current = true;

    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tokens = await handleCallback(params);

        // Nettoie l'URL pour ne pas rejouer le code au rafraîchissement
        window.history.replaceState({}, '', window.location.pathname);

        const me = await getMe(tokens.accessToken);
        setUser(me);
        // À vous de décider où stocker le token (état global, contexte React, etc.)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur inconnue');
      }
    })();
  }, []);

  if (error) return <p>Erreur : {error}</p>;
  if (!user) return <p>Connexion en cours…</p>;
  return <p>Bienvenue {JSON.stringify(user)}</p>;
}
`;

export const installCode = `npm install react-router-dom
`;

export const appCode = `// src/App.tsx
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
