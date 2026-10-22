import { useEffect, useState, type ReactNode } from 'react';
import { TOC, LANGUAGES, LANG_CONTENT, type LangId } from './data';
import { useActiveSection } from './useActiveSection';
import * as tsSnippets from './snippets';
import * as jsSnippets from './snippets-js';
import './getting-started.css';
import './language-switch.css';
import CodeBlock from '@/components/doc/CodeBlock';
import GettingStartedToc from '@/components/doc/GettingStartedToc';
import Note from '@/components/doc/Note';

const SECTION_IDS = TOC.map((t) => t.id);
interface SnippetSet {
  idlinkCode: string;
  homeCode: string;
  callbackCode: string;
  installCode: string;
  appCode: string;
}
const SNIPPETS: Record<LangId, SnippetSet> = { ts: tsSnippets, js: jsSnippets };
const STORAGE_KEY = 'idlink-docs-lang';

/** ?lang=js in the URL wins, then the last choice of the visitor, then TypeScript. */
function readInitialLang(): LangId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'js' || fromUrl === 'ts') return fromUrl;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'js' || saved === 'ts') return saved;
  } catch {
    /* storage or URL not available: use the default */
  }
  return 'ts';
}

function Ci({ children }: { children: ReactNode }) {
  return <code className="gs-ci">{children}</code>;
}

interface SectionProps {
  id: string;
  step?: number;
  title: string;
  children: ReactNode;
}

function Section({ id, step, title, children }: SectionProps) {
  return (
    <section id={id} className="gs-section">
      <h3 className="gs-step">
        {step !== undefined && <span className="bg-label-primary rounded py-1 px-2 h5">Step {step}</span>}
        <span className='ms-3'>{title}</span>
      </h3>
      {children}
    </section>
  );
}

