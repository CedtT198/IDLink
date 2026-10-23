import { useState, type JSX } from "react";

/**
 * Usage in your form:
 *
 *   const [agreed, setAgreed] = useState(false);
 *   ...
 *   <PrivacyTermsModal agreed={agreed} onAgreedChange={setAgreed} />
 *   ...
 *   <button disabled={!agreed}>Create account</button>
 *
 * `agreed` is fully controlled by the parent, so your form can read/validate
 * it directly (e.g. in a submit handler, or to disable the submit button).
 */

interface PrivacyTermsModalProps {
    agreed: boolean;
    onAgreedChange: (agreed: boolean) => void;
    triggerLabel?: string;
}

type ModalPage = "privacy" | "terms";

export function PrivacyTermsModal({agreed, onAgreedChange, triggerLabel = "Privacy Policy & Terms"}: PrivacyTermsModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [page, setPage] = useState<ModalPage>("privacy");

    const openModal = () => {
        setPage("privacy");
        setIsOpen(true);
    };

    const closeModal = () => setIsOpen(false);

    return (  
        <>
            <button type="button" className="text-primary btn btn-link p-0 align-baseline" onClick={openModal}>
                {triggerLabel}
            </button>

            {isOpen && (
                <>
                    <div className="modal fade show" style={{ display: "block" }} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="modalScrollableTitle">
                        <div className="modal-dialog modal-dialog-scrollable" role="document">
                            <div className="modal-content">
                                <div className="modal-header pb-3 border-1 shadow-sm">
                                    <h4 className="modal-title fw-semibold" id="modalScrollableTitle">
                                        {page === "privacy" ? "Privacy Policy" : "Terms of Service"}
                                        <span className="text-primary fw-normal ms-2" style={{ fontSize: "0.85rem" }}>
                                            ({page === "privacy" ? "1" : "2"} / 2)
                                        </span>
                                    </h4>
                                    <button type="button" className="btn-close" aria-label="Close" onClick={closeModal}/>
                                </div>

                                <div className="modal-body">
                                    {page === "privacy" ? (
                                        <MarkdownBlock text={PRIVACY_POLICY_TEXT} />
                                    ) : (
                                        <MarkdownBlock text={TERMS_TEXT} />
                                    )}
                                </div>

                                <div className="modal-footer d-flex justify-content-between align-items-center flex-wrap gap-2">
                                    <div>
                                        {page === "terms" && (
                                        <div className="form-check">
                                            <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="agreePrivacyTerms"
                                            checked={agreed}
                                            onChange={(e) => onAgreedChange(e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor="agreePrivacyTerms">
                                            I agree to the Privacy Policy &amp; Terms
                                            </label>
                                        </div>
                                        )}
                                    </div>

                                    <div className="d-flex gap-2">
                                        {page === "terms" && (
                                            <button type="button" className="btn btn-dark" onClick={() => setPage("privacy")}>
                                                Previous
                                            </button>
                                        )}
                                        {page === "privacy" ? (
                                            <button type="button" className="btn btn-primary" onClick={() => setPage("terms")}>
                                                Next
                                            </button>
                                        ) : (
                                            <button type="button" className="btn btn-primary" onClick={closeModal}>
                                                I accept
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" />
                </>
            )}
        </>
    );
}

// Minimal markdown renderer (headings, bullet lists, **bold**)
function MarkdownBlock({ text }: { text: string }): JSX.Element {
    return <div>{renderMarkdown(text)}</div>;
}

function renderMarkdown(text: string): JSX.Element[] {
    const lines = text.split("\n").map((l) => l.trim());
    const elements: JSX.Element[] = [];
    let listItems: string[] = [];
    let key = 0;

    const flushList = () => {
        if (listItems.length) {
            elements.push(
                <ul key={`ul-${key++}`} className="mb-3">
                {listItems.map((item, idx) => (
                    <li key={idx}>{renderInline(item)}</li>
                ))}
                </ul>
            );
            listItems = [];
        }
    };

    for (const line of lines) {
        if (line === "") {
            flushList();
            continue;
        }
        if (line.startsWith("### ")) {
            flushList();
            elements.push(
                <h6 key={key++} className="fw-bold mt-3 text-primary d-inline">
                    {renderInline(line.slice(4))}
                </h6>
            );
        } else if (line.startsWith("## ")) {
            flushList();
            elements.push(
                <h5 key={key++} className="fw-bold mt-4 text-primary d-inline">
                    {renderInline(line.slice(3))}
                </h5>
            );
        } else if (line.startsWith("# ")) {
            flushList();
            elements.push(
                <h4 key={key++} className="fw-bold mt-2 text-primary d-inline">
                    {renderInline(line.slice(2))}
                </h4>
            );
        } else if (line.startsWith("* ")) {
            listItems.push(line.slice(2));
        } else {
            flushList();
            elements.push(
                <p key={key++} className="mb-2">
                    {renderInline(line)}
                </p>
            );
        }
    }
    flushList();
    return elements;
}

function renderInline(text: string): JSX.Element[] {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return <span key={i}>{part}</span>;
    });
}

// content
const PRIVACY_POLICY_TEXT = `
**Last updated:** [September 22, 2026]

## 1. Introduction

This Privacy Policy explains how **[Company Name]** ("we", "us", or "our") collects, uses, stores, and protects personal information when you use **[Platform Name]**, our identity and access management platform ("Service").

[Platform Name] provides authentication, authorization, single sign-on (SSO), multi-factor authentication (MFA), user account management, OAuth 2.0 / OpenID Connect integrations, and related identity services.

By using the Service, you acknowledge that you have read and understood this Privacy Policy.

## 2. Who We Are

The Service is operated by:

**[Company Legal Name]**
**Address:** [Company Address]
**Email:** [Privacy Email]
**Website:** [Website URL]

For privacy-related questions or requests, contact us at **[Privacy Email]**.

Depending on how the Service is used, we may act as a **data controller** for information relating to our own customers, administrators, and platform users, and as a **data processor** when processing end-user information on behalf of a customer using our IAM services.

## 3. Information We Collect

Depending on your use of the Service, we may collect the following categories of information.

### 3.1 Account Information

When you create an account, we may collect:

* First and last name
* Email address
* Password credentials or authentication credentials
* Account status
* Profile information
* Organization, tenant, or application association
* User roles and permissions
* Account creation and modification dates

Passwords are not stored in plain text. Authentication credentials are stored using appropriate cryptographic protection.

### 3.2 Authentication and Security Information

To provide secure authentication and authorization, we may process:

* Authentication sessions
* Access, refresh, and authorization tokens
* OAuth 2.0 and OpenID Connect information
* Login and logout events
* MFA configuration and verification events
* Password reset information
* Authentication failures
* Security-related events
* IP addresses
* Browser and device information
* Timestamps associated with authentication events

Short-lived authentication tokens and authorization artifacts may be processed by our identity infrastructure, including **Ory Hydra**, which we use to provide OAuth 2.0 and OpenID Connect functionality.

### 3.3 Information From External Identity Providers

If you choose to authenticate using an external provider such as Google, Microsoft, GitHub, Facebook, or another supported identity provider, we may receive information that the provider makes available to us according to the authorization you grant.

This may include:

* Name
* Email address
* Provider-specific account identifier
* Profile information
* Profile picture, where provided
* Authentication-related information

We do not receive your external provider password.

The information received from an external provider depends on the provider, the scopes requested, and your authorization.

### 3.4 Tenant and Application Information

Customers using the Service to manage their own applications may create:

* Organizations or tenants
* Applications
* Redirect URIs
* OAuth/OIDC client configurations
* Roles and permissions
* Authentication settings
* MFA settings
* Identity provider configurations

Information configured by a customer may include personal information belonging to that customer's users.

### 3.5 Logs and Technical Information

We may generate operational and security logs containing information such as:

* IP address
* Request timestamp
* Authentication events
* Application and tenant identifiers
* User identifiers
* Actions performed
* Success or failure status
* Security events
* Technical error information
* Device or browser information where necessary for security and troubleshooting

Logs are primarily used for security, auditing, troubleshooting, abuse prevention, and service reliability.

## 4. How We Use Personal Information

We use personal information only for legitimate and specified purposes, including:

* Providing and operating the Service
* Creating and managing accounts
* Authenticating users
* Providing SSO and OAuth 2.0 / OpenID Connect functionality
* Managing sessions and authorization
* Providing MFA and other security features
* Processing password resets
* Preventing fraud, abuse, and unauthorized access
* Monitoring and investigating security incidents
* Maintaining service reliability
* Troubleshooting technical problems
* Providing customer support
* Communicating important service-related information
* Complying with legal obligations
* Improving the security and functionality of the Service

We do not use authentication information for unrelated purposes without an appropriate legal basis.

## 5. Legal Bases for Processing

Where the GDPR applies, we process personal information on one or more applicable legal bases, which may include:

### Contract

Processing may be necessary to provide the Service you requested or to perform a contract with you.

### Legitimate Interests

We may process information where necessary for legitimate interests such as:

* Protecting accounts and systems
* Preventing fraud and abuse
* Maintaining service security
* Troubleshooting
* Improving reliability
* Maintaining audit and security records

Where we rely on legitimate interests, we consider the interests and fundamental rights of the individuals concerned.

### Consent

Where required, we may request your consent before processing specific categories of information or using information for specific purposes.

You may withdraw consent where processing is based on consent.

### Legal Obligations

We may process information when necessary to comply with applicable laws, regulations, legal processes, or lawful requests from authorities.

## 6. Authentication and Ory Hydra

Our Service may use **Ory Hydra**, an OAuth 2.0 and OpenID Connect authorization server, as part of our identity infrastructure.

Ory Hydra may process information required to:

* Handle OAuth 2.0 authorization flows
* Handle OpenID Connect flows
* Maintain authorization and consent information
* Manage OAuth clients
* Issue or manage authorization-related tokens
* Support authentication and logout flows

Ory Hydra is an infrastructure component of our Service. Its use does not mean that Ory automatically becomes the controller of all information processed through our platform.

The roles and responsibilities of service providers may vary depending on the specific processing activity and contractual relationship.

## 7. Cookies and Similar Technologies

We may use cookies or similar technologies that are necessary to:

* Maintain authentication sessions
* Maintain security
* Protect against unauthorized access
* Remember authentication-related preferences
* Operate the Service

Where non-essential cookies or similar technologies are used, we will obtain consent where required by applicable law.

## 8. Data Sharing

We may share personal information with:

* Service providers that host or operate infrastructure on our behalf
* Authentication and identity providers selected by you or your organization
* Cloud infrastructure providers
* Monitoring, security, and logging providers
* Customer organizations where the processing is performed on their behalf
* Legal or regulatory authorities where required by law
* Other parties when necessary to protect the rights, security, or property of the Service or its users

We do not sell personal information.

Service providers that process personal information on our behalf are expected to process it only for authorized purposes and to implement appropriate security measures.

## 9. Customer-Controlled Data

When an organization uses our Service to authenticate and manage its own users, that organization may determine:

* Which users are created
* Which information is collected
* Which applications can access user information
* Which authentication providers are enabled
* Which roles and permissions are assigned

In these situations, the organization may act as the controller of its users' personal information while we act as a processor or service provider, depending on the applicable legal and contractual framework.

If you access an application using our Service, your relationship concerning the information collected by that application may primarily be with the organization operating that application.

## 10. Data Retention

We retain personal information only for as long as reasonably necessary for the purposes described in this Privacy Policy, including:

* Providing the Service
* Maintaining account and security records
* Meeting contractual obligations
* Resolving disputes
* Preventing abuse
* Complying with legal obligations

Different categories of information may have different retention periods.

Authentication sessions, temporary tokens, password-reset tokens, and similar security artifacts may be retained only for limited periods appropriate to their purpose.

When information is no longer required, we will delete it, anonymize it, or otherwise securely dispose of it where appropriate.

## 11. Security

We implement reasonable technical and organizational measures designed to protect personal information against unauthorized access, alteration, disclosure, loss, or destruction.

Depending on the system and processing activity, these measures may include:

* Encryption in transit
* Secure password hashing
* Access controls
* Role-based permissions
* Authentication and MFA controls
* Token expiration and revocation
* Security logging
* Monitoring
* Backup and recovery procedures
* Infrastructure isolation
* Security updates and vulnerability management

However, no Internet-based system can guarantee absolute security.

## 12. International Data Transfers

Our Service may use infrastructure or service providers located in countries other than your country of residence.

Where applicable data protection laws require safeguards for international transfers, we will use appropriate mechanisms and safeguards, such as adequacy decisions or applicable contractual safeguards.

## 13. Your Privacy Rights

Depending on your location and applicable law, you may have rights including:

* The right to access your personal information
* The right to correct inaccurate information
* The right to request deletion
* The right to restrict certain processing
* The right to object to certain processing
* The right to data portability
* The right to withdraw consent where processing is based on consent
* The right to lodge a complaint with a competent data protection authority

Some rights may be limited by applicable law or may not apply in every situation.

To exercise your rights, contact us at **[Privacy Email]**.

We may need to verify your identity before processing certain requests.

## 14. Children's Privacy

The Service is not intended for children under the minimum age required by applicable law.

We do not knowingly collect personal information from children in violation of applicable legal requirements.

If you believe that a child has provided personal information to us improperly, please contact us.

## 15. Third-Party Services

The Service may integrate with third-party services, including external identity providers and infrastructure providers.

Those third parties may have their own privacy policies and terms. We recommend reviewing their policies when you use their services.

## 16. Changes to This Privacy Policy

We may update this Privacy Policy from time to time.

When we make material changes, we may notify users through the Service, by email, or through another appropriate method.

The "Last updated" date at the top of this document indicates when this Privacy Policy was most recently revised.

## 17. Contact

For questions, requests, or concerns regarding this Privacy Policy or the processing of your personal information, contact:

**[Company Legal Name]**
**Email:** [Privacy Email]
**Address:** [Company Address]

Where applicable, you may also contact your local data protection authority regarding your rights.
`;

const TERMS_TEXT = `
**Last updated:** [September 22, 2026]

## 1. Introduction

These Terms of Service ("Terms") govern your access to and use of **[Platform Name]** ("Service"), operated by **[Company Legal Name]** ("Company", "we", "us", or "our").

The Service provides identity and access management capabilities, including user authentication, authorization, single sign-on (SSO), OAuth 2.0, OpenID Connect, multi-factor authentication, user management, application management, and related services.

By creating an account, accessing, or using the Service, you agree to these Terms.

If you do not agree with these Terms, you must not use the Service.

## 2. Definitions

For these Terms:

**"Account"** means an account used to access the Service.

**"Customer"** means an individual or organization using the Service to manage its applications, users, tenants, or authentication configuration.

**"End User"** means an individual whose identity or authentication information is processed through a Customer's use of the Service.

**"Application"** means an application configured to use the Service for authentication or authorization.

**"Tenant"** means an isolated organizational environment within the Service.

**"Credentials"** means information used to authenticate an individual, including passwords, MFA credentials, or supported external identity-provider credentials.

**"Customer Data"** means information submitted, configured, or processed by a Customer through the Service.

## 3. Eligibility

You may use the Service only if you are legally capable of entering into a binding agreement under applicable law.

If you use the Service on behalf of an organization, you represent that you have authority to bind that organization to these Terms.

## 4. Accounts

You are responsible for:

* Providing accurate information
* Maintaining the confidentiality of your credentials
* Protecting access to your account
* Using strong and appropriate authentication credentials
* Immediately notifying us of unauthorized access that you become aware of

You must not share your account credentials with unauthorized individuals.

You are responsible for activity performed through your account except where such activity results from a security incident that is not reasonably attributable to you.

## 5. Customer Responsibilities

Customers are responsible for:

* Configuring their applications correctly
* Maintaining valid redirect URIs
* Managing their users and administrators
* Assigning appropriate roles and permissions
* Configuring authentication providers appropriately
* Protecting application credentials and secrets
* Ensuring that their use of the Service complies with applicable laws
* Providing appropriate privacy notices to their End Users where required

Customers must not configure the Service in a way that knowingly facilitates unauthorized access to third-party systems or information.

## 6. Authentication and Authorization

The Service may provide authentication and authorization functionality through OAuth 2.0, OpenID Connect, SSO, MFA, and related protocols.

The Service may use infrastructure such as **Ory Hydra** to implement OAuth 2.0 and OpenID Connect authorization functionality.

Authentication through an external identity provider remains subject to that provider's availability, policies, and authentication mechanisms.

We do not guarantee that every external identity provider will remain available or supported indefinitely.

## 7. Acceptable Use

You agree not to use the Service to:

* Gain unauthorized access to systems, applications, accounts, or data
* Circumvent authentication or authorization controls
* Abuse or manipulate authentication flows
* Create fraudulent identities for malicious purposes
* Conduct phishing or credential theft
* Distribute malware
* Attack or disrupt the Service
* Attempt to bypass security mechanisms
* Use the Service to violate applicable laws
* Process information unlawfully
* Interfere with another user's access to the Service
* Reverse engineer or attempt to extract security credentials, secrets, or cryptographic keys from the Service
* Use the Service to facilitate unauthorized surveillance or abuse

We may investigate suspected violations of these Terms and take appropriate action.

## 8. Application Credentials and Secrets

Customers are responsible for protecting application secrets, API credentials, OAuth client secrets, and other confidential credentials issued through the Service.

You must not expose confidential credentials in:

* Public source repositories
* Client-side applications where they are intended to remain confidential
* Public documentation
* Logs
* URLs
* Publicly accessible files

If you believe that a credential has been compromised, you should revoke or rotate it immediately.

## 9. Availability

We aim to provide a reliable Service, but we do not guarantee that the Service will always be:

* Available
* Uninterrupted
* Error-free
* Free from vulnerabilities
* Compatible with every application, browser, device, or external provider

Maintenance, upgrades, security incidents, infrastructure failures, and third-party service outages may temporarily affect availability.

## 10. Third-Party Services

The Service may integrate with third-party services, including:

* Identity providers
* Cloud infrastructure providers
* Monitoring services
* Email providers
* Authentication providers
* Other external services

Your use of third-party services may be subject to their own terms and policies.

We are not responsible for the availability or policies of third-party services that are outside our control.

## 11. Customer Data

Customers retain their rights in Customer Data they submit to the Service.

You grant us the limited rights necessary to host, process, transmit, secure, and otherwise operate on Customer Data solely for the purpose of providing the Service and fulfilling our contractual or legal obligations.

We do not acquire ownership of Customer Data merely because you use the Service.

## 12. Privacy and Data Protection

Our processing of personal information is described in our **Privacy Policy**.

Where we process personal information on behalf of a Customer, the parties may enter into additional data-processing terms where required.

Customers remain responsible for determining whether their use of the Service complies with applicable privacy and data protection laws.

## 13. Intellectual Property

The Service, including its software, interface, design, documentation, trademarks, and other materials, is owned by or licensed to [Company Legal Name] unless otherwise stated.

These Terms do not transfer ownership of our intellectual property to you.

We grant you a limited, non-exclusive, non-transferable right to use the Service for its intended purpose during the period in which you are authorized to use it.

## 14. Feedback

If you provide suggestions, recommendations, or feedback regarding the Service, you grant us permission to use that feedback without restriction or compensation, provided that doing so does not disclose your confidential information.

## 15. Suspension and Termination

We may suspend or terminate access to the Service when reasonably necessary to:

* Prevent security threats
* Prevent abuse
* Investigate violations of these Terms
* Comply with legal obligations
* Protect users or the Service
* Address non-payment where applicable
* Discontinue the Service

Where reasonably possible, we may provide notice before suspension or termination.

Upon termination, your right to use the Service ends.

Certain provisions of these Terms may survive termination, including provisions concerning intellectual property, limitations of liability, confidentiality, and dispute resolution.

## 16. Disclaimer

To the maximum extent permitted by applicable law, the Service is provided on an "as is" and "as available" basis.

We do not guarantee that the Service will satisfy every particular business or security requirement.

You remain responsible for configuring your applications, authentication flows, authorization rules, credentials, and security policies appropriately.

## 17. Limitation of Liability

To the maximum extent permitted by applicable law, [Company Legal Name] will not be liable for indirect, incidental, special, consequential, or punitive damages arising from or related to your use of the Service.

This may include loss of data, revenue, profits, business opportunities, or service availability.

Nothing in these Terms excludes or limits liability that cannot legally be excluded or limited under applicable law.

## 18. Indemnification

To the extent permitted by applicable law, you agree to indemnify and hold harmless [Company Legal Name] and its officers, employees, and service providers from claims, damages, liabilities, and expenses arising from:

* Your unlawful use of the Service
* Your violation of these Terms
* Your violation of another person's rights
* Your misuse of authentication credentials
* Your applications or Customer Data
* Your failure to properly configure your applications or access controls

## 19. Changes to the Service

We may modify, update, replace, or discontinue features of the Service from time to time.

Where a material change substantially affects your use of the Service, we may provide reasonable notice where appropriate.

## 20. Changes to These Terms

We may update these Terms periodically.

When changes are material, we may notify you through the Service, by email, or by another reasonable method.

Your continued use of the Service after the effective date of revised Terms constitutes acceptance of the revised Terms to the extent permitted by applicable law.

## 21. Governing Law

These Terms are governed by the laws of **[Country / Jurisdiction]**, without regard to conflict-of-law principles.

Any disputes will be subject to the jurisdiction of **[Competent Courts / Jurisdiction]**, unless applicable law requires otherwise.

## 22. Severability

If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions will remain in effect.

The invalid provision will be interpreted or replaced to the extent necessary to make it enforceable while preserving its original purpose as closely as possible.

## 23. Entire Agreement

These Terms, together with the Privacy Policy and any applicable agreements between you and [Company Legal Name], constitute the agreement governing your use of the Service.

## 24. Contact

For questions concerning these Terms, contact:

**[Company Legal Name]**
**Email:** [Legal Email]
**Address:** [Company Address]
`;