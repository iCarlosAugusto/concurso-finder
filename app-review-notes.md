# App Review Notes — Concursos Finder 1.0.1

Paste everything between the two lines below into App Store Connect → App Review Information → Notes
(limit: 4,000 characters). Replace the [brackets] first.

---

1. SCREEN RECORDING
[LINK TO THE VIDEO — iCloud/Google Drive/YouTube unlisted, public access, no login]
Recorded on a physical [iPhone model], iOS [version]. It starts at launch and shows: browsing open exams, search and filters, exam details, following an exam, turning on reminders, adding to the calendar, the "Acompanhando" tab and the "Conta" tab (alerts, official sources, privacy policy, terms).
- Account registration/login/deletion: the app has no accounts, registration or login, so there is no account deletion flow.
- User-generated content: none.
- Paid content: none. All features are free and there are no In-App Purchases in this version.

2. PURPOSE AND TARGET AUDIENCE
Concursos Finder helps people in Brazil who are preparing for public-sector job exams ("concursos públicos") find selection processes with open registration and not miss deadlines. These notices are scattered across hundreds of official gazettes. The app gathers them into one filterable list, links each one to the official publication, and sends reminders before registration closes and before the exam.
Audience: Brazilian adults (students, job seekers, public servants) looking for public-sector jobs.

3. HOW TO USE (no login, credentials or sample files needed)
- "Concursos" tab: list of exams with open registration. Use search or the filter button (state, education level, job area, deadline). Tap an exam to see the registration period, vacancies, salary and the link to the official notice, and to share it, add it to the calendar or tap "Acompanhar" (follow).
- "Acompanhando" tab: followed exams with a deadline countdown. Mark "Já me inscrevi" and enter the exam date to get an exam-day reminder.
- "Conta" tab: "Alertas" lets the user pick states to be notified about new exams; "Fontes oficiais" links to the official publications the data comes from; it also has the privacy policy and terms of use. Each exam detail screen has a "Fonte oficial" section linking to the original official publication.
Optional permissions: notifications (local only), background refresh (checks for new exams) and calendar (opens the system event editor; the app does not read the calendar). The app works if they are denied.

4. EXTERNAL SERVICES
- GitHub Pages: hosts the public JSON feed of exams that the app downloads. The request only receives data and sends no user information.
- The feed is built daily by our own scripts (GitHub Actions) from public official sources: the Querido Diário API (Open Knowledge Brasil) for municipal official gazettes; INLABS (Imprensa Nacional) for the Diário Oficial da União, Section 3; and the public open-registration pages of examination boards (e.g. Cebraspe, IBGP, Objetiva).
- On-device Apple frameworks only: notifications, background tasks, EventKit UI, StoreKit review prompt.
No authentication, payment, advertising, analytics, tracking or AI services are used. No personal data is collected: everything the user saves stays on the device.

5. REGIONAL DIFFERENCES
The content is about Brazilian public-sector exams and the interface is in Brazilian Portuguese, so the app is intended for users in Brazil. The features and content are the same in every region; nothing is enabled or restricted by region.

6. REGULATED INDUSTRY / THIRD-PARTY MATERIAL
The app does not operate in a regulated industry and is not a government service. It is an independent aggregator and states in the app (exam list, exam detail screen, "Conta" tab and Terms of Use) that it has no affiliation with government bodies or examination boards and does not handle registrations. All content comes from official public publications (official gazettes are public records in Brazil, see Law 12.527/2011), and each item links to the original official source. No protected third-party material is used.

Contact: rickfontes007@gmail.com

---