export default function Documentation() {
    const activeId = useActiveSection(SECTION_IDS);
    const [lang, setLang] = useState<LangId>(readInitialLang);

    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (!id) return;
        const t = window.setTimeout(() => {
            document.getElementById(id)?.scrollIntoView({ block: 'start' });
        }, 0);
        return () => window.clearTimeout(t);
    }, []);

    const { label, ext, jsxExt } = LANG_CONTENT[lang];
    const { idlinkCode, homeCode, callbackCode, installCode, appCode } = SNIPPETS[lang];

    const changeLang = (next: LangId) => {
        setLang(next);
        try {
            window.localStorage.setItem(STORAGE_KEY, next);
            // Keep the router's own history state, only the query string changes
            const url = new URL(window.location.href);
            url.searchParams.set('lang', next);
            window.history.replaceState(window.history.state, '', url);
        } catch {}
    };

  return (
    <>
        <div className="d-xl-flex justify-content-between align-items-center">
            <div>
                <h1 className="text-dark mb-1">Documentation</h1>
            </div>
        </div>
        <hr className="mb-2"/>

        <div className="gs-root">
            <div className="gs-shell">
                <GettingStartedToc
                activeId={activeId}
                toc={TOC}
                languages={LANGUAGES}
                lang={lang}
                onLangChange={changeLang}
                />

                <main className="gs-main">
                    <p className="gs-crumb">React · {label}</p>
                    <h2>Connect your React {label} app to IDLink</h2>
                    <p className="gs-lead">
                        Add IDLink sign-in with the Authorization Code + PKCE flow. Follow the steps in order
                        and copy-paste the code blocks.
                    </p>

                    <Section id="step-1" step={1} title="Create a tenant">
                        <p>
                        Before anything else, create a <strong>tenant</strong> on the IDLink platform. A
                        tenant represents your organization: it groups your applications and your users.
                        </p>
                        <ol className="gs-how">
                        <li>Sign in to the IDLink console.</li>
                        <li>
                            Open <strong>Tenants</strong>, then click <strong>Create a tenant</strong>.
                        </li>
                        <li>Give it a name and confirm.</li>
                        </ol>
                    </Section>

                    <Section id="step-2" step={2} title="Create an application">
                        <p>
                        Once the tenant exists, create an <strong>application</strong> inside it.
                        </p>
                        <ol className="gs-how">
                        <li>Open your tenant.</li>
                        <li>
                            Go to <strong>Applications</strong>, then click{' '}
                            <strong>Create an application</strong>.
                        </li>
                        <li>Enter the application name.</li>
                        <li>
                            In <strong>Redirect URI</strong>, enter the return URL of your app.
                        </li>
                        </ol>
                        <div className="gs-tablewrap">
                        <table>
                            <thead>
                            <tr>
                                <th>Environment</th>
                                <th>Redirect URI</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td>Vite</td>
                                <td>
                                <Ci>http://localhost:5173/callback</Ci>
                                </td>
                            </tr>
                            <tr>
                                <td>Create React App</td>
                                <td>
                                <Ci>http://localhost:3000/callback</Ci>
                                </td>
                            </tr>
                            <tr>
                                <td>Production</td>
                                <td>
                                <Ci>https://my-app.com/callback</Ci>
                                </td>
                            </tr>
                            </tbody>
                        </table>
                        </div>
                        <Note title="Must match exactly">
                        <p>
                            The <Ci>redirect_uri</Ci> sent by your app must be identical to the one you
                            registered: same protocol, same port, same path, no extra <Ci>/</Ci>. Otherwise
                            the exchange fails.
                        </p>
                        </Note>
                    </Section>

                    <Section id="step-3" step={3} title="Copy client_id and client_secret">
                        <p>When the application is created, IDLink shows two values.</p>
                        <div className="gs-tablewrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Value</th>
                                    <th>Role</th>
                                </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td>
                                    <Ci>client_id</Ci>
                                </td>
                                <td>Public identifier of your application</td>
                            </tr>
                            <tr>
                                <td>
                                    <Ci>client_secret</Ci>
                                </td>
                                <td>Secret of your application</td>
                            </tr>
                            </tbody>
                        </table>
                        </div>
                        <Note title="Required" variant="danger">
                        <p>
                            Copy the <Ci>client_id</Ci> <strong>and</strong> the <Ci>client_secret</Ci> right
                            away and store them somewhere safe (password manager, secrets vault). The{' '}
                            <Ci>client_secret</Ci> is usually shown only once.
                        </p>
                        </Note>
                        <Note title="For a React app">
                        <p>
                            A React app runs in the browser, so its code is visible to everyone. The PKCE flow
                            described here only needs the <Ci>client_id</Ci>. Never put the{' '}
                            <Ci>client_secret</Ci> in your React code. Keep it for your server if you have one.
                        </p>
                        </Note>
                    </Section>

                    <Section id="step-4" step={4} title="Configuration">
                        <p>
                            Create the file <Ci>src/idlink.{ext}</Ci> and paste this code. Replace{' '}
                            <Ci>YOUR_CLIENT_ID</Ci> with the <Ci>client_id</Ci> you copied in step 3.
                        </p>
                        <CodeBlock file={`src/idlink.${ext}`} code={idlinkCode} />
                    </Section>

                    <Section id="step-5" step={5} title="Sign-in button">
                        <p>In any component, add the button that starts the sign-in.</p>
                        <CodeBlock file={`src/Home.${jsxExt}`} code={homeCode} />
                    </Section>

                    <Section id="step-6" step={6} title="Callback page">
                        <p>
                            IDLink redirects the user to your <Ci>redirect_uri</Ci> with a <Ci>code</Ci> in the
                            URL. This page completes the sign-in: it checks the <Ci>state</Ci>, exchanges the
                            code for tokens, then loads the user.
                        </p>
                        <CodeBlock file={`src/Callback.${jsxExt}`} code={callbackCode} />
                        <p>
                            The <Ci>useRef</Ci> prevents the code exchange from running twice in StrictMode. A
                            code can only be used once.
                        </p>
                    </Section>

                    <Section id="step-7" step={7} title="Routes">
                        <p>Install React Router if you don't have it yet.</p>
                        <CodeBlock file="Terminal" code={installCode} />
                        <p>
                            Then declare the two routes in <Ci>src/App.{jsxExt}</Ci>.
                        </p>
                        <CodeBlock file={`src/App.${jsxExt}`} code={appCode} />
                    </Section>

                    <Section id="flow" title="The flow at a glance">
                        <ol className="gs-flow">
                            <li>
                                <span>
                                    The user clicks <strong>Sign in</strong>. Your app generates a{' '}
                                    <Ci>code_verifier</Ci>, a <Ci>code_challenge</Ci> and a <Ci>state</Ci>, then
                                    redirects to <Ci>/oauth2/authorize</Ci>.
                                </span>
                            </li>
                            <li>
                                <span>The user authenticates on the IDLink login page.</span>
                            </li>
                            <li>
                                <span>
                                    IDLink redirects them to your <Ci>redirect_uri</Ci> with{' '}
                                    <Ci>?code=…&amp;state=…</Ci>.
                                </span>
                            </li>
                            <li>
                                <span>
                                    Your app checks the <Ci>state</Ci>, then sends the <Ci>code</Ci> and the{' '}
                                    <Ci>code_verifier</Ci> to <Ci>/auth/token</Ci>.
                                </span>
                            </li>
                            <li>
                                <span>
                                    IDLink returns the tokens, including <Ci>accessToken</Ci>.
                                </span>
                            </li>
                            <li>
                                <span>
                                    Your app calls <Ci>/users/me</Ci> with{' '}
                                    <Ci>Authorization: Bearer &lt;accessToken&gt;</Ci> to get the user.
                                </span>
                            </li>
                        </ol>
                    </Section>

                    <Section id="troubleshooting" title="Troubleshooting">
                        <div className="gs-tablewrap">
                            <table className="gs-wide">
                                <thead>
                                    <tr>
                                        <th>Symptom</th>
                                        <th>Likely cause</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>
                                            <Ci>redirect_uri</Ci> error on the login page
                                        </td>
                                        <td>
                                        The Redirect URI is not registered identically in your IDLink application.
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <Ci>POST /token</Ci> unreachable
                                        </td>
                                        <td>
                                            CORS issue: your app's origin (for example <Ci>http://localhost:5173</Ci>)
                                            must be allowed on the IDLink side.
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <Ci>Invalid state</Ci>
                                        </td>
                                        <td>
                                            The session was lost (another tab, <Ci>sessionStorage</Ci> cleared). Restart
                                            the login.
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <Ci>PKCE data not found</Ci>
                                        </td>
                                        <td>
                                            You opened <Ci>/callback</Ci> directly instead of going through the sign-in
                                            button.
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>
                                            HTTP 400 on <Ci>/token</Ci>
                                        </td>
                                        <td>
                                            The <Ci>code</Ci> was already used (page refreshed) or the <Ci>client_id</Ci>{' '}
                                            is wrong.
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>
                                            HTTP 401 on <Ci>/users/me</Ci>
                                        </td>
                                        <td>
                                            <Ci>accessToken</Ci> is missing, expired, or not sent in the{' '}
                                            <Ci>Authorization</Ci> header.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Section>

                    <footer className="gs-footer">
                        Guides for Vue, Angular and plain JavaScript are coming soon.
                    </footer>
                </main>
            </div>
        </div>
    </>
  );
}
