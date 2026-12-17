# KrishiSetu

[Deployment guide](DEPLOY.md) · [Deploy to Render](https://render.com/deploy?repo=https://github.com/samarpatil/KrishiSetu)

React, Vite and Tailwind frontend with an Express API and MongoDB. This version builds on samarpatil/KrishiSetu main at ae9007d3b1a4218aa29db341aee78f18e6e39177.

## Run locally on Windows, macOS or Linux

Use Node.js 24 with npm and a supported MongoDB 7 platform. Extract the archive into a writable folder. Open a terminal in the folder containing package.json, Backend and Frontend.

```sh
npm run setup
npm start
```

Open http://127.0.0.1:5000 after the ready message. React and the API share one port. The first launch needs internet access for the MongoDB 7.0.24 binary. No Atlas account or API keys are needed for local use. Stop with Ctrl+C. Run npm start again after source edits. The setup command is only needed after a fresh checkout or dependency changes.

- Use **Login** and select a local demo role. The farmer owns the six initial lots. Demo addresses are buyer@example.test, farmer@example.test and admin@example.test with the local-only password Harvest123!
- Local mode listens on loopback and runs a single MongoDB replica member on port 27187. Data persists in .local/mongo and survives restarts. The default session key changes at startup, so sign in again. Demo data is seeded only when the user collection is empty.
- For independent sessions, use a private browser window for the second role. Tabs in one browser profile share a token.
- Keep .env, .local, node_modules and dist out of Git. Never expose demo mode to the internet.

## Walkthrough

1. As a farmer, publish produce with grade, unit, stock, location and price. Request a supplier review on the dashboard.
2. As admin, review the request and verify the profile. Check platform totals and users.
3. As buyer, use Smart Match or Marketplace, choose a lot, enter quantity and address, and place an order. Coordinates are optional. Payment is arranged offline. No money is transferred.
4. The seller receives a notification. In Orders, accept the order, start delivery and mark it delivered. Use Refresh for changes made in another window. Buyers can cancel pending orders. Cancellation releases stock and excludes demand.
5. Logistics groups accepted and processing orders. Enter starting coordinates to arrange stops by nearest geographic point. Distances are straight-line estimates. There is no live GPS or traffic feed.
6. AI Insights estimates the next order size using the mean of non-cancelled orders for the exact product and unit over 7, 30 or 90 days. Smart Match filters live lots by grade, quantity and unit, then prefers the selected city and lower prices. These are statistical and rule-based features. There is no trained model or LLM agent. The existing language switch covers the original translated text. Some new controls are English only.

## Test and develop

- npm test runs the API integration suite against a separate temporary MongoDB replica set. It covers role enforcement, supplier profiles, stock reservation, cancellation, concurrent buyers, demand, notifications and fulfillment.
- npm run build creates Frontend/dist. npm run serve uses the existing build.
- For Vite hot reload, keep the server running and use npm run dev --prefix Frontend in another terminal. The proxy targets port 5000.
- See [API notes](Frontend/API.md).

## Use your own MongoDB

Copy Backend/.env.example to Backend/.env and set MONGO_URI to an Atlas or replica-set connection string including your database name. Standalone MongoDB lacks the transactions used for orders. Set JWT_SECRET to a unique random secret, generated for example with the following command.

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

External database mode disables demo accounts and sample data. Register buyers and farmers in the web app. To provision an administrator, register a dedicated account, confirm its owner, then from a trusted terminal with the database configuration run the following command with its email.

```sh
node Backend/admin.js your-admin@example.com
```

Sign in again to refresh the role. For hosting, configure NODE_ENV=production, MONGO_URI, JWT_SECRET and CLIENT_URL at the host. Use npm run setup followed by npm run build and npm run serve. Deploy the whole repository to a Node host with HTTPS. GitHub Pages alone cannot run Express. Before public use, review authentication, rate limiting, backups, privacy and operational monitoring. This is a local portfolio build.
