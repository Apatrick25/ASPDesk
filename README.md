# ASPDesk

[Try the live demo](https://aspdesk-demo.vercel.app/) · No sign-in required. Use fictional data only.

A browser-based IT help desk by Andre Patrick. Explore a simulated technician’s workday with 18 fictional tickets, from a locked account to a network outage.

## Try a support scenario

1. Choose **Employee** and submit a **New ticket** as Jordan Lee. Try **VPN outage** with the description **Everyone lost connectivity**.
2. Check the suggested Network category and High priority. Create the ticket and close the confirmation.
3. Switch to **Technician**, open the newest ticket and assign it to Andre Patrick. Set it to **In progress**, add an internal note and save.
4. Open the ticket again. Choose **Reply to employee**, post a resolution and select **Resolved** before saving.
5. Switch back to **Employee**. Open the request to see the reply. Posting a follow-up reopens it. **Reset demo** restores the 18 original tickets.

## How triage works

The classifier builds a word-frequency profile for each of five categories from short labeled examples and a vocabulary list. It scores unique words from the subject and description against each profile, weighting words shared by fewer categories more heavily. A zero score routes the issue to Other.

Priority rules check for impact phrases such as “everyone” or “locked out” before checking lower-priority request language. A technician reviews the result. For example, “not urgent” can still trigger High. The knowledge base supplies the troubleshooting steps and reply templates.

## Architecture

```mermaid
flowchart TD
    Form[Ticket form] --> Classifier[Local classifier and priority rules]
    Classifier --> Review[Technician review]
    Guide[Knowledge base] --> Review
    Review --> Data[(Browser storage)]
    Data --> Queue[Ticket queue]
    Data --> Reports[Analytics]
```

The app uses HTML, CSS and JavaScript for the local demo. Both roles share one queue in sessionStorage. Reloading keeps the queue, and closing the tab normally ends the session. The role switch simulates the two views. Anyone using the demo can switch roles and read internal notes. Cloud storage is optional. The two fictional roles do not have separate credentials. The demo does not send email or use generative AI. Use fictional information only.

## Supabase cloud saves

When anonymous sign-ins are enabled, choose **Cloud saves** in the sidebar and **Save snapshot**. Choose **Restore** to reload the snapshot or **Delete cloud snapshot** to remove it. Reset demo only resets the tab. The client in `public/cloud.js` loads the SDK only when someone opens Cloud saves. After anonymous authentication, the visitor can save a snapshot of both roles and restore it from the same browser profile. Saves check the prior timestamp to guard against concurrent updates. Clearing browser data can break access to a snapshot.

The SQL migration under `supabase/migrations` prepares a private queue per Supabase Auth visitor. The client uses a publishable key. Row-level security limits each visitor to their own snapshot. The isolation test runs the migration in PGlite with simulated visitor identities and checks row-level policies. Both fictional personas belong to the same visitor.

## Run locally

From the repository root, run the following command with Python 3 and open http://localhost:8000.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

## Verify changes

With Node.js 22 or newer, run the same checks as the GitHub Actions workflow.

```sh
node --check public/app.js
npm ci --prefix tests --ignore-scripts
node --test model.test.cjs tests/*.cjs
```

The tests use a mock client for snapshot conflicts and malformed data. They also cover role switching, ticket replies, visitor isolation, category routing, unknown issues, empty input and priority precedence. They are regression checks. They do not measure accuracy on real support data.

## Deployment

Import the repository into Vercel as a static project. Keep the repository root as the project root. The output directory is public and no build command is required. For a fork, set aspCloudConfig in public/cloud.js to null for local-only mode, or use your own Supabase URL and publishable key after applying the migrations and enabling anonymous sign-ins. Verify the deployed URL in a signed-out window before sharing it with recruiters.
