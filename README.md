# ASPDesk

[Try the live demo](https://aspdesk-demo.vercel.app/) · No sign-in required. Use fictional data only.

A browser-based IT help desk by Andre Patrick. Explore a simulated technician’s workday with 18 fictional tickets, from a locked account to a network outage.

## Try a support scenario

1. Choose **New ticket**. Enter a fictional requester, the subject **VPN outage**, and the description **Everyone lost connectivity**.
2. Check the suggested Network category and High priority. You can override either before creating the ticket.
3. Assign the ticket to Andre Patrick and set it to **In progress**. Save and open **My tickets**.
4. Review the troubleshooting steps, draft a reply and record a resolution. Mark the ticket **Resolved** and see the counts change in **Analytics**.
5. Use **Reset demo** to restore the sample queue in your browser.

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

The app uses HTML, CSS and JavaScript with no runtime dependencies. Each browser has its own data. This portfolio simulation has no shared database, employee authentication, outgoing email or generative AI service. Use fictional information only.

## Run locally

From the repository root, run the following command with Python 3 and open http://localhost:8000.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

## Verify changes

With Node.js 22 or newer, run the same checks as the GitHub Actions workflow.

```sh
node --check public/app.js
node --test model.test.cjs
```

The tests cover category routing, unknown issues, empty input and priority precedence. They are regression checks. They do not measure accuracy on real support data.

## Deployment

Import the repository into Vercel as a static project. Keep the repository root as the project root. The output directory is public and no build command or API credentials are required. Verify the deployed URL in a signed-out window before sharing it with recruiters.
