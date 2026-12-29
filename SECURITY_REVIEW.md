# Security and privacy review

The production API is a narrow read-only gateway for health, process metrics and advisory sources. The loopback profile service and AI provider keys stay local. Do not deploy the full ZIP. A Supabase publishable key is intentionally public. The progress policy restricts access to the authenticated owner at AAL2. Unauthorized reads were denied. Real MFA identities and recovery were not tested on the hosted service.

The preview sandbox permits scripts, with no same-origin permission, form submission, popups or parent navigation. Only public preview resources carry wildcard CORS. A document policy limits remote connections and media. The launcher and hosted site restrict framing. Scripts, dependency updates and every new preview still require review. Preview fixtures are not sign-in surfaces. Legal reports download locally without transmitting field data. Never include credentials in reports.

This review and the dependency audit do not constitute a penetration test, legal certification or guarantee of protection. Consult public/legal.html and the package notices. User counts and page views cannot be inferred from the host health probes.
