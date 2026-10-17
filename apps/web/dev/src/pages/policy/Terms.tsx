import './LegalPages.css';

export function Terms() {
    return (
        <div className="legal-page legal-terms">
<header className="legal-header">
<div className="legal-nav-wrap">
<a className="legal-brand" href="/" aria-label="IDLink home">ID<span>Link</span></a>
<nav className="legal-nav" aria-label="Main navigation"><a href="/">Home</a><a href="/privacy">Privacy Policy</a></nav>
</div>
</header>
<section className="legal-hero">
<div className="legal-hero-inner">
<div className="legal-eyebrow"><span className="legal-eyebrow-dot"></span> IDLink · Legal</div>

<h1>Terms of Service</h1>
<p className="muted"><strong>Last updated:</strong> October 17, 2026</p>
</div>
</section>
<main className="legal-content">
<div className="legal-content-inner">

<h2>1. Introduction</h2>
<p>These Terms of Service ("Terms") govern your access to and use of <strong>IDLink</strong> (the "Service"), operated by the IDLink developer ("we", "us", or "our"). IDLink is a demonstration project and is provided without any service commitment.</p>
<p>The Service provides identity and access management capabilities, including user authentication, authorization, single sign-on (SSO), OAuth 2.0, OpenID Connect, multi-factor authentication, user management, application management, and related services.</p>
<p>By creating an account, accessing, or using the Service, you agree to these Terms. If you do not agree, you must not use the Service.</p>

<h2>2. Definitions</h2>
<ul>
  <li><strong>"Account"</strong> means an account used to access the Service.</li>
  <li><strong>"Customer"</strong> means an individual or organization using the Service to manage its applications, users, tenants, or authentication configuration.</li>
  <li><strong>"End User"</strong> means an individual whose identity or authentication information is processed through a Customer's use of the Service.</li>
  <li><strong>"Application"</strong> means an application configured to use the Service for authentication or authorization.</li>
  <li><strong>"Tenant"</strong> means an isolated organizational environment within the Service.</li>
  <li><strong>"Credentials"</strong> means information used to authenticate an individual, including passwords, MFA credentials, or supported external identity-provider credentials.</li>
  <li><strong>"Customer Data"</strong> means information submitted, configured, or processed by a Customer through the Service.</li>
</ul>

<h2>3. Eligibility</h2>
<p>You may use the Service only if you are legally capable of entering into a binding agreement under applicable law. If you use the Service on behalf of an organization, you represent that you have authority to bind that organization to these Terms.</p>

<h2>4. Accounts</h2>
<p>You are responsible for providing accurate information, maintaining the confidentiality of your credentials, protecting access to your account, using strong authentication credentials, and notifying us of any unauthorized access you become aware of. You must not share your account credentials with unauthorized individuals.</p>

<h2>5. Customer Responsibilities</h2>
<p>Customers are responsible for configuring their applications correctly, maintaining valid redirect URIs, managing their users and administrators, assigning appropriate roles and permissions, configuring authentication providers appropriately, protecting application credentials and secrets, complying with applicable laws, and providing appropriate privacy notices to their End Users where required.</p>

<h2>6. Authentication and Authorization</h2>
<p>The Service provides authentication and authorization through OAuth 2.0, OpenID Connect, SSO, MFA, and related protocols, using infrastructure such as <strong>Ory Hydra</strong>. Authentication through an external identity provider (such as Google or Facebook) remains subject to that provider's availability, policies, and mechanisms. We do not guarantee that any external provider will remain available or supported.</p>

<h2>7. Acceptable Use</h2>
<p>You agree not to use the Service to:</p>
<ul>
  <li>Gain unauthorized access to systems, applications, accounts, or data</li>
  <li>Circumvent authentication or authorization controls</li>
  <li>Abuse or manipulate authentication flows</li>
  <li>Create fraudulent identities for malicious purposes</li>
  <li>Conduct phishing or credential theft, or distribute malware</li>
  <li>Attack or disrupt the Service, or attempt to bypass its security mechanisms</li>
  <li>Violate applicable laws or process information unlawfully</li>
  <li>Interfere with another user's access to the Service</li>
  <li>Extract security credentials, secrets, or cryptographic keys from the Service</li>
</ul>
<p>We may investigate suspected violations of these Terms and take appropriate action.</p>

<h2>8. Application Credentials and Secrets</h2>
<p>Customers are responsible for protecting application secrets, API credentials, OAuth client secrets, and other confidential credentials issued through the Service. You must not expose confidential credentials in public source repositories, client-side applications where they are meant to remain confidential, public documentation, logs, URLs, or publicly accessible files. If you believe a credential has been compromised, revoke or rotate it immediately.</p>

<h2>9. Availability</h2>
<p>The Service is a demonstration project hosted on free-tier infrastructure. We do not guarantee that the Service will be available, uninterrupted, error-free, free from vulnerabilities, or compatible with every application, browser, device, or external provider. Maintenance, upgrades, security incidents, infrastructure failures, and third-party outages may affect availability, and the Service or its data may be reset or discontinued at any time.</p>

<h2>10. Third-Party Services</h2>
<p>The Service integrates with third-party services, including identity providers, cloud infrastructure providers, and email providers. Your use of those services may be subject to their own terms and policies. We are not responsible for the availability or policies of third-party services outside our control.</p>

<h2>11. Customer Data</h2>
<p>Customers retain their rights in Customer Data they submit to the Service. You grant us the limited rights necessary to host, process, transmit, secure, and otherwise operate on Customer Data solely to provide the Service and fulfill our legal obligations. We do not acquire ownership of Customer Data merely because you use the Service.</p>

<h2>12. Privacy and Data Protection</h2>
<p>Our processing of personal information is described in our <a href="/privacy.html">Privacy Policy</a>. Customers remain responsible for determining whether their use of the Service complies with applicable privacy and data protection laws.</p>

<h2>13. Intellectual Property</h2>
<p>The Service, including its software, interface, design, documentation, and trademarks, is owned by or licensed to the IDLink developer unless otherwise stated. These Terms do not transfer ownership of our intellectual property to you. We grant you a limited, non-exclusive, non-transferable right to use the Service for its intended purpose while you are authorized to use it.</p>

<h2>14. Feedback</h2>
<p>If you provide suggestions or feedback regarding the Service, you grant us permission to use that feedback without restriction or compensation, provided that doing so does not disclose your confidential information.</p>

<h2>15. Suspension and Termination</h2>
<p>We may suspend or terminate access to the Service when reasonably necessary to prevent security threats or abuse, investigate violations of these Terms, comply with legal obligations, protect users or the Service, or discontinue the Service. Where reasonably possible, we may provide notice beforehand. Upon termination, your right to use the Service ends. Provisions on intellectual property, limitation of liability, and disputes survive termination.</p>

<h2>16. Disclaimer</h2>
<p>To the maximum extent permitted by applicable law, the Service is provided on an "as is" and "as available" basis. We do not guarantee that the Service will satisfy every business or security requirement. You remain responsible for configuring your applications, authentication flows, authorization rules, credentials, and security policies appropriately.</p>

<h2>17. Limitation of Liability</h2>
<p>To the maximum extent permitted by applicable law, we will not be liable for indirect, incidental, special, consequential, or punitive damages arising from or related to your use of the Service, including loss of data, revenue, profits, business opportunities, or service availability. Nothing in these Terms excludes or limits liability that cannot legally be excluded or limited.</p>

<h2>18. Indemnification</h2>
<p>To the extent permitted by applicable law, you agree to indemnify and hold harmless the IDLink developer from claims, damages, liabilities, and expenses arising from your unlawful use of the Service, your violation of these Terms or of another person's rights, your misuse of authentication credentials, your applications or Customer Data, or your failure to properly configure your applications or access controls.</p>

<h2>19. Changes to the Service</h2>
<p>We may modify, update, replace, or discontinue features of the Service from time to time.</p>

<h2>20. Changes to These Terms</h2>
<p>We may update these Terms periodically. The "Last updated" date at the top indicates the latest revision. Your continued use of the Service after the effective date of revised Terms constitutes acceptance of them to the extent permitted by applicable law.</p>

<h2>21. Governing Law</h2>
<p>These Terms are governed by the laws applicable in the jurisdiction where the operator of the Service resides, without regard to conflict-of-law principles, unless mandatory consumer protection law of your place of residence requires otherwise.</p>

<h2>22. Severability</h2>
<p>If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions remain in effect, and the invalid provision will be interpreted or replaced to the extent necessary to make it enforceable while preserving its original purpose.</p>

<h2>23. Entire Agreement</h2>
<p>These Terms, together with the Privacy Policy and any applicable agreements between you and the IDLink developer, constitute the agreement governing your use of the Service.</p>

<h2>24. Contact</h2>
<p>For questions concerning these Terms, contact <a href="mailto:cedrictiavina426@gmail.com">cedrictiavina426@gmail.com</a>.</p>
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