# Speak2Connect Portal

An agency portal for Speak2Connect: freelancer profiles and availability, daily timesheets, and weekly payslips, with an admin view for HR.

Live versions:
- **Live portal (saves to Firebase):** https://portal.speak-2-connect.com (admin sign-in: https://portal.speak-2-connect.com/#admin)
- The old address https://aenexyz.github.io/Speak2Connect-Portal/ redirects to the portal.
- **Custom domain:** DNS is on Cloudflare, with a `CNAME` record `portal` → `aenexyz.github.io` set to **DNS only** (grey cloud). The `CNAME` file in this repository tells GitHub Pages to serve the site at that address.
- **claude.ai (saves to claude.ai storage):** https://claude.ai/artifact/BPGbvoA8oDKDyHGJUeJC2E

## Features

**Sign-in**
- The first screen is the freelancer sign-in: email and password. New freelancers click "Create an account" (name, email, password). An account with no password yet (e.g. created before passwords existed) takes the first password entered as its own.
- HR and company admins sign in with a username and password through the admin link: the portal address with `#admin` at the end. Credentials are given to admins separately.
- There are two admin types, both using the `#admin` link:
  - **Admin** (HR / company): Agents and Timesheets.
  - **Payroll admin**: everything the admin has, plus Payslips (exchange rate, hourly rates, generating, editing and releasing payslips) and Reports.
- Freelancers can change their password from the Profile tab.
- **Forgot your password?** on the sign-in page sends the admin a reset request. In that freelancer's profile the admin sees "Password reset requested", then clicks **Generate temporary password** (or types one) and shares it privately. The freelancer signs in with it and must choose a new password before continuing.
- Admins can always see each freelancer's email and current password in their profile (Show / Copy).
- Client access is not included yet; for now the portal has only the freelancer and admin views.

**Freelancer**
- Sign-up questions in five steps. The portal writes a portfolio summary and headline from the answers, and the freelancer can edit them before saving.
- Past clients: "+ Add another client" adds as many as needed, each with a start month and an end month (or "Still working here"). The profile shows each one with how long the freelancer worked there.
- Key skills, industries, and tools and software are entered as tags. Skills and industries show their suggested options when the box is clicked (Key skills: Cold Calling, Appointment Setting, Warm Calling, Email Marketing, CRM Management, Sales Representative, Customer Support Representative; Industries: Real Estate, B2B, B2C, Sales, Mortgage, Car Rental, Digital Marketing, SaaS, Solar, Construction), and anything else can be typed in.
- Tools and software: typing shows suggestions from a list of common tools, Enter adds the suggestion or the typed text, and each tag can be removed with ×.
- Optional Upwork profile link; when given, the profile shows an **UPWORK** button that opens it.
- A Vocaroo voice-recording link is required. The freelancer ticks a box to confirm the recording is 1 minute or shorter.
- **Profile photo:** upload, change or remove a photo; it is cropped to a square and resized before saving. Until a photo is added, the Profile tab shows a notice: "Recommended: add a professional-looking photo". Admins see the photo in the agents list and profiles.
- **Profile:** portfolio and availability to work. Day-by-day times are the windows an agent can work; All availability is entered in **US Eastern Time (ET)** for uniformity; the form shows a warning with the current ET time and the agent's local time. **How many hours a week can you work?** is a required slider (1–60 hours) for how many hours they want in total; it can't exceed their time windows. Admins see the maximum as the agent's available hours, with the window total alongside. Instead of a weekly schedule, a freelancer can choose **Not available at the moment**, with an optional return date and note; the admin is notified and sees them under a separate **Not available at the moment** sub-tab of Available agents. The freelancer picks a time zone and sets hours for each day, then submits. Submitting notifies the admin.
- **Submit timesheet:** the client name is a dropdown of the agent's **active contracts** (an agent with no contracts yet can type the name); plus date, time in, time out and breaks; total hours are worked out automatically. "+ Add client hours" logs several clients on the same day. Times for different clients may overlap, and shifts can run past midnight. Each entry can be edited or removed.
- **Payslips:** shows payslips once the admin releases them.
- **Managers** see a **Manager time** bar on every tab with **Clock-in as manager**, a running timer while clocked in, and **Clock out**. Each session is added to their timesheet automatically under the client **Speak2Connect** (date and time in from when they clocked in). Payroll sets the manager's Speak2Connect rate in Rates per client.
- **Managers** also get **Speak2Connect** in the client list on **Submit timesheet**, so they can add manager time by hand (for example, if they forgot to clock in). No contract is needed for it.
- **Manager overtime:** Speak2Connect time is paid up to **40 hours a week** (Monday–Sunday). Managers can still clock in or add time past 40.
  - Less than 1 hour over 40 is not overtime; it is simply paid as 40 hours.
  - 1 hour or more over 40 is overtime and needs **payroll approval** on the **Managers** tab (**Approve** / **Decline**). Payroll gets a notification when a manager goes into overtime.
  - Until it's approved, payslips pay 40 hours. After approving, generate that week's payslips again. If more hours are added after a decision, the extra goes back to waiting for approval.
  - Managers see their Speak2Connect hours against the 40-hour cap, and the approval status, on **Submit timesheet**.
  - Decisions are stored in the `overtime` collection (one document per manager per week).

**Admin** (Payslips and Reports: payroll admin only)
- **Discord** (header button, both admin types): three webhook links, each with a test button. **Time-in channel** gets a post when a manager clocks in, and when they clock out (manager name - clocked out at time - total hours). **New contracts channel** gets a post when a contract is added (**start date - client - agent - agent rate**). **Ended contracts channel** gets a post when a contract ends (**end date - client - agent**). Leave a link blank to turn that posting off. Posts are sent from the GitHub Pages site; the claude.ai preview can't reach Discord. Note: anyone who can open the portal could read the webhook link, so recreate it in Discord if it's ever misused.
- **Managers** (both admin types): tag agents as managers (here or from an agent's profile), see who is clocked in and their manager hours for the selected week, clock out a manager who forgot, or remove the tag.
- **Contracts** (both admin types): **Active** and **Ended** sub-tabs, grouped by agent, with search. Each contract shows client, type (**Hourly** or **Milestone**), agent rate (USD/hr or PHP/week), client billing (USD/hr bid for hourly, fixed USD/week for milestone), Upwork fee %, margin after the Upwork fee, and start/end dates. Margin is the client payment after the fee minus the agent's pay: per hour for hourly contracts, per week for milestone contracts (assuming a 40-hour week for hourly-paid agents; PHP rates use the current exchange rate).
  - **New contract** asks for agent, client name, contract type, agent rate, client bid rate (hourly) or milestone amount per week (milestone), Upwork fee % and start date. It blocks a second active contract for the same agent and client, and also sets the agent's payroll rate for that client (Payslips → Rates per client). Changing that rate later in Rates per client updates the active contract too.
  - **Sort by** agent name (A–Z, grouped by agent), client name (A–Z), date started (newest first) or agent rate (highest first; PHP/week rates are compared as an hourly USD rate at the current exchange rate).
  - **Active** contracts have an **Edit** button: change the client name, contract type, agent rate, client bid rate or milestone amount, Upwork fee or start date (the agent stays the same). Saving also updates the agent's payroll rate for that client; weekend rates are kept. Hours already logged keep the old client name if it changes.
  - **Ended** contracts have a **Reactivate** button (with a confirmation): the contract goes back to Active, the client reappears in the agent's timesheet client list and their pay rate for that client is restored (weekend rate kept). Not allowed if the agent already has an active contract with that client.
  - **Ended** contracts have a **Delete** button (with a confirmation) to clear out test or old records. Timesheets, rates and payslips are kept.
  - **End contract** asks for an end date and moves the contract to Ended. The agent can no longer log hours for that client.
  - The first time an admin opens the portal after contracts were added, active contracts are created automatically from existing rates and timesheets (client bid rate left as "Not set").
- **Notifications** for availability submissions.
- **Delete agent:** open an **inactive** agent's profile (tick **Show inactive** to see them) and click **Delete agent**, then confirm. Their sign-in, profile, photo and pay rates are removed; timesheets, payslips and ended contracts stay. Agents with active contracts can't be deleted until those contracts are ended.
- **How it works** (freelancer header): a guided tour that switches tabs and highlights each part of the freelancer portal: profile and portfolio, availability, manager clock-in (managers only), submitting timesheets, the weekly timesheet list and payslips. Next/Back, arrow keys, Esc to close.
- **Add agent** (Agents tab): enter full name, email and a temporary password (or click **Generate**). The account is created right away; copy the sign-in details and send them privately. When the agent first signs in with the temporary password, they must choose their own password, then complete their profile questions.
- **Agents:** three subtabs: **Available agents**, **Not available** and **All agents** (every freelancer with their availability status, active contract count and Manager/Inactive tags). Sort by hours available, by name or by most recent; search; open each agent's full profile; mark agents active or inactive.
- **Timesheets:** weekly grid of agents by day. Click an agent to see their entries, then click an entry to view, edit or delete it.
- **Freelancer ⇄ Payroll switch:** a few freelancer accounts (listed by email hash in `PAY_SWITCH` in the source) get a **Freelancer | Payroll** switch in the header after signing in as a freelancer, giving them full payroll access without the shared payroll password. They must sign in as a freelancer first; signing out ends both. To change who has it, add or remove the SHA-256 of the lower-case email.
- **Freelancer ⇄ Admin switch for managers:** every active Speak2Connect manager (Manager on their profile) gets a **Freelancer | Admin** switch after signing in as a freelancer; Admin is regular admin access (no payroll). People on the payroll list keep **Freelancer | Payroll** instead. Turning off Manager (or making the agent inactive) removes the switch and ends an open admin session.
- **VP tag** (payroll admin only): **Tag as VP** / **Remove VP tag** from an agent's profile or an open payslip. Tagged agents get a round blue **VP** badge next to their name in Timesheets, the Payslips list and the payslip itself. Only payroll sees it; the regular admin and the agent don't. Stored as `payTags` on the agent.
- **Payslips sort:** agent name (A–Z), tag (VP first, then A–Z) or net pay (highest first).
- **Friday timesheet reminder (Discord):** every Friday at 10:00 PM Philippine time, `.github/workflows/friday-reminder.yml` runs `scripts/timesheet-reminder.mjs --friday` and posts to the **Agents channel** webhook (Discord settings): the week is almost over, update your timesheets, and how many agents have no hours logged this week (no names). If everyone has hours, it asks agents to review their hours on the portal. Test it with **Send this week's Friday reminder now** or from GitHub → Actions → *Friday timesheet reminder* → *Run workflow*.
- **Monday timesheet reminder (Discord):** every Monday at 1:00 AM Philippine time, a GitHub Actions job (`.github/workflows/timesheet-reminder.yml` running `scripts/timesheet-reminder.mjs`) reads last week's timesheets from Firebase and posts to the **Timesheet reminders** webhook (Discord settings): timesheets are ready, plus the agents with an active contract who logged no hours in the portal. The job is queued at 12:50 AM and waits until 1:00 AM so GitHub's usual delays don't make it late. Test it from the portal (**Send last week's timesheet reminder now**) or from GitHub → Actions → *Monday timesheet reminder* → *Run workflow* (tick *dry run* to only print the message). GitHub pauses scheduled jobs in repositories with no commits for 60 days; re-enable it from the Actions tab if that happens.
- **No hours logged this week** (Timesheets tab) only lists agents with a contract that was active during that week.
- **+ Add hours** (Timesheets tab, admin and payroll): pick the agent; every client they have hours with that week is listed as its own row of Mon–Sun boxes (decimals), and **+ Add client hours** adds a row for another of their contract clients (strict dropdown; agents with no active contract can't get hours here). Works for the current week and up to 2 weeks back. Boxes start with what's already logged for that client; a changed day **replaces** that day's entries with one hours-only entry (`manual: true`, with who added it and an optional note), and a cleared/0 day removes them. Also reachable from names in "No hours logged this week" and from **+ Add hours** on *Not in portal* / *Portal lower* rows in the Upwork comparison. Agents see these entries as "Added by admin" and can't edit them; admins edit them as hours (no time in/out).
- **Timesheets → Teams** subtab: every client with 2 or more agents on an active contract (active agents only; Speak2Connect excluded), listing each agent's hours for that client in the selected week and the team total. **Show previous weeks** adds 4, 8 or 12 earlier weeks plus a weekly average. Click an agent to show their daily hours (Mon–Sun, with time in/out) for that client in the selected week; a link there opens all their entries under **By agent**. The **⋯** button on a team sets its **pay period** (week start day, from a chosen date, past dates OK; history with remove). It changes only that client's hours in payslip generation and the Teams view: shifts count by their Philippine start date, and each period is paid in the payroll week holding most of its days (saved in `settings/app.teamPeriods`).
- **Rate changes with an effective date** (Contracts → Edit): change the agent rate, client rate or milestone amount and pick the date it applies from (past dates allowed). Hours before that date keep the old rates; payslips split into one line per rate, and Reports use the rate of each day. The edit window shows the rate history, and a change can be removed.
- **Payslip views** (Payslips tab): *All payslips*, *Agents* and *Managers & selected*. Speak2Connect managers are in Managers & selected automatically; **+ Add agent** adds anyone else, and × removes them (saved in `settings/app.psGroup`). Each view has a total row (hours, gross, net, released / draft), and payslips can be viewed, edited, released or deleted from any view.
- **Compare with Upwork CSV** (Timesheets tab, admin and payroll): upload Upwork's *Weekly summary* report (Date from, Date to, Talent, Hours in decimals). The portal jumps to that week and compares each agent's Upwork hours with their portal hours (Speak2Connect hours excluded under any spelling, e.g. "Speak 2 Connect" or "S2C", and shown under portal hours as "not counted"): match (within 6 minutes), portal higher/lower, not in portal, **outside client** (portal hours not in the Upwork CSV), or name not matched. Each status can be changed with the **Edit** dropdown for that session ("Reset to automatic" undoes it); edits are included in **Download results**. **Sort by**: needs attention first (default), agent name, biggest difference, Upwork hours, portal hours or status; the download follows the chosen order. Rows for the same agent are added up; blank hours count as 0. Unmatched names can be linked to an agent once and are remembered by Upwork ID (`settings/csvMap`). The file and results are not stored; use **Download results** to keep a copy.
- **Reports** (payroll admin only):
  - **Summary** (top of Reports): pick **Day**, **Week** or **Month** and move with ◀ ▶. Six boxes (hover for a description): **Total revenue** (with an **All | Upwork** switch to show Upwork-contract revenue only), **Upwork fee**, **Agent salary**, **Managers' salary**, **Net profit** (revenue − fee − salaries) and **Profit margin**, plus a one-sentence summary and an optional **Salary by person** list in USD. Notes about missing data (no client billing rate, no Upwork fee, no pay rate, no contract) expand with **Show what needs attention** into a list of agent + client pairs with hours and an **Edit contract** / **Add contract** / **Set pay rate** button; the same applies to the notes under the charts. Speak2Connect hours are not counted as revenue or agent salary; they only count as managers' salary (40 h a week cap plus approved overtime). Milestone contracts count their weekly amount spread over 7 days. pick **By week** or **By month** and a date range (8–52 weeks or 6–24 months).
  - Totals for the range: revenue, income after Upwork fee, agent pay, profit, new contracts, ended contracts.
  - Charts: revenue and income, profit (bars below zero are a loss), and new vs ended contracts. Hover a bar for exact amounts, or click **Show as table**.
  - Revenue = client bid rate × hours logged (hourly contracts) or the weekly milestone amount (milestone contracts). Income = revenue minus the contract's Upwork fee. Profit = income minus agent pay, worked out from timesheet hours and each agent's rate (weekend rates included; PHP/week rates converted at the current exchange rate). All in USD.
  - A note warns when hours are on contracts with no client billing rate, no Upwork fee or no agent rate, since those can't be counted.
  - Timesheets are loaded only when Reports is opened, not kept live, to save database reads.
- **Payslips:**
  - Enter the USD to PHP exchange rate.
  - A **Total net pay** card under the exchange rate shows the sum of all agents' net pay for the selected cutoff, with payslip count, hours, and released vs draft amounts.
  - Optional **weekend rate (Sat–Sun)** for USD/hr rates. Hours on timesheet entries dated Saturday or Sunday are paid at the weekend rate; the payslip then shows two lines for that client (Mon–Fri and Sat–Sun). Turn it on with the Yes/No switch in the Weekend rate column, then enter the rate; switching it off pays weekends at the regular rate. A shift counts on the date it started.
  - Rates are grouped by agent: each agent has a header row (name and number of clients) with their client rates underneath.
  - Remove a rate that is no longer needed with the **(−)** button next to the client's name (asks to confirm first). A rate can only be removed if the agent has never logged hours for that client; otherwise the button is disabled or explains why.
  - Set the rate for each agent and client (default **USD/hr**; the on/off switch next to each rate flips it to **PHP/week**), either **USD / hour** (hours × rate × exchange rate) or a **PHP / week** rate for a 40-hour week (paid per hour as rate ÷ 40 × hours logged, e.g. ₱5,000/week = ₱125/h; the payslip shows the weekly rate and its USD equivalent for reference).
  - Auto-generate payslips for each weekly cutoff (Monday to Sunday).
  - Edit lines and adjustments (bonuses or deductions in PHP).
  - View, release or unrelease payslips, or copy them as text.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The complete, self-contained portal (logo embedded) |
| `src/portal.template.html` | The same page with the logo left as `{{EMBLEM}}` / `{{LOGO}}` placeholders, for easier editing |
| `assets/emblem.png`, `assets/logo-banner.jpg` | Round emblem (header, payslips) and full banner logo (sign-in page) |
| `assets/favicon-64.png`, `assets/apple-touch-icon.png` | Browser tab icon and phone home-screen icon |
| `firebase-config.js` | Firebase settings for hosting outside claude.ai (`null` = use claude.ai storage) |
| `firestore.rules` | Security rules to paste into your Firebase project |

To rebuild `index.html` from the template, replace `{{EMBLEM}}`, `{{LOGO}}`, `{{UPWORK}}`, `{{FAVICON}}` and `{{APPLEICON}}` with the base64 of `assets/emblem.png`, `assets/logo-banner.jpg`, `assets/upwork.png`, `assets/favicon-64.png` and `assets/apple-touch-icon.png`.

## Data storage

To stay inside Firebase's free daily limits, each screen loads only what it needs: a freelancer loads their own profile, the week of timesheets they are viewing and their own payslips; an admin loads the freelancer list, the rates, the latest 40 notifications and the selected week's timesheets and payslips. Full-size profile photos are stored separately and loaded only where shown. The first time an admin opens the portal after this change, it updates older records once (adds week fields to timesheets, moves photos, builds the client list).

The portal can save its data in two places:

| Where the portal is opened | Where data is saved |
| --- | --- |
| The live version on claude.ai | Storage built into Claude (no setup) |
| Any other host (GitHub Pages, your own website) | **Your Firebase database**, once `firebase-config.js` is filled in |

Without Firebase settings, a copy hosted outside claude.ai loads but shows "Saving is not set up on this copy". The two places don't share data: records saved on claude.ai do not appear in Firebase, and records saved in Firebase do not appear on claude.ai.

### Set up Firebase (free Spark plan is enough to start)

1. Go to https://console.firebase.google.com, click **Create a project**, and give it a name (e.g. `speaknlink-portal`). Google Analytics is optional.
2. **Create the database:** in the left menu, open **Build > Firestore Database > Create database**. Pick a location near your team (e.g. `asia-southeast1` for Singapore), and start in **production mode**.
3. **Paste the rules:** open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules), and click **Publish**. These rules let in only visitors signed in through the portal (it signs everyone in anonymously); they do not separate admins from freelancers.
4. **Turn on sign-in:** open **Build > Authentication > Get started > Sign-in method**, then enable **Anonymous**.
5. **Register the website:** open **Project settings** (gear icon) > **Your apps**, click the **</>** (Web) icon, and register an app (no hosting needed). Copy the `firebaseConfig` values it shows.
6. **Add the settings to the portal:** open [`firebase-config.js`](firebase-config.js) in this repository and replace `null` with your settings, following the example in the file. Commit the change.
7. **Allow your website's address:** in **Authentication > Settings > Authorized domains**, add the domain where you host the portal (`portal.speak-2-connect.com`, and `aenexyz.github.io` if you still use the old address).
8. **Publish the site:** host the repository, for example with **GitHub Pages** (repository **Settings > Pages > Deploy from branch > main / root**). Open the site; the warning bar should be gone and data will save to Firebase.

