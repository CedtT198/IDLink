import { useEffect, useState, type ReactNode } from 'react';
import { LANGUAGES, LANG_CONTENT, REACT_FILES, getToc, isLangId, type LangId } from './data';
import { useActiveSection } from './useActiveSection';
import * as tsSnippets from './snippets';
import * as jsSnippets from './snippets-js';
import * as springSnippets from './snippets-spring';
import * as flutterSnippets from './snippets-flutter';
import './getting-started.css';
import './language-switch.css';
import CodeBlock from '@/components/doc/CodeBlock';
import GettingStartedToc from '@/components/doc/GettingStartedToc';
import Note from '@/components/doc/Note';

// Same ids in every guide, so the list does not depend on the language
const SECTION_IDS = getToc('ts').map((t) => t.id);
const STORAGE_KEY = 'idlink-docs-lang';

interface ReactSnippetSet {
  idlinkCode: string;
  homeCode: string;
  callbackCode: string;
  installCode: string;
  appCode: string;
}
const REACT_SNIPPETS: Record<'ts' | 'js', ReactSnippetSet> = { ts: tsSnippets, js: jsSnippets };

/** ?lang=spring in the URL wins, then the last choice of the visitor, then TypeScript. */
function readInitialLang(): LangId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (isLangId(fromUrl)) return fromUrl;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLangId(saved)) return saved;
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

function Row({ symptom, cause }: { symptom: ReactNode; cause: ReactNode }) {
  return (
    <tr>
      <td>{symptom}</td>
      <td>{cause}</td>
    </tr>
  );
}

