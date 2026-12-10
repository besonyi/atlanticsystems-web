# Atlantic Systems website: brief for the rebuild

Dec 10, 2026 · Adrian Manole

## The ask

Catalin Moraru rebuilds the Atlantic Systems website in Astro, with Payload as the content editor. It goes live at atlanticsystems.eu before 31 December 2026. Its job is to win client work: every page leads to one button, **Book a call**.

- **Keep** the dark theme and the blue accents of the first version.
- **Drop** the grainy, vintage ocean and Earth imagery and the radar look. Use sharp, modern photos instead.
- **Drop** everything about travel and aviation. Atlantic Systems does not offer travel or aviation services.
- **Lead** with three equal areas: cybersecurity, software engineering, and government & defence. Then show the company's own product, Iris Defence.
- **Nothing moves to after launch:** all four languages, all pages, at least 6 articles and the team photos ship by 31 December.
- **Catalin decides the design.** This brief sets the requirements, not the look of each page.

## The company

The name always appears with its tagline: **Atlantic Systems · Cybersecurity & Engineering**. Other companies use "Atlantic Systems" too (atlanticsystems.com has been taken since 2005), so the tagline keeps us distinct.

| Item | On the site |
| --- | --- |
| Company | SRL Atlantic Systems, Republic of Moldova |
| Offices | Chișinău and Bucharest, listed side by side; neither is called head office |
| Team size | not shown |
| Co-founders | Adrian Manole, Ștefan Bîstrițchi, Catalin Moraru, each named with a photo |
| Certifications | ISO/IEC 27001 and ISO 9001 |
| Product | Iris Defence (cyber attack simulation and security posture) |
| Public contact | hello@atlanticsystems.eu only: no phone, no street address |
| Logo | none yet: Catalin designs a wordmark with the tagline |

Atlantic also has a crypto tracing product. It stays private and does not appear on the site.

## Look and feel

The site is dark, technical, precise and big-company in scale. Catalin makes the design decisions inside these limits.

**Keep**

- **Dark theme on every page.** Deep navy-black backgrounds (around #04070c to #10263b) with light grey text.
- **Blue accents.** A bright tech blue (around #3fa9ff) for highlights and a deeper blue (around #1e5fa8) for main buttons.
- **The feel of three reference companies:** Palantir for precision and restraint, Anduril for a few cinematic moments, Lockheed Martin for institutional scale.
- **Big, confident headlines and calm body text.** Every font must support Cyrillic for the Russian version.
- **Fast on phones.** Motion respects the reduced-motion setting.

**Do not use**

- Grainy, film-look or vintage photos, or Earth, ocean, coastline and storm imagery.
- The radar, flight-strip and air-traffic control theme of the first version.

**Photos**

- Sharp, modern and high quality, in clean light with natural, slightly cool colour.
- **The team shoots them** before 20 December, following Claude's shot list: portraits of the three co-founders, the team at work, the Chișinău office, screens and hardware.
- Licensed stock photos fill the remaining gaps, with proof of each licence kept in the repository.

## What the site offers

Services come first and Iris Defence second, on the home page and in the menu.

**Three equal service areas**

1. **Cybersecurity:** security operations and monitoring, penetration testing and red team, compliance, incident response, cloud security, industrial systems security.
2. **Software engineering:** critical systems built for clients, cloud and platform engineering, data and AI, modernising old systems.
3. **Government & defence:** with critical infrastructure and energy next to it.

Finance, healthcare and technology companies appear as further industries.

**Iris Defence (Products)**

- Its own page under a Products menu. It simulates cyber attacks and assesses an organisation's security posture.
- Shows real screenshots of the newest Iris console with demo data. Real customer domains are replaced (for example with portal.acme.io), as in the pitch deck.
- No prices and no usage figures. The button is **Request a demo**, which opens the same booking calendar.

**No travel or aviation anywhere**

Remove every trace from the first version, in all four languages: the Aviation & Airlines industry, the airline project examples (for example the NDC fare platform), travel security work (booking and loyalty fraud, airport systems), the role "Delivery Lead, Aviation", and every aviation mention in texts and articles.

## Audiences and pages

Client buyers come first. Tender evaluators and job candidates each get a clear path of their own.

| Audience | Who | What they do on the site |
| --- | --- | --- |
| Buyers (main) | CTOs, security chiefs, heads of engineering at banks, hospitals, government bodies, energy operators, software companies | Understand the services, then book a call |
| Tender evaluators | Procurement for government, defence and large contracts | Check certifications, security practices and company details |
| Candidates | Engineers, security specialists, sales | Find a real open role and apply |

| Page | What is on it |
| --- | --- |
| Home | Services first, then Iris Defence, proof, Book a call |
| Services | Cybersecurity, Software Engineering, Government & Defence, each with sub-pages |
| Industries | Government & Defence, Critical Infrastructure & Energy, Financial Services, Healthcare, Technology & Software |
| Products | Iris Defence, with Request a demo |
| Work | Iris Defence pilots and partners and backers at launch; anonymised client projects added later |
| Trust Center | ISO/IEC 27001 and ISO 9001, each with issuer, certificate number and valid-until date; security practices; responsible disclosure |
| Insights | At least 6 articles at launch |
| Company | About, Leadership (three co-founders), Offices (Chișinău, Bucharest) |
| Careers | Life at Atlantic and four open roles: security engineer / pentester, SOC analyst, full-stack / backend engineer, sales / business development |
| Contact | Book a call (Cal.com), urgent security incident form, hello@atlanticsystems.eu |
| Legal | Privacy, Terms, Responsible Disclosure |

## Content

Claude writes all the text in all four languages. Every claim on the site must be true.

- **Languages:** English (default), Romanian, Russian, French, all four at launch. The language is in the address (`/en/`, `/ro/`, `/ru/`, `/fr/`).
- **Articles:** at least 6 at launch, two per area. Cybersecurity: NIS2 readiness, and pentest versus red team. Engineering: modernising legacy systems, and one more. Government & defence: securing public institutions, and one more.
- **No invented clients, logos, testimonials or numbers.** Client projects are added only once approved, and anonymised.
- **No usage figures** for Iris Defence, and no team size.
- **Partners and backers** (CyberCore Research Center, UTM) and press coverage (Teleradio Moldova, ONE TV): whether to show their names or logos is still open.
- **Certificates:** Adrian sends the ISO certificates so the issuer, number and expiry date are copied exactly.

## Technology

Astro builds the public site as plain, fast HTML pages. Payload is the content editor behind it. Publishing in Payload triggers a rebuild, and the site updates within a minute or two. Visitors never touch the database.

| Part | Choice | Why |
| --- | --- | --- |
| Public site | Astro, static output | Fastest pages, best for SEO |
| Content editor | Payload CMS 3 with PostgreSQL 16, private admin | The team edits pages, articles, roles and certificates without code |
| Rebuild | Payload publish → webhook → Astro build → swap in | Content changes go live on their own |
| Languages | Astro i18n routing, four locales | `/en/ /ro/ /ru/ /fr/`, each page with proper language tags for search engines |
| Booking | Cal.com, round robin between Adrian and Ștefan | One calendar for intro calls and Iris Defence demos; event types "Intro call" and "Iris Defence demo" |
| Form email | Amazon SES, in a new AWS account for Atlantic | Sends incident reports and job applications |
| Inbound email | Forwarding (ImprovMX or Cloudflare Email Routing) | hello@, careers@ and security@ go to the founders' own inboxes |
| Analytics | PostHog EU cloud, cookieless (memory-only) | Page views and bookings counted, no cookies, so no cookie banner and no session replays |
| Hosting | The existing VPS 185.185.80.24, behind its Caddy with HTTPS | Already running, no new cost |
| Domains | atlanticsystems.eu main; .md and .ro redirect to it | Protects the name in both countries |

**The first version's code** (Next.js + Payload, repository `atlantic-systems`) holds a working Payload setup to reuse: content types for capabilities, industries, articles, roles, applications, CVs, certifications, leaders, locations, legal pages, media, enquiries and incident reports, plus admin roles and login lockout. Its pages are not reused.

**Forms**

- **Book a call / Request a demo:** the embedded Cal.com calendar, with no form of our own.
- **Job application with CV upload:** stored in Payload, CV kept private on the server, emailed to careers@.
- **Security incident:** marked urgent and emailed straight away to security@.
- Every form has rate limiting, input checks and spam protection. With a static site, the forms post to a small endpoint on the Payload server.

**Security** (the company sells security, so the site must show it)

- The Payload admin locks out after repeated failed logins, has role-based access, and ideally sits on its own subdomain.
- Strict browser security headers, HSTS, and a `security.txt` file for responsible disclosure.
- The database is never reachable from the internet. No secrets in the code: only in the server's environment file.
- Nothing else on the shared VPS may be touched. Other projects use ports 80, 443, 5433, 8080, 8090, 8091 and 8444.
- **Fully separate accounts:** AWS, PostHog, Cal.com and the domain registrar all belong to Atlantic Systems and share nothing with any other company Adrian works with.

**Setup tasks**

- [ ] Buy atlanticsystems.eu, .md and .ro
- [ ] Point DNS to the VPS; set up email forwarding and SES sending (SPF, DKIM, DMARC)
- [ ] New AWS account, then SES verified for the domain and moved out of the sandbox
- [ ] New PostHog organisation on EU cloud
- [ ] Cal.com team with Adrian and Ștefan, and the two event types
- [ ] Server access and the repository for Catalin

## Launch plan

The site goes live before 31 December 2026 with nothing moved to after launch. That is about three weeks including the holidays, so every task below has a firm date.

| By | Task | Who |
| --- | --- | --- |
| 14 Dec | Buy domains, DNS, email forwarding, new AWS and PostHog accounts, Cal.com team | Adrian |
| 14 Dec | Send the ISO 27001 and ISO 9001 certificates and the details of the four open roles | Adrian |
| 14 Dec | Shot list for the photo shoot | Claude |
| 17 Dec | All page texts in English, then Romanian, Russian and French | Claude |
| 18 Dec | Astro + Payload set up on the VPS on a test address; design of the home page and one inner page | Catalin |
| 20 Dec | Photo shoot done and photos handed over | Team |
| 21 Dec | At least 6 articles in all four languages | Claude |
| 23 Dec | All pages built in all four languages, forms and booking working | Catalin |
| 28 Dec | Final checks: phones, speed, links, forms, translations, security headers | Catalin, Claude |
| 30 Dec | Live on atlanticsystems.eu | Catalin |

Catalin decides the design. He does not need sign-off at each step.

## Open question

- [ ] Partners and backers (CyberCore Research Center, UTM) and press (Teleradio Moldova, ONE TV): show their names, their logos, or nothing?
