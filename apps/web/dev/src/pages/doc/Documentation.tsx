import type { ReactNode } from 'react';
import { TOC } from './data';
import { useActiveSection } from './useActiveSection';
import { idlinkCode, homeCode, callbackCode, installCode, appCode } from './snippets';
import './getting-started.css';
import CodeBlock from '@/components/doc/CodeBlock';
import GettingStartedToc from '@/components/doc/GettingStartedToc';
import Note from '@/components/doc/Note';

const SECTION_IDS = TOC.map((t) => t.id);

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
      <h2 className="gs-step">
        {step !== undefined && <span className="gs-no h4">Step {step}</span>}
        <span className='ms-2'>{title}</span>
      </h2>
      {children}
    </section>
  );
}

export default function Documentation() {
  const activeId = useActiveSection(SECTION_IDS);

  return (
    <>
        <div className="d-xl-flex justify-content-between align-items-center">
            <div>
                <h1 className="text-dark mb-1">Documentation</h1>
            </div>
        </div>

        <div className="gs-root">
        <div className="gs-shell">
            <GettingStartedToc activeId={activeId} />

            <main className="gs-main">
            <p className="gs-crumb">React · TypeScript</p>
            <h1>Connect your React TypeScript app to IDLink</h1>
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
                Create the file <Ci>src/idlink.ts</Ci> and paste this code. Replace{' '}
                <Ci>YOUR_CLIENT_ID</Ci> with the <Ci>client_id</Ci> you copied in step 3.
                </p>
                <CodeBlock file="src/idlink.ts" code={idlinkCode} />
            </Section>

            <Section id="step-5" step={5} title="Sign-in button">
                <p>In any component, add the button that starts the sign-in.</p>
                <CodeBlock file="src/Home.tsx" code={homeCode} />
            </Section>

            <Section id="step-6" step={6} title="Callback page">
                <p>
                IDLink redirects the user to your <Ci>redirect_uri</Ci> with a <Ci>code</Ci> in the
                URL. This page completes the sign-in: it checks the <Ci>state</Ci>, exchanges the
                code for tokens, then loads the user.
                </p>
                <CodeBlock file="src/Callback.tsx" code={callbackCode} />
                <p>
                The <Ci>useRef</Ci> prevents the code exchange from running twice in StrictMode. A
                code can only be used once.
                </p>
            </Section>

            <Section id="step-7" step={7} title="Routes">
                <p>Install React Router if you don't have it yet.</p>
                <CodeBlock file="Terminal" code={installCode} />
                <p>
                Then declare the two routes in <Ci>src/App.tsx</Ci>.
                </p>
                <CodeBlock file="src/App.tsx" code={appCode} />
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
                Guides for React JavaScript, Vue, Angular and JavaScript are coming soon.
            </footer>
            </main>
        </div>
        </div>
    </>
  );
}
