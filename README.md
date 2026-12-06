# CHN Parts desk

A small web app for CHN Parts (chinaparts.asia). It reads customer enquiries from Gmail, lets an AI pull out the part and the quantity, and takes each job through quote, order, delivery and e-invoice. A person approves every reply before it goes out, with 10 seconds to undo.

It is a static site (HTML, CSS and JavaScript, no server). It runs on GitHub Pages or any web host, on a phone or a laptop.

## What works today

- **Gmail:** sign in with Google from Settings. The app reads the inbox and sends replies (quote, order confirmation, invoice) in the same thread. The quote and invoice go as PDF attachments.
- **AI:** Google Gemini with your own API key (the free tier works). It reads each new mail once and matches the parts list. It never sets prices.
- **Prices:** edit them on the Parts page, or import a CSV price list exported from SQL Account or Excel. The CSV needs a heading row with columns such as Item Code, Description, Price and Balance Qty.
- **Languages:** quotes and invoices are in English, Malay or Chinese, following the customer.
- **E-invoices:** simulated for now. The LHDN MyInvois connection comes later.
- **Starts empty:** the first visit shows a short step-by-step guide (Skip goes straight to the desk). Settings can load example jobs to practise on, clear all jobs and mail, or show the guide again.

## Limits to know

- Everything is saved in the browser you use (local storage). Another phone or laptop starts empty. One shared set of jobs for several staff needs an online database (next phase: Supabase).
- Gmail is checked while the page is open: when you press Check for new mail, and every 5 minutes. Nothing runs when every tab is closed.
- In Google's Testing mode, the Gmail sign-in has to be renewed from time to time.
- On Gemini's free tier, Google may use the text you send to improve its products. Turn on billing before real customer mail goes through.

## Setup (once per browser, about 15 minutes)

### 1. Put the site online

Upload these files to a web host. With GitHub Pages: in the repository Settings, Pages, choose Deploy from a branch, `main`, folder `/ (root)`. The site appears at `https://<user>.github.io/<repo>/`.

### 2. Shared mailbox through the mail relay (recommended)

Everyone who opens the desk uses chnpartss@gmail.com, with no Gmail sign-in. A small Google Apps Script, running under that mailbox, reads the inbox and sends the approved replies.

1. Sign in to Google as chnpartss@gmail.com and open https://script.google.com/home/projects/create. Name the project "CHN Parts mail relay".
2. Replace the contents of Code.gs with [relay/Code.gs](relay/Code.gs).
3. On the line `const SECRET = ...`, put a long random word of your own and save.
4. Deploy, New deployment, type **Web app**. Execute as **Me**, Who has access **Anyone**. Deploy and allow Gmail access (Advanced, Go to project, Allow).
5. In the desk: Settings, paste the Web app URL and the secret word, press Test the relay.
6. Settings, Test link for someone else, Copy test link. Whoever opens that link is connected to the shop mailbox and Gemini straight away.

The relay only reads the inbox and only replies to messages that customers sent in, back to their own address. Anyone with the URL and secret can do the same, so share the test link only with people you trust and change the secret after testing (edit Code.gs, then Deploy, Manage deployments, edit, New version).

### 2b. Or: Google Client ID for Gmail (each person signs in)

1. Open https://console.cloud.google.com/projectcreate signed in as the shop mailbox (for the test run: chnpartss@gmail.com) and create a project, for example "CHN Parts desk".
2. APIs and services, Library: enable **Gmail API**.
3. Google Auth Platform (OAuth consent screen): choose **External**, app name "CHN Parts desk", your email as support and developer contact. Under Audience keep **Testing** and add the shop mailbox as a test user.
4. Data access: add the scopes `gmail.readonly` and `gmail.send`.
5. Clients: create a client of type **Web application**. Under Authorised JavaScript origins add the site's origin, for example `https://francisseow03.github.io` (origin only, no path). Copy the Client ID.
6. In the app: Settings, paste the Client ID, press Connect Gmail and choose the shop mailbox. Google says the app is not verified: press Continue. That is normal in Testing.

### 3. Gemini API key

1. Open https://aistudio.google.com/apikey and create an API key.
2. In the app: Settings, paste the key and press Test the key. It lists the models the key can use and picks a Flash-Lite model.
3. In Google Cloud, Credentials, restrict the key to the Generative Language API and to your site's address (HTTP referrers).

### 4. Try it

Send an enquiry to the shop mailbox from another address, for example "Need 2 thermostats for Weichai WP6G, urgent". Open Inbox and press Check for new mail.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell |
| `base.css`, `v2.css` | Layout, based on the Uniframe portal v2 |
| `chn.css` | CHN Parts colours, layout fixes and the phone layout |
| `icons.js` | Icons |
| `data.js` | Parts from the website (example prices), example customers and jobs, document words in 3 languages |
| `app.js` | Screens and the job flow |
| `pdf.js` | Builds the quote and invoice PDF in the browser |
| `guide.js` | The step-by-step guide shown on the first visit |
| `relay/Code.gs` | The mail relay (Google Apps Script) for the shared mailbox |
| `live.js` | Gmail (Google sign-in or the Claude connector), Gemini or Claude, sending, Settings, price import |
