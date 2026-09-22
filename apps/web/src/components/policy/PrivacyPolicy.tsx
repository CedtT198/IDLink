export function PrivacyPolicy() {
    return (
        <>
            <button type="button" className="text-primary" data-bs-toggle="modal" data-bs-target="#modalScrollable">
                Privacy Policy & Terms
            </button>
    
            <div className="modal fade" id="modalScrollable" tabIndex={-5} aria-hidden="true">
                <div className="modal-dialog modal-dialog-scrollable" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="modalScrollableTitle">Privacy Policy & Terms of Service</h5>
                        </div>
                        <div className="modal-body">
                            <p>
                                # Privacy Policy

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

                                * First and last name;
                                * Email address;
                                * Password credentials or authentication credentials;
                                * Account status;
                                * Profile information;
                                * Organization, tenant, or application association;
                                * User roles and permissions;
                                * Account creation and modification dates.

                                Passwords are not stored in plain text. Authentication credentials are stored using appropriate cryptographic protection.

                                ### 3.2 Authentication and Security Information

                                To provide secure authentication and authorization, we may process:

                                * Authentication sessions;
                                * Access, refresh, and authorization tokens;
                                * OAuth 2.0 and OpenID Connect information;
                                * Login and logout events;
                                * MFA configuration and verification events;
                                * Password reset information;
                                * Authentication failures;
                                * Security-related events;
                                * IP addresses;
                                * Browser and device information;
                                * Timestamps associated with authentication events.

                                Short-lived authentication tokens and authorization artifacts may be processed by our identity infrastructure, including **Ory Hydra**, which we use to provide OAuth 2.0 and OpenID Connect functionality.

                                ### 3.3 Information From External Identity Providers

                                If you choose to authenticate using an external provider such as Google, Microsoft, GitHub, Facebook, or another supported identity provider, we may receive information that the provider makes available to us according to the authorization you grant.

                                This may include:

                                * Name;
                                * Email address;
                                * Provider-specific account identifier;
                                * Profile information;
                                * Profile picture, where provided;
                                * Authentication-related information.

                                We do not receive your external provider password.

                                The information received from an external provider depends on the provider, the scopes requested, and your authorization.

                                ### 3.4 Tenant and Application Information

                                Customers using the Service to manage their own applications may create:

                                * Organizations or tenants;
                                * Applications;
                                * Redirect URIs;
                                * OAuth/OIDC client configurations;
                                * Roles and permissions;
                                * Authentication settings;
                                * MFA settings;
                                * Identity provider configurations.

                                Information configured by a customer may include personal information belonging to that customer's users.

                                ### 3.5 Logs and Technical Information

                                We may generate operational and security logs containing information such as:

                                * IP address;
                                * Request timestamp;
                                * Authentication events;
                                * Application and tenant identifiers;
                                * User identifiers;
                                * Actions performed;
                                * Success or failure status;
                                * Security events;
                                * Technical error information;
                                * Device or browser information where necessary for security and troubleshooting.

                                Logs are primarily used for security, auditing, troubleshooting, abuse prevention, and service reliability.

                                ## 4. How We Use Personal Information

                                We use personal information only for legitimate and specified purposes, including:

                                * Providing and operating the Service;
                                * Creating and managing accounts;
                                * Authenticating users;
                                * Providing SSO and OAuth 2.0 / OpenID Connect functionality;
                                * Managing sessions and authorization;
                                * Providing MFA and other security features;
                                * Processing password resets;
                                * Preventing fraud, abuse, and unauthorized access;
                                * Monitoring and investigating security incidents;
                                * Maintaining service reliability;
                                * Troubleshooting technical problems;
                                * Providing customer support;
                                * Communicating important service-related information;
                                * Complying with legal obligations;
                                * Improving the security and functionality of the Service.

                                We do not use authentication information for unrelated purposes without an appropriate legal basis.

                                ## 5. Legal Bases for Processing

                                Where the GDPR applies, we process personal information on one or more applicable legal bases, which may include:

                                ### Contract

                                Processing may be necessary to provide the Service you requested or to perform a contract with you.

                                ### Legitimate Interests

                                We may process information where necessary for legitimate interests such as:

                                * Protecting accounts and systems;
                                * Preventing fraud and abuse;
                                * Maintaining service security;
                                * Troubleshooting;
                                * Improving reliability;
                                * Maintaining audit and security records.

                                Where we rely on legitimate interests, we consider the interests and fundamental rights of the individuals concerned.

                                ### Consent

                                Where required, we may request your consent before processing specific categories of information or using information for specific purposes.

                                You may withdraw consent where processing is based on consent.

                                ### Legal Obligations

                                We may process information when necessary to comply with applicable laws, regulations, legal processes, or lawful requests from authorities.

                                ## 6. Authentication and Ory Hydra

                                Our Service may use **Ory Hydra**, an OAuth 2.0 and OpenID Connect authorization server, as part of our identity infrastructure.

                                Ory Hydra may process information required to:

                                * Handle OAuth 2.0 authorization flows;
                                * Handle OpenID Connect flows;
                                * Maintain authorization and consent information;
                                * Manage OAuth clients;
                                * Issue or manage authorization-related tokens;
                                * Support authentication and logout flows.

                                Ory Hydra is an infrastructure component of our Service. Its use does not mean that Ory automatically becomes the controller of all information processed through our platform.

                                The roles and responsibilities of service providers may vary depending on the specific processing activity and contractual relationship.

                                ## 7. Cookies and Similar Technologies

                                We may use cookies or similar technologies that are necessary to:

                                * Maintain authentication sessions;
                                * Maintain security;
                                * Protect against unauthorized access;
                                * Remember authentication-related preferences;
                                * Operate the Service.

                                Where non-essential cookies or similar technologies are used, we will obtain consent where required by applicable law.

                                ## 8. Data Sharing

                                We may share personal information with:

                                * Service providers that host or operate infrastructure on our behalf;
                                * Authentication and identity providers selected by you or your organization;
                                * Cloud infrastructure providers;
                                * Monitoring, security, and logging providers;
                                * Customer organizations where the processing is performed on their behalf;
                                * Legal or regulatory authorities where required by law;
                                * Other parties when necessary to protect the rights, security, or property of the Service or its users.

                                We do not sell personal information.

                                Service providers that process personal information on our behalf are expected to process it only for authorized purposes and to implement appropriate security measures.

                                ## 9. Customer-Controlled Data

                                When an organization uses our Service to authenticate and manage its own users, that organization may determine:

                                * Which users are created;
                                * Which information is collected;
                                * Which applications can access user information;
                                * Which authentication providers are enabled;
                                * Which roles and permissions are assigned.

                                In these situations, the organization may act as the controller of its users' personal information while we act as a processor or service provider, depending on the applicable legal and contractual framework.

                                If you access an application using our Service, your relationship concerning the information collected by that application may primarily be with the organization operating that application.

                                ## 10. Data Retention

                                We retain personal information only for as long as reasonably necessary for the purposes described in this Privacy Policy, including:

                                * Providing the Service;
                                * Maintaining account and security records;
                                * Meeting contractual obligations;
                                * Resolving disputes;
                                * Preventing abuse;
                                * Complying with legal obligations.

                                Different categories of information may have different retention periods.

                                Authentication sessions, temporary tokens, password-reset tokens, and similar security artifacts may be retained only for limited periods appropriate to their purpose.

                                When information is no longer required, we will delete it, anonymize it, or otherwise securely dispose of it where appropriate.

                                ## 11. Security

                                We implement reasonable technical and organizational measures designed to protect personal information against unauthorized access, alteration, disclosure, loss, or destruction.

                                Depending on the system and processing activity, these measures may include:

                                * Encryption in transit;
                                * Secure password hashing;
                                * Access controls;
                                * Role-based permissions;
                                * Authentication and MFA controls;
                                * Token expiration and revocation;
                                * Security logging;
                                * Monitoring;
                                * Backup and recovery procedures;
                                * Infrastructure isolation;
                                * Security updates and vulnerability management.

                                However, no Internet-based system can guarantee absolute security.

                                ## 12. International Data Transfers

                                Our Service may use infrastructure or service providers located in countries other than your country of residence.

                                Where applicable data protection laws require safeguards for international transfers, we will use appropriate mechanisms and safeguards, such as adequacy decisions or applicable contractual safeguards.

                                ## 13. Your Privacy Rights

                                Depending on your location and applicable law, you may have rights including:

                                * The right to access your personal information;
                                * The right to correct inaccurate information;
                                * The right to request deletion;
                                * The right to restrict certain processing;
                                * The right to object to certain processing;
                                * The right to data portability;
                                * The right to withdraw consent where processing is based on consent;
                                * The right to lodge a complaint with a competent data protection authority.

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

                            </p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-dark" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}