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
        {step !== undefined && <span className="gs-no">Étape {step}</span>}
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function Documentation() {
  const activeId = useActiveSection(SECTION_IDS);

  return (
    <div className="gs-root">
      <div className="gs-shell">
        <GettingStartedToc activeId={activeId} />

        <main className="gs-main">
          <p className="gs-crumb">React · TypeScript</p>
          <h1>Connecter votre application React TypeScript à IDLink</h1>
          <p className="gs-lead">
            Ajoutez la connexion IDLink avec le flow Authorization Code + PKCE. Suivez les étapes
            dans l'ordre et copiez-collez les blocs de code.
          </p>

          <Section id="etape-1" step={1} title="Créer un tenant">
            <p>
              Avant toute chose, créez un <strong>tenant</strong> sur la plateforme IDLink. Un
              tenant représente votre organisation : il regroupe vos applications et vos
              utilisateurs.
            </p>
            <ol className="gs-how">
              <li>Connectez-vous à la console IDLink.</li>
              <li>
                Ouvrez <strong>Tenants</strong>, puis cliquez sur <strong>Créer un tenant</strong>.
              </li>
              <li>Donnez-lui un nom et validez.</li>
            </ol>
          </Section>

          <Section id="etape-2" step={2} title="Créer une application">
            <p>
              Une fois le tenant créé, créez une <strong>application</strong> à l'intérieur de
              celui-ci.
            </p>
            <ol className="gs-how">
              <li>Ouvrez votre tenant.</li>
              <li>
                Allez dans <strong>Applications</strong>, puis cliquez sur{' '}
                <strong>Créer une application</strong>.
              </li>
              <li>Saisissez le nom de l'application.</li>
              <li>
                Dans <strong>Redirect URI</strong>, indiquez l'URL de retour de votre app.
              </li>
            </ol>
            <div className="gs-tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Environnement</th>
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
                      <Ci>https://mon-app.com/callback</Ci>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <Note title="À respecter">
              <p>
                La <Ci>redirect_uri</Ci> envoyée par votre app doit être identique à celle
                enregistrée : même protocole, même port, même chemin, sans <Ci>/</Ci> en trop.
                Sinon l'échange échoue.
              </p>
            </Note>
          </Section>

          <Section id="etape-3" step={3} title="Copier client_id et client_secret">
            <p>À la création de l'application, IDLink affiche deux valeurs.</p>
            <div className="gs-tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Valeur</th>
                    <th>Rôle</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <Ci>client_id</Ci>
                    </td>
                    <td>Identifiant public de votre application</td>
                  </tr>
                  <tr>
                    <td>
                      <Ci>client_secret</Ci>
                    </td>
                    <td>Secret de votre application</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <Note title="Obligatoire" variant="danger">
              <p>
                Copiez le <Ci>client_id</Ci> <strong>et</strong> le <Ci>client_secret</Ci> tout de
                suite et conservez-les en lieu sûr (gestionnaire de mots de passe, coffre de
                secrets). Le <Ci>client_secret</Ci> n'est en général affiché qu'une seule fois.
              </p>
            </Note>
            <Note title="Pour une app React">
              <p>
                Une application React s'exécute dans le navigateur : son code est visible de tous.
                Le flow PKCE décrit ici n'a besoin que du <Ci>client_id</Ci>. Ne mettez jamais le{' '}
                <Ci>client_secret</Ci> dans votre code React. Gardez-le pour votre serveur si vous
                en avez un.
              </p>
            </Note>
          </Section>

          <Section id="etape-4" step={4} title="Configuration">
            <p>
              Créez le fichier <Ci>src/idlink.ts</Ci> et collez-y ce code. Remplacez{' '}
              <Ci>VOTRE_CLIENT_ID</Ci> par le <Ci>client_id</Ci> copié à l'étape 3.
            </p>
            <CodeBlock file="src/idlink.ts" code={idlinkCode} />
          </Section>

          <Section id="etape-5" step={5} title="Bouton de connexion">
            <p>Dans n'importe quel composant, ajoutez le bouton qui lance la connexion.</p>
            <CodeBlock file="src/Home.tsx" code={homeCode} />
          </Section>

          <Section id="etape-6" step={6} title="Page de callback">
            <p>
              IDLink redirige l'utilisateur vers votre <Ci>redirect_uri</Ci> avec un <Ci>code</Ci>{' '}
              dans l'URL. Cette page termine la connexion : elle vérifie le <Ci>state</Ci>,
              échange le code contre les tokens, puis charge l'utilisateur.
            </p>
            <CodeBlock file="src/Callback.tsx" code={callbackCode} />
            <p>
              Le <Ci>useRef</Ci> évite que l'échange du code soit lancé deux fois en mode
              StrictMode. Un code ne peut être utilisé qu'une fois.
            </p>
          </Section>

          <Section id="etape-7" step={7} title="Routes">
            <p>Installez React Router si ce n'est pas déjà fait.</p>
            <CodeBlock file="Terminal" code={installCode} />
            <p>
              Puis déclarez les deux routes dans <Ci>src/App.tsx</Ci>.
            </p>
            <CodeBlock file="src/App.tsx" code={appCode} />
          </Section>

          <Section id="flow" title="Le flow en résumé">
            <ol className="gs-flow">
              <li>
                <span>
                  L'utilisateur clique sur <strong>Se connecter</strong>. Votre app génère un{' '}
                  <Ci>code_verifier</Ci>, un <Ci>code_challenge</Ci> et un <Ci>state</Ci>, puis
                  redirige vers <Ci>/oauth2/authorize</Ci>.
                </span>
              </li>
              <li>
                <span>L'utilisateur s'authentifie sur la page de login IDLink.</span>
              </li>
              <li>
                <span>
                  IDLink le redirige vers votre <Ci>redirect_uri</Ci> avec{' '}
                  <Ci>?code=…&amp;state=…</Ci>.
                </span>
              </li>
              <li>
                <span>
                  Votre app vérifie le <Ci>state</Ci>, puis envoie le <Ci>code</Ci> et le{' '}
                  <Ci>code_verifier</Ci> à <Ci>/auth/token</Ci>.
                </span>
              </li>
              <li>
                <span>
                  IDLink renvoie les tokens, dont <Ci>accessToken</Ci>.
                </span>
              </li>
              <li>
                <span>
                  Votre app appelle <Ci>/users/me</Ci> avec{' '}
                  <Ci>Authorization: Bearer &lt;accessToken&gt;</Ci> pour récupérer
                  l'utilisateur.
                </span>
              </li>
            </ol>
          </Section>

          <Section id="depannage" title="Dépannage">
            <div className="gs-tablewrap">
              <table className="gs-wide">
                <thead>
                  <tr>
                    <th>Symptôme</th>
                    <th>Cause probable</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      Erreur <Ci>redirect_uri</Ci> sur la page de login
                    </td>
                    <td>
                      La Redirect URI n'est pas enregistrée à l'identique dans votre application
                      IDLink.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <Ci>POST /token</Ci> injoignable
                    </td>
                    <td>
                      Problème CORS : l'origine de votre app (par exemple{' '}
                      <Ci>http://localhost:5173</Ci>) doit être autorisée côté IDLink.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <Ci>state invalide</Ci>
                    </td>
                    <td>
                      La session a été perdue (autre onglet, <Ci>sessionStorage</Ci> vidé).
                      Relancez la connexion.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <Ci>Données PKCE introuvables</Ci>
                    </td>
                    <td>
                      Vous avez ouvert <Ci>/callback</Ci> directement au lieu de passer par le
                      bouton de connexion.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      HTTP 400 sur <Ci>/token</Ci>
                    </td>
                    <td>
                      Le <Ci>code</Ci> a déjà été utilisé (page rafraîchie) ou le{' '}
                      <Ci>client_id</Ci> est incorrect.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      HTTP 401 sur <Ci>/users/me</Ci>
                    </td>
                    <td>
                      <Ci>accessToken</Ci> absent, expiré ou mal transmis dans le header{' '}
                      <Ci>Authorization</Ci>.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          <footer className="gs-footer">
            Les guides pour React JavaScript, Vue, Angular et JavaScript arrivent bientôt.
          </footer>
        </main>
      </div>
    </div>
  );
}