function RedirectTable({ rows }: { rows: { env: string; uri: string }[] }) {
  return (
    <div className="gs-tablewrap">
      <table>
        <thead>
          <tr>
            <th>Environment</th>
            <th>Redirect URI</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.env}>
              <td>{r.env}</td>
              <td>
                <Ci>{r.uri}</Ci>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Steps 4 to 7: React                                                  */
/* ------------------------------------------------------------------ */

function ReactSteps({ lang }: { lang: 'ts' | 'js' }) {
  const { ext, jsxExt } = REACT_FILES[lang];
  const { idlinkCode, homeCode, callbackCode, installCode, appCode } = REACT_SNIPPETS[lang];

  return (
    <>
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
          IDLink redirects the user to your <Ci>redirect_uri</Ci> with a <Ci>code</Ci> in the URL.
          This page completes the sign-in: it checks the <Ci>state</Ci>, exchanges the code for
          tokens, then loads the user.
        </p>
        <CodeBlock file={`src/Callback.${jsxExt}`} code={callbackCode} />
        <p>
          The <Ci>useRef</Ci> prevents the code exchange from running twice in StrictMode. A code
          can only be used once.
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
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Steps 4 to 7: Spring Boot                                            */
/* ------------------------------------------------------------------ */

function SpringSteps() {
  const s = springSnippets;

  return (
    <>
      <Section id="step-4" step={4} title="Dependencies">
        <p>
          This guide needs Java 17 or later and Spring Boot 3.2 or later. The only dependency is the
          web starter, which already includes <Ci>RestClient</Ci> to call IDLink.
        </p>
        <CodeBlock file="pom.xml" code={s.pomCode} />
        <p>
          With Gradle, add <Ci>implementation 'org.springframework.boot:spring-boot-starter-web'</Ci>{' '}
          to <Ci>build.gradle</Ci> instead.
        </p>
      </Section>

      <Section id="step-5" step={5} title="Configuration">
        <p>
          Add the IDLink settings to <Ci>application.yml</Ci>. Replace <Ci>YOUR_CLIENT_ID</Ci> with
          the <Ci>client_id</Ci> you copied in step 3. The <Ci>client_secret</Ci> is not written in
          the file: it is read from the <Ci>IDLINK_CLIENT_SECRET</Ci> environment variable.
        </p>
        <CodeBlock file="src/main/resources/application.yml" code={s.ymlCode} />
        <p>Create a small class that holds these settings.</p>
        <CodeBlock file="IdLinkProperties.java" code={s.propertiesCode} />
        <p>
          Then add <Ci>@ConfigurationPropertiesScan</Ci> to your main class so Spring loads it. Keep
          your own class name and package: the main class must sit in a parent package of{' '}
          <Ci>idlink</Ci>.
        </p>
        <CodeBlock file="DemoApplication.java" code={s.mainCode} />
        <Note title="Package name">
          <p>
            The examples use <Ci>com.example.demo</Ci>. Replace it with your own package in every{' '}
            <Ci>package</Ci> line.
          </p>
        </Note>
      </Section>

      <Section id="step-6" step={6} title="IDLink service">
        <p>
          This class does the whole flow. It creates the PKCE values and the <Ci>state</Ci>, builds
          the login URL, then exchanges the <Ci>code</Ci> for tokens and loads the user.
        </p>
        <CodeBlock file="IdLinkService.java" code={s.serviceCode} />
      </Section>

      <Section id="step-7" step={7} title="Endpoints">
        <p>
          Expose the endpoints your users will open. <Ci>/callback</Ci> is the URL you registered as
          the Redirect URI.
        </p>
        <CodeBlock file="AuthController.java" code={s.controllerCode} />
        <Note title="Using Spring Security?">
          <p>
            If your project already has Spring Security, allow <Ci>/login</Ci> and{' '}
            <Ci>/callback</Ci> without authentication. Otherwise the user is blocked before IDLink
            can send them back.
          </p>
        </Note>
        <h4 className="h5 mt-4 mb-2">Run it</h4>
        <p>
          Set the secret in the terminal that starts the app, then run it. In an IDE, add{' '}
          <Ci>IDLINK_CLIENT_SECRET</Ci> to the run configuration instead.
        </p>
        <CodeBlock file="Terminal (macOS / Linux)" code={s.runUnixCode} />
        <CodeBlock file="PowerShell (Windows)" code={s.runWinCode} />
        <p>
          Open <Ci>http://localhost:8080/login</Ci>. After you sign in, you land on{' '}
          <Ci>/me</Ci>, which shows the user returned by IDLink.
        </p>
      </Section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Steps 4 to 7: Flutter                                                */
/* ------------------------------------------------------------------ */

function FlutterSteps() {
  const s = flutterSnippets;

  return (
    <>
      <Section id="step-4" step={4} title="Dependencies">
        <p>
          Add three packages: <Ci>flutter_web_auth_2</Ci> opens the sign-in page in the system
          browser and brings the user back to your app, <Ci>http</Ci> calls IDLink, and{' '}
          <Ci>crypto</Ci> computes the PKCE challenge.
        </p>
        <CodeBlock file="Terminal" code={s.pubCode} />
      </Section>

      <Section id="step-5" step={5} title="Android setup">
        <p>
          When IDLink redirects to <Ci>com.example.myapp://callback</Ci>, Android needs to know that
          your app handles this address. Edit <Ci>AndroidManifest.xml</Ci> as shown, and replace{' '}
          <Ci>com.example.myapp</Ci> with your own scheme.
        </p>
        <CodeBlock file="android/app/src/main/AndroidManifest.xml" code={s.manifestCode} />
        <Note title="Same scheme in three places">
          <p>
            Use exactly the same scheme in the <strong>Redirect URI</strong> registered in IDLink
            (step 2), in <Ci>callbackScheme</Ci> in <Ci>idlink.dart</Ci> (step 6) and in{' '}
            <Ci>android:scheme</Ci> above. A scheme can contain letters, digits, <Ci>+</Ci>,{' '}
            <Ci>-</Ci> and <Ci>.</Ci>. It cannot contain underscores or spaces, and it cannot start
            with a number.
          </p>
        </Note>
        <p>
          Nothing to configure on iOS: the scheme is passed in code. Native changes are not applied
          by hot reload, so stop the app and run it again after editing the manifest.
        </p>
      </Section>

      <Section id="step-6" step={6} title="IDLink client">
        <p>
          Create <Ci>lib/idlink.dart</Ci>. The <Ci>signIn()</Ci> function does the whole flow: it
          creates the PKCE values, opens the browser, checks the <Ci>state</Ci>, exchanges the{' '}
          <Ci>code</Ci> for tokens and loads the user. Replace <Ci>YOUR_CLIENT_ID</Ci> with the{' '}
          <Ci>client_id</Ci> you copied in step 3.
        </p>
        <CodeBlock file="lib/idlink.dart" code={s.idlinkCode} />
      </Section>

      <Section id="step-7" step={7} title="Sign-in screen">
        <p>
          Call <Ci>signIn()</Ci> from a button. This example shows a loading indicator, the user
          returned by IDLink, or the error.
        </p>
        <CodeBlock file="lib/main.dart" code={s.mainCode} />
        <p>
          Run the app on an Android device or emulator, or on an iPhone or simulator, then tap{' '}
          <strong>Sign in with IDLink</strong>.
        </p>
      </Section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Flow and troubleshooting                                             */
/* ------------------------------------------------------------------ */

function ReactFlow() {
  return (
    <ol className="gs-flow">
      <li>
        <span>
          The user clicks <strong>Sign in</strong>. Your app generates a <Ci>code_verifier</Ci>, a{' '}
          <Ci>code_challenge</Ci> and a <Ci>state</Ci>, then redirects to{' '}
          <Ci>/oauth2/authorize</Ci>.
        </span>
      </li>
      <li>
        <span>The user authenticates on the IDLink login page.</span>
      </li>
      <li>
        <span>
          IDLink redirects them to your <Ci>redirect_uri</Ci> with <Ci>?code=…&amp;state=…</Ci>.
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
          Your app calls <Ci>/users/me</Ci> with <Ci>Authorization: Bearer &lt;accessToken&gt;</Ci>{' '}
          to get the user.
        </span>
      </li>
    </ol>
  );
}

function SpringFlow() {
  return (
    <ol className="gs-flow">
      <li>
        <span>
          The user opens <Ci>/login</Ci> on your server. The server generates a{' '}
          <Ci>code_verifier</Ci>, a <Ci>code_challenge</Ci> and a <Ci>state</Ci>, keeps the verifier
          and the state in the HTTP session, then redirects to <Ci>/oauth2/authorize</Ci>.
        </span>
      </li>
      <li>
        <span>The user authenticates on the IDLink login page.</span>
      </li>
      <li>
        <span>
          IDLink redirects them to your <Ci>redirect_uri</Ci> (<Ci>/callback</Ci>) with{' '}
          <Ci>?code=…&amp;state=…</Ci>.
        </span>
      </li>
      <li>
        <span>
          Your server checks the <Ci>state</Ci>, then sends the <Ci>code</Ci>, the{' '}
          <Ci>code_verifier</Ci> and the <Ci>client_secret</Ci> to <Ci>/auth/token</Ci>.
        </span>
      </li>
      <li>
        <span>
          IDLink returns the tokens, including <Ci>accessToken</Ci>.
        </span>
      </li>
      <li>
        <span>
          Your server calls <Ci>/users/me</Ci> with <Ci>Authorization: Bearer &lt;accessToken&gt;</Ci>{' '}
          and keeps the user in the session.
        </span>
      </li>
    </ol>
  );
}

function FlutterFlow() {
  return (
    <ol className="gs-flow">
      <li>
        <span>
          The user taps <strong>Sign in</strong>. Your app generates a <Ci>code_verifier</Ci>, a{' '}
          <Ci>code_challenge</Ci> and a <Ci>state</Ci>, then opens <Ci>/oauth2/authorize</Ci> in the
          system browser.
        </span>
      </li>
      <li>
        <span>The user authenticates on the IDLink login page.</span>
      </li>
      <li>
        <span>
          IDLink redirects to <Ci>com.example.myapp://callback?code=…&amp;state=…</Ci>. The phone
          hands this address back to your app.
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
          Your app calls <Ci>/users/me</Ci> with <Ci>Authorization: Bearer &lt;accessToken&gt;</Ci>{' '}
          to get the user.
        </span>
      </li>
    </ol>
  );
}

function ReactTroubleshooting() {
  return (
    <tbody>
      <Row
        symptom={
          <>
            <Ci>redirect_uri</Ci> error on the login page
          </>
        }
        cause="The Redirect URI is not registered identically in your IDLink application."
      />
      <Row
        symptom={
          <>
            <Ci>POST /token</Ci> unreachable
          </>
        }
        cause={
          <>
            CORS issue: your app's origin (for example <Ci>http://localhost:5173</Ci>) must be
            allowed on the IDLink side.
          </>
        }
      />
      <Row
        symptom={<Ci>Invalid state</Ci>}
        cause={
          <>
            The session was lost (another tab, <Ci>sessionStorage</Ci> cleared). Restart the login.
          </>
        }
      />
      <Row
        symptom={<Ci>PKCE data not found</Ci>}
        cause={
          <>
            You opened <Ci>/callback</Ci> directly instead of going through the sign-in button.
          </>
        }
      />
      <Row
        symptom={
          <>
            HTTP 400 on <Ci>/token</Ci>
          </>
        }
        cause={
          <>
            The <Ci>code</Ci> was already used (page refreshed) or the <Ci>client_id</Ci> is wrong.
          </>
        }
      />
      <Row
        symptom={
          <>
            HTTP 401 on <Ci>/users/me</Ci>
          </>
        }
        cause={
          <>
            <Ci>accessToken</Ci> is missing, expired, or not sent in the <Ci>Authorization</Ci>{' '}
            header.
          </>
        }
      />
    </tbody>
  );
}

function SpringTroubleshooting() {
  return (
    <tbody>
      <Row
        symptom={
          <>
            <Ci>redirect_uri</Ci> error on the login page
          </>
        }
        cause={
          <>
            The Redirect URI is not registered identically in your IDLink application. Check the
            port and the <Ci>/callback</Ci> path.
          </>
        }
      />
      <Row
        symptom={
          <>
            App fails to start: <Ci>Could not resolve placeholder 'IDLINK_CLIENT_SECRET'</Ci>
          </>
        }
        cause="The environment variable is not set in the terminal or IDE run configuration that starts the app."
      />
      <Row
        symptom={
          <>
            <Ci>Invalid state</Ci> or <Ci>PKCE data not found</Ci>
          </>
        }
        cause={
          <>
            The session cookie did not come back. Open the app and register the Redirect URI with
            the same host (<Ci>localhost</Ci> and <Ci>127.0.0.1</Ci> do not share cookies). This also
            happens when you open <Ci>/callback</Ci> directly.
          </>
        }
      />
      <Row
        symptom={
          <>
            <Ci>IDLink returned HTTP 400</Ci> or <Ci>401</Ci> on the callback
          </>
        }
        cause={
          <>
            The <Ci>code</Ci> was already used (page refreshed), or the <Ci>client_id</Ci>,{' '}
            <Ci>client_secret</Ci> or <Ci>redirect-uri</Ci> in <Ci>application.yml</Ci> is wrong.
          </>
        }
      />
      <Row
        symptom={
          <>
            <Ci>IDLink is unreachable.</Ci>
          </>
        }
        cause="Your server cannot reach the IDLink URLs: check the network, the proxy and the three URLs in application.yml."
      />
      <Row
        symptom={
          <>
            <Ci>Not signed in.</Ci> on <Ci>/me</Ci>
          </>
        }
        cause="The session expired or the sign-in was not completed. Start again from /login."
      />
    </tbody>
  );
}

function FlutterTroubleshooting() {
  return (
    <tbody>
      <Row
        symptom={
          <>
            <Ci>redirect_uri</Ci> error on the login page
          </>
        }
        cause={
          <>
            The Redirect URI is not registered identically in your IDLink application. Check the
            scheme and the <Ci>://callback</Ci> part.
          </>
        }
      />
      <Row
        symptom="The browser stays on a page and never returns to the app"
        cause={
          <>
            The scheme in <Ci>AndroidManifest.xml</Ci> differs from <Ci>callbackScheme</Ci>, or the
            app was not restarted after editing the manifest.
          </>
        }
      />
      <Row
        symptom={<Ci>Sign-in was cancelled.</Ci>}
        cause={
          <>
            The user closed the browser, or the scheme is not valid (underscore, space, or starts
            with a number).
          </>
        }
      />
      <Row
        symptom={<Ci>Invalid state</Ci>}
        cause="The app was restarted or another sign-in was started while the browser was open. Start the sign-in again."
      />
      <Row
        symptom={
          <>
            HTTP 400 on <Ci>/token</Ci>
          </>
        }
        cause={
          <>
            The <Ci>code</Ci> was already used, or the <Ci>client_id</Ci> or <Ci>redirectUri</Ci>{' '}
            in <Ci>idlink.dart</Ci> is wrong.
          </>
        }
      />
      <Row
        symptom="Works in debug, network error in release (Android)"
        cause={
          <>
            The <Ci>INTERNET</Ci> permission is missing from the main <Ci>AndroidManifest.xml</Ci>{' '}
            (step 5).
          </>
        }
      />
      <Row
        symptom={
          <>
            HTTP 401 on <Ci>/users/me</Ci>
          </>
        }
        cause={
          <>
            <Ci>accessToken</Ci> is missing, expired, or not sent in the <Ci>Authorization</Ci>{' '}
            header.
          </>
        }
      />
    </tbody>
  );
}

/* ------------------------------------------------------------------ */

export default function Documentation() {
  const activeId = useActiveSection(SECTION_IDS);
  const [lang, setLang] = useState<LangId>(readInitialLang);

  // Arriving from another page with a #hash (e.g. #step-2): the router does not scroll by itself
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const { crumb, label } = LANG_CONTENT[lang];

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
      <hr className="mb-2" />

      <div className="gs-root">
        <div className="gs-shell">
          <GettingStartedToc
            activeId={activeId}
            toc={getToc(lang)}
            languages={LANGUAGES}
            lang={lang}
            onLangChange={changeLang}
          />

          <main className="gs-main">
            <p className="gs-crumb">{crumb}</p>
            <h2>Connect your {label} app to IDLink</h2>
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
              <RedirectTable
                rows={
                  lang === 'spring'
                    ? [
                        { env: 'Local', uri: 'http://localhost:8080/callback' },
                        { env: 'Production', uri: 'https://api.my-app.com/callback' },
                      ]
                    : lang === 'flutter'
                      ? [{ env: 'Android and iOS', uri: 'com.example.myapp://callback' }]
                      : [
                          { env: 'Vite', uri: 'http://localhost:5173/callback' },
                          { env: 'Create React App', uri: 'http://localhost:3000/callback' },
                          { env: 'Production', uri: 'https://my-app.com/callback' },
                        ]
                }
              />
              <Note title="Must match exactly">
                <p>
                  The <Ci>redirect_uri</Ci> sent by your app must be identical to the one you
                  registered: same protocol, same port, same path, no extra <Ci>/</Ci>. Otherwise
                  the exchange fails.
                </p>
                {lang === 'spring' && (
                  <p>
                    With Spring Boot, this URL points to your server's <Ci>/callback</Ci> endpoint
                    (step 7), not to a front-end page.
                  </p>
                )}
                {lang === 'flutter' && (
                  <p>
                    A mobile app has no <Ci>localhost</Ci> address. Register a custom scheme made
                    from your app id, such as <Ci>com.example.myapp://callback</Ci>, and replace{' '}
                    <Ci>com.example.myapp</Ci> with your own.
                  </p>
                )}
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
              {lang === 'spring' ? (
                <Note title="For a Spring Boot app">
                  <p>
                    Your server runs on your side, so it can keep the <Ci>client_secret</Ci>. Store
                    it in an environment variable or a secrets manager. Never commit it to Git and
                    never send it to the browser.
                  </p>
                </Note>
              ) : lang === 'flutter' ? (
                <Note title="For a Flutter app">
                  <p>
                    A mobile app cannot keep a secret: anyone can unpack it and read its code. The
                    PKCE flow described here only needs the <Ci>client_id</Ci>. Never put the{' '}
                    <Ci>client_secret</Ci> in your Dart code. Keep it for your server if you have
                    one.
                  </p>
                </Note>
              ) : (
                <Note title="For a React app">
                  <p>
                    A React app runs in the browser, so its code is visible to everyone. The PKCE
                    flow described here only needs the <Ci>client_id</Ci>. Never put the{' '}
                    <Ci>client_secret</Ci> in your React code. Keep it for your server if you have
                    one.
                  </p>
                </Note>
              )}
            </Section>

            {lang === 'spring' ? (
              <SpringSteps />
            ) : lang === 'flutter' ? (
              <FlutterSteps />
            ) : (
              <ReactSteps lang={lang} />
            )}

            <Section id="flow" title="The flow at a glance">
              {lang === 'spring' ? <SpringFlow /> : lang === 'flutter' ? <FlutterFlow /> : <ReactFlow />}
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
                  {lang === 'spring' ? (
                    <SpringTroubleshooting />
                  ) : lang === 'flutter' ? (
                    <FlutterTroubleshooting />
                  ) : (
                    <ReactTroubleshooting />
                  )}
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