The Firebase settings in `firebase-config.js` are meant to be public; access is controlled by the Firestore rules.

## Security: read before going live

- **Freelancer passwords are stored as plain text** so that admins can view them. Until real accounts are added, anyone who opens the portal and knows how to inspect its data can read every freelancer's password. Tell freelancers not to reuse a password from another account.
- The admin password is checked in the browser against a SHA-256 hash stored in the page. That stops casual access, but anyone who can read the code can try to guess the password offline. Change the default password.
- The Firestore rules only require Firebase's anonymous sign-in, which the portal does automatically. That blocks bots, but **anyone who opens the portal can read and change every record**, including payslips.

Before you put real payroll or client data in the portal, add real accounts: Firebase Authentication with email and password for each freelancer and admin, and Firestore rules that limit each freelancer to their own records and give admins access to everything.

## Payroll week and contract types (backend rules)

- **Payroll week for Upwork contracts:** Monday 00:00 – Sunday 23:59 **UTC** (not shown in the interface). Timesheet time in/out are treated as Philippine time (UTC+8), so the cutoff is Monday 8:00 AM PH time.
- **Upwork contracts** (Upwork fee above 0%): a shift that crosses the cutoff is split at the cutoff, like Upwork counts it.
- **Outside clients** (0% Upwork fee), **Speak2Connect** time and entries without a contract: counted by the **Philippine week**, Monday 12:00 AM – Sunday 11:59 PM PH time. The whole shift counts in the week of its start date.
- **Hours-only entries** added by admins (no time in/out) stay on their date.
- Applied to: payslip generation, manager 40 h cap and overtime, the Managers tab hours, the Upwork comparison and the **Week** view of the Reports summary. The Timesheets tab still lists entries by their own date. The portal also loads the following Monday's entries so early-Monday shifts land in the right week.
- **Upwork comparison** counts Upwork-contract hours only; outside-client and Speak2Connect hours are shown as "not counted". Contracts with 0% fee show an **Outside client** label on the Contracts tab.
