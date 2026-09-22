export function Terms() {
    return (
        <>
            <a type="button" className="text-primary" data-bs-toggle="modal" data-bs-target="#modalScrollable">
                Privacy Policy & Terms
            </a>
    
            <div className="modal fade" id="modalScrollable"  aria-hidden="true">
                <div className="modal-dialog modal-dialog-scrollable" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="modalScrollableTitle">Privacy Policy & Terms of Service</h5>
                        </div>
                        <div className="modal-body">
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-dark" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>

            <p>
                # Terms of Service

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

                * Providing accurate information;
                * Maintaining the confidentiality of your credentials;
                * Protecting access to your account;
                * Using strong and appropriate authentication credentials;
                * Immediately notifying us of unauthorized access that you become aware of.

                You must not share your account credentials with unauthorized individuals.

                You are responsible for activity performed through your account except where such activity results from a security incident that is not reasonably attributable to you.

                ## 5. Customer Responsibilities

                Customers are responsible for:

                * Configuring their applications correctly;
                * Maintaining valid redirect URIs;
                * Managing their users and administrators;
                * Assigning appropriate roles and permissions;
                * Configuring authentication providers appropriately;
                * Protecting application credentials and secrets;
                * Ensuring that their use of the Service complies with applicable laws;
                * Providing appropriate privacy notices to their End Users where required.

                Customers must not configure the Service in a way that knowingly facilitates unauthorized access to third-party systems or information.

                ## 6. Authentication and Authorization

                The Service may provide authentication and authorization functionality through OAuth 2.0, OpenID Connect, SSO, MFA, and related protocols.

                The Service may use infrastructure such as **Ory Hydra** to implement OAuth 2.0 and OpenID Connect authorization functionality.

                Authentication through an external identity provider remains subject to that provider's availability, policies, and authentication mechanisms.

                We do not guarantee that every external identity provider will remain available or supported indefinitely.

                ## 7. Acceptable Use

                You agree not to use the Service to:

                * Gain unauthorized access to systems, applications, accounts, or data;
                * Circumvent authentication or authorization controls;
                * Abuse or manipulate authentication flows;
                * Create fraudulent identities for malicious purposes;
                * Conduct phishing or credential theft;
                * Distribute malware;
                * Attack or disrupt the Service;
                * Attempt to bypass security mechanisms;
                * Use the Service to violate applicable laws;
                * Process information unlawfully;
                * Interfere with another user's access to the Service;
                * Reverse engineer or attempt to extract security credentials, secrets, or cryptographic keys from the Service;
                * Use the Service to facilitate unauthorized surveillance or abuse.

                We may investigate suspected violations of these Terms and take appropriate action.

                ## 8. Application Credentials and Secrets

                Customers are responsible for protecting application secrets, API credentials, OAuth client secrets, and other confidential credentials issued through the Service.

                You must not expose confidential credentials in:

                * Public source repositories;
                * Client-side applications where they are intended to remain confidential;
                * Public documentation;
                * Logs;
                * URLs;
                * Publicly accessible files.

                If you believe that a credential has been compromised, you should revoke or rotate it immediately.

                ## 9. Availability

                We aim to provide a reliable Service, but we do not guarantee that the Service will always be:

                * Available;
                * Uninterrupted;
                * Error-free;
                * Free from vulnerabilities;
                * Compatible with every application, browser, device, or external provider.

                Maintenance, upgrades, security incidents, infrastructure failures, and third-party service outages may temporarily affect availability.

                ## 10. Third-Party Services

                The Service may integrate with third-party services, including:

                * Identity providers;
                * Cloud infrastructure providers;
                * Monitoring services;
                * Email providers;
                * Authentication providers;
                * Other external services.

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

                * Prevent security threats;
                * Prevent abuse;
                * Investigate violations of these Terms;
                * Comply with legal obligations;
                * Protect users or the Service;
                * Address non-payment where applicable;
                * Discontinue the Service.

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

                * Your unlawful use of the Service;
                * Your violation of these Terms;
                * Your violation of another person's rights;
                * Your misuse of authentication credentials;
                * Your applications or Customer Data;
                * Your failure to properly configure your applications or access controls.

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

            </p>
        </>
    )
}