Deploying orachNFT menu on Vercel
==================================

Files:
- index.html
- style.css
- app.js
- vercel.json

How to deploy:
1. Create a new GitHub repository and push these files (or upload via Vercel).
2. Go to https://vercel.com -> Import Project -> Choose Git Repository -> Deploy.
3. After deploy, set this URL as your BotFather Main App URL.

Notes:
- To enable TON flows, open the deployed site inside Telegram (WebApp) or Ton-enabled browser (Tonkeeper).
- For Stars payments, deploy a backend that provides /create-invoice and set INVOICE_BACKEND in app.js.
- SELLER_ADDR currently uses the value you provided (may need EQ... address).
