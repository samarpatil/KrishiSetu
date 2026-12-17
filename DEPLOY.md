# Deploy KrishiSetu from Windows

## 1. Set up Atlas

Use a free Atlas cluster for a portfolio demo. Choose a separate database such as krishisetu_portfolio for public testing. Keep real customer, address and order data private. Connecting an existing database makes its available inventory visible. The app doesn't copy your local database or insert default accounts on Atlas.

1. In Atlas, open your project and go to Database Access. Create a dedicated database user with readWrite on the intended database only. Use a random password. This is separate from your Atlas login.
2. Under Network Access add your current public IP for local testing. After Render creates your service you will add its outbound ranges too.
3. Choose Connect → Drivers → Node.js. Copy the connection string into a private editor. Put the database name between the final slash and question mark. Keep the host and query parameters supplied by Atlas. Percent-encode reserved characters in the username and password once.
4. In VS Code open the folder with package.json and render.yaml. In PowerShell run the following. Skip the copy if you already have Backend/.env.

```powershell
npm.cmd run setup
if (!(Test-Path Backend/.env)) { Copy-Item Backend/.env.example Backend/.env }
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated string as JWT_SECRET and your private Atlas URI as MONGO_URI in Backend/.env. Keep PORT=5000. Example format only

```dotenv
MONGO_URI=mongodb+srv://DB_USER:ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/krishisetu_portfolio?retryWrites=true&w=majority
JWT_SECRET=REPLACE_WITH_YOUR_RANDOM_VALUE
```

Do not use a VITE_ variable for either secret. Never commit .env. Stop separate servers and run

```powershell
npm.cmd run check:db
npm.cmd start
```

Check http://127.0.0.1:5000/api/health for success true and local false. This confirms external database connectivity. Create a farmer and a sample listing, then check the products collection in the correct database. The check command only pings and reads. Create a buyer in a private window to verify a purchase. Use fictional addresses only. The app has no payment gateway. Do not enter payment information.

## 2. Publish the code

The companion patch applies to GitHub main at ae9007d3b1a4218aa29db341aee78f18e6e39177. In a clean clone place the patch beside the repository and use

```powershell
git switch -c deploy-krishisetu
git apply --check ../KrishiSetu-Deploy.patch
git apply ../KrishiSetu-Deploy.patch
git add -A
git diff --cached --stat
git check-ignore Backend/.env
```

If the patch check fails, stop and compare changes. If using the complete ZIP instead, copy its contents into a clean clone on a new branch and skip git apply. Keep .git intact. Check the staged files and confirm .env is ignored. Then run

```powershell
git commit -m "Integrate marketplace and configure Render with Atlas"
git push -u origin deploy-krishisetu
```

Review the changes in a GitHub pull request and merge into main. Confirm render.yaml and package.json are at repository root.

## 3. Launch on Render

1. Open [Deploy to Render](https://render.com/deploy?repo=https://github.com/samarpatil/KrishiSetu). The Blueprint should propose one free web service in Singapore. Review the plan and decline paid resources. Set MONGO_URI privately when prompted. Render generates its own JWT_SECRET. Keep the repository root as the working directory.
2. On the web service page choose Connect → Outbound. Add each listed CIDR range to the Atlas project IP access list. These are shared ranges. Keep the database user restricted to this database. Avoid 0.0.0.0/0.
3. If the initial deploy failed before network access was ready, choose Manual Deploy → Deploy latest commit. On another computer you can use the same Atlas URI with different JWT secrets. Do not upload .env.
4. Check the assigned HTTPS URL and /api/health. Verify local is false, the sample listing appears, and refreshing /marketplace works. Use the assigned URL, not localhost, on LinkedIn.
5. Free services sleep after inactivity. A first request may take about a minute. Avoid paid upgrades, watch workspace usage and keep payment details off a free-only workspace where possible. If a provider requires a paid plan, stop. The free deployment is intended for portfolio testing.

Manual fallback if the Blueprint is unavailable: New Web Service, Node runtime, Free instance, build command npm run setup && npm run build, start command npm run serve, health path /api/health. Set NODE_ENV=production, NODE_VERSION=24.14.1, VITE_API_URL=/api, MONGO_URI and a strong JWT_SECRET. Let Render supply PORT.

Sources: [Render free](https://render.com/docs/free), [outbound IPs](https://render.com/docs/outbound-ip-addresses), [Atlas](https://www.mongodb.com/docs/atlas/connect-to-cluster/).
