import './LegalPages.css';

export function Privacy() {
    return (
        <div className="legal-page legal-privacy">
<header className="legal-header">
<div className="legal-nav-wrap">
<a className="legal-brand" href="/" aria-label="IDLink home">ID<span>Link</span></a>
<nav className="legal-nav" aria-label="Main navigation"><a href="/">Home</a><a href="/terms">Terms of Service</a></nav>
</div>
</header>
<section className="legal-hero">
<div className="legal-hero-inner">
<div className="legal-eyebrow"><span className="legal-eyebrow-dot"></span> IDLink · Legal</div>

<h1>Privacy Policy</h1>
<p className="muted"><strong>Last updated:</strong> October 17, 2026</p>
</div>
</section>
<main className="legal-content">
<div className="legal-content-inner">

<h2>1. Introduction</h2>
<p>This Privacy Policy explains how <strong>IDLink</strong> ("we", "us", or "our") collects, uses, stores, and protects personal information when you use the IDLink identity and access management platform (the "Service").</p>
<p>IDLink provides authentication, authorization, single sign-on (SSO), multi-factor authentication (MFA), user account management, OAuth 2.0 / OpenID Connect integrations, and related identity services. IDLink is a demonstration project; it is operated by an individual developer and is not a commercial offering.</p>
<p>By using the Service, you acknowledge that you have read and understood this Privacy Policy.</p>

<h2>2. Who We Are</h2>
<p>The Service is operated by the IDLink developer. For any privacy-related question or request, contact us at <strong><a href="mailto:cedrictiavina426@gmail.com">cedrictiavina426@gmail.com</a></strong>.</p>
<p>Depending on how the Service is used, we may act as a <strong>data controller</strong> for information relating to administrators and platform users, and as a <strong>data processor</strong> when processing end-user information on behalf of a customer using our identity services.</p>

<h2>3. Information We Collect</h2>

<h3>3.1 Account Information</h3>
<ul>
  <li>First and last name</li>
  <li>Email address</li>
  <li>Authentication credentials</li>
  <li>Account status and profile information</li>
  <li>Organization, tenant, or application association</li>
  <li>User roles and permissions</li>
  <li>Account creation and modification dates</li>
</ul>
<p>Passwords are never stored in plain text. Authentication credentials are stored using appropriate cryptographic protection.</p>

<h3>3.2 Authentication and Security Information</h3>
<ul>
  <li>Authentication sessions and authorization tokens</li>
  <li>OAuth 2.0 and OpenID Connect information</li>
  <li>Login and logout events, and authentication failures</li>
  <li>MFA configuration and verification events</li>
  <li>Password reset information</li>
  <li>IP addresses, browser and device information</li>
  <li>Timestamps associated with authentication events</li>
</ul>
<p>Short-lived authentication tokens and authorization artifacts are processed by our identity infrastructure, including <strong>Ory Hydra</strong>, which we use to provide OAuth 2.0 and OpenID Connect functionality.</p>

<h3>3.3 Information From External Identity Providers</h3>
<p>If you choose to sign in with an external provider such as Google or Facebook, we receive the information that the provider makes available to us according to the authorization you grant. This may include:</p>
<ul>
  <li>Name</li>
  <li>Email address</li>
  <li>Provider-specific account identifier</li>
  <li>Profile picture, where provided</li>
</ul>
<p>We never receive your external provider password. We only request basic profile information (<code>openid</code>, <code>email</code>, <code>profile</code>) and use it solely to authenticate you and create or link your IDLink account.</p>

<h3>3.4 Tenant and Application Information</h3>
<p>Customers using the Service to manage their own applications may create organizations or tenants, applications, redirect URIs, OAuth/OIDC client configurations, roles and permissions, and authentication, MFA, and identity-provider settings. Information configured by a customer may include personal information belonging to that customer's users.</p>

<h3>3.5 Logs and Technical Information</h3>
<p>We generate operational and security logs containing information such as IP address, request timestamp, authentication events, application and tenant identifiers, user identifiers, actions performed, success or failure status, and technical error information. Logs are used for security, auditing, troubleshooting, abuse prevention, and service reliability.</p>

<h2>4. How We Use Personal Information</h2>
<ul>
  <li>Providing and operating the Service</li>
  <li>Creating and managing accounts</li>
  <li>Authenticating users and providing SSO and OAuth 2.0 / OpenID Connect functionality</li>
  <li>Managing sessions and authorization</li>
  <li>Providing MFA and other security features</li>
  <li>Processing password resets and sending service-related emails</li>
  <li>Preventing fraud, abuse, and unauthorized access</li>
  <li>Monitoring and investigating security incidents</li>
  <li>Troubleshooting technical problems and maintaining service reliability</li>
  <li>Complying with legal obligations</li>
</ul>
<p>We do not use authentication information for unrelated purposes, and we do not use data obtained from Google or Facebook for advertising.</p>

<h2>5. Legal Bases for Processing</h2>
<p>Where the GDPR applies, we process personal information on one or more of the following legal bases:</p>
<ul>
  <li><strong>Contract:</strong> processing necessary to provide the Service you requested.</li>
  <li><strong>Legitimate interests:</strong> protecting accounts and systems, preventing fraud and abuse, maintaining security and audit records, troubleshooting.</li>
  <li><strong>Consent:</strong> where required, which you may withdraw at any time.</li>
  <li><strong>Legal obligations:</strong> where processing is required by applicable law.</li>
</ul>

<h2>6. Authentication and Ory Hydra</h2>
<p>Our Service uses <strong>Ory Hydra</strong>, an OAuth 2.0 and OpenID Connect authorization server, as part of our identity infrastructure. It processes the information required to handle authorization and authentication flows, maintain consent information, manage OAuth clients, issue and manage authorization-related tokens, and support logout flows. Ory Hydra runs on our own infrastructure.</p>

<h2>7. Cookies and Similar Technologies</h2>
<p>We use cookies and similar technologies that are strictly necessary to maintain authentication sessions, protect against cross-site request forgery and unauthorized access, and operate the Service. We do not use advertising or analytics cookies.</p>

<h2>8. Data Sharing</h2>
<p>We may share personal information with:</p>
<ul>
  <li>Infrastructure providers that host the Service on our behalf</li>
  <li>Authentication providers you choose to use (such as Google or Facebook)</li>
  <li>Our email delivery provider, to send verification and password-reset emails</li>
  <li>Customer organizations, where processing is performed on their behalf</li>
  <li>Legal or regulatory authorities where required by law</li>
</ul>
<p><strong>We do not sell personal information.</strong></p>

<h2>9. Customer-Controlled Data</h2>
<p>When an organization uses our Service to authenticate and manage its own users, that organization may determine which users are created, which information is collected, which applications can access user information, which authentication providers are enabled, and which roles and permissions are assigned. In these situations the organization may act as the controller of its users' personal information while we act as a processor. If you access an application using our Service, your relationship concerning the information collected by that application may primarily be with the organization operating it.</p>

<h2>10. Data Retention</h2>
<p>We retain personal information only for as long as reasonably necessary for the purposes described in this Privacy Policy. Authentication sessions, temporary tokens, and password-reset tokens are kept only for limited periods appropriate to their purpose. When information is no longer required, we delete or anonymize it.</p>

<h2>11. Security</h2>
<p>We implement reasonable technical and organizational measures to protect personal information, including encryption in transit (HTTPS), secure password hashing, access controls, role-based permissions, MFA support, token expiration and revocation, rate limiting and account lockout, and security logging. However, no Internet-based system can guarantee absolute security.</p>

<h2>12. International Data Transfers</h2>
<p>The Service is hosted in the European Union (Paris region) on Oracle Cloud infrastructure. Some service providers we use, including Google, Facebook, and our email provider, may process data in other countries. Where applicable law requires safeguards for international transfers, we rely on appropriate mechanisms such as adequacy decisions or contractual safeguards.</p>

<h2>13. Your Privacy Rights</h2>
<p>Depending on your location and applicable law, you may have the right to access, correct, delete, restrict, or object to the processing of your personal information, to data portability, to withdraw consent, and to lodge a complaint with a data protection authority.</p>
<p>To exercise your rights, contact <a href="mailto:cedrictiavina426@gmail.com">cedrictiavina426@gmail.com</a>. We may need to verify your identity before processing a request.</p>

<h2>14. Data Deletion</h2>
<p>You can request deletion of your account and the associated personal data at any time by emailing <a href="mailto:cedrictiavina426@gmail.com">cedrictiavina426@gmail.com</a> from the address linked to your account, with the subject "Delete my data". We will process the request within 30 days. If you signed in with Google or Facebook, you can also revoke IDLink's access from your Google or Facebook account settings.</p>

<h2>15. Children's Privacy</h2>
<p>The Service is not intended for children under the minimum age required by applicable law. We do not knowingly collect personal information from children. If you believe a child has provided personal information to us, please contact us.</p>

<h2>16. Third-Party Services</h2>
<p>The Service integrates with third-party services, including external identity providers and infrastructure providers. These third parties have their own privacy policies, which we recommend reviewing.</p>

<h2>17. Changes to This Privacy Policy</h2>
<p>We may update this Privacy Policy from time to time. The "Last updated" date at the top indicates when it was most recently revised. When we make material changes, we may notify users through the Service or by email.</p>

<h2>18. Contact</h2>
<p>For questions, requests, or concerns regarding this Privacy Policy, contact <a href="mailto:cedrictiavina426@gmail.com">cedrictiavina426@gmail.com</a>.</p>
</div>
</main>
<footer className="legal-footer">
<div className="legal-footer-inner">
<span>© {new Date().getFullYear()} IDLink</span>
<span>Identity made simpler. Security built in.</span>
<div className="legal-footer-links"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
</div>
</footer>
</div>
    );
}