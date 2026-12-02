# Publish KORA to GitHub and Render

## Step 1 — Run and understand the project

Open the `kora-power` folder in VS Code. In its terminal:

```bash
npm ci
npm test
npm start
```

Open http://localhost:3000. Check all four navigation pages, the power planner, the gallery filters and the demo enquiry form. Stop with Ctrl+C.

## Step 2 — Create your GitHub repository

Sign in to https://github.com/new.

- Repository name: `kora-power`
- Description: `A responsive four-page portable energy product experience with Node.js/Express, server-rendered templates, an interactive power planner and validated enquiry handling.`
- Visibility: Public, so your assessor and portfolio visitors can view it.
- Leave README, licence and .gitignore initialisation unchecked if pushing this complete local project.

Create it. Copy its HTTPS repository URL. Use your own account's returned URL rather than copying a placeholder.

## Step 3 — Push the source

From the project folder, run these commands one at a time:

```bash
git init
git add .
git commit -m "Build KORA product website with Express and power planner"
git branch -M main
```

Then add the exact HTTPS URL you copied:

```bash
git remote add origin YOUR_COPIED_REPOSITORY_URL
git push -u origin main
```

GitHub may open browser authentication. Do not use your GitHub account password as a Git password. Follow the Git credential manager/browser login process.

`git init` creates local version history. `git add .` stages the files. `git commit` records a snapshot. `origin` names the GitHub destination. `git push` uploads the history. `.gitignore` excludes `node_modules` and secrets; `package-lock.json` stays included.

If Git asks for your identity, configure your own author name/email (or your GitHub no-reply address) and retry the commit. If `origin` already exists, inspect `git remote -v` before changing it. If the remote already has commits, do not force-push; reconcile them or use a genuinely empty repository.

## Step 4 — Deploy on Render

1. Sign in to https://dashboard.render.com.
2. Choose **New → Web Service**.
3. Connect the GitHub account and select your KORA repository. Authorise access to this repository if requested.
4. Use the following values:

| Render field      | Value                                           |
| ----------------- | ----------------------------------------------- |
| Name              | `kora-power` or an available name you choose    |
| Language/runtime  | Node                                            |
| Branch            | main                                            |
| Root directory    | Blank if package.json is at the repository root |
| Build command     | npm ci                                          |
| Start command     | npm start                                       |
| Instance type     | Free if available in your account               |
| Health check path | /health                                         |

The app uses the `PORT` Render supplies and listens on `0.0.0.0`. `.node-version` selects Node 24. You can also use the included `render.yaml` through Render's Blueprint workflow.

5. Leave email variables unset for the coursework demo. The page will accurately describe demo behaviour.
6. Create the web service and watch the logs until deployment is **Live**.
7. Copy the actual `.onrender.com` URL from the dashboard. Do not assume that the service name guarantees a particular URL.

Do not deploy this as a Static Site: EJS rendering and API endpoints require the Node process.

## Step 5 — Check the public version

- Open the Render URL in a private/incognito browser window.
- Open `/`, `/about`, `/gallery` and `/contact` directly.
- Confirm each `.html` alias works if your assessor uses those URLs.
- Run the planner and check its result.
- Filter gallery items and open/close an image.
- Submit fictional details in the contact form; verify the demo message.
- Visit `/health` and confirm `{"status":"ok"}`.
- Try on a phone and with only the keyboard.
- Confirm the GitHub repository is accessible without signing in.

A free Render service can sleep after 15 idle minutes and may take about a minute to wake. This is a hosting limitation; check the current official documentation and your plan before promising instant availability to clients.

## Step 6 — Submit to your group

Send the **verified** live URL and repository URL to your assignment group. The group name and messaging destination have not been supplied, so no group message has been sent.

Suggested content:

Project: KORA — portable power product website.

A four-page responsive website built with Node.js/Express, featuring Home, About, Gallery and Contact pages, an interactive power planner, product comparison and server-validated enquiries.

Live website: paste your verified Render URL.
GitHub repository: paste your verified repository URL.

The brand and products are fictional portfolio concepts.

## Make a later update

Edit the code, run the relevant checks, then:

```bash
git add .
git commit -m "Describe the change you made"
git push
```

If auto-deploy is enabled in Render, a push to the connected branch triggers a new deployment. Always check its status before sharing the updated result.

## Troubleshooting

| Symptom                          | What to check                                                                |
| -------------------------------- | ---------------------------------------------------------------------------- |
| `npm ci` fails                   | Run in the folder containing package.json and package-lock.json; use Node 24 |
| Cannot find module               | Run npm ci first                                                             |
| EJS tags visible in browser      | Open the Express URL; do not open templates directly                         |
| Port in use locally              | Stop the other Node process or use another PORT                              |
| Render cannot find package.json  | Check repository layout and Root Directory                                   |
| API returns 404 on deployed site | Confirm this is a Web Service using npm start, not a Static Site             |
| Contact says demo                | Expected until all three optional email variables are configured             |
| Contact returns 429              | Wait for the request limit window to reset                                   |
| First Render visit loads slowly  | Free service may be waking from idle                                         |

Official deployment reference: https://render.com/docs/deploy-node-express-app
Free plan behaviour: https://render.com/docs/free
