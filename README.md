# webaccess-site

The marketing website for [webaccess](https://github.com/sdawilson/webaccess), hosted on bunny.net.

- `public/` is the site: plain HTML, CSS and JavaScript, no build step. Screenshots are in `public/img/`.
- `edge/script.ts` is a Bunny **standalone Edge Script**. It serves the site's files from a Bunny **Storage zone** and saves the "Request a hosted instance" form to the same zone.
- `.github/workflows/deploy.yml` deploys on every push to `main`.
- `tools/screenshots/` re-takes the screenshots from a local webaccess with a sample highways database.

## How it fits together

```
browser ──▶ Bunny CDN (the edge script's pull zone)
               │ cache miss
               ▼
            edge/script.ts ──▶ Storage zone
               GET  /…            reads  site/…
               POST /api/request  writes requests/YYYY/MM/<id>.json  (+ optional email via Resend)
```

The script is the origin for its pull zone, so the CDN caches the files it returns: HTML for 5 minutes, CSS and JS for an hour, images for a day. Each deploy purges the cache. Only files under `site/` can ever be served, so saved requests stay private.

## One-time setup on bunny.net

1. **Storage zone.** Storage > Add Storage Zone, name it `webaccess-site`, tier Standard. Pick the main region (e.g. London). Note its **storage hostname** under FTP & API Access (`storage.bunnycdn.com` for Falkenstein, `uk.storage.bunnycdn.com` for London, and so on) and its **password**.
2. **Edge script.** Edge Platform > Scripting > Add Script > **Standalone**, name it `webaccess-site`. Bunny creates a pull zone for it with a `*.b-cdn.net` hostname.
   - Env Configuration, variables: `STORAGE_ZONE` = `webaccess-site`, `STORAGE_HOST` = the storage hostname.
   - Env Configuration, secrets: `STORAGE_KEY` = the storage zone password.
   - Optional email for each request: secret `RESEND_API_KEY`, variables `NOTIFY_TO` = `webaccessbuilder@gmail.com` and `NOTIFY_FROM` = e.g. `requests@webaccessbuilder.com` (verify webaccessbuilder.com with [Resend](https://resend.com) by adding its DNS records in Bunny DNS). Without these, requests are still saved to storage.
   - Deployments > Settings: note the **script ID** and **deploy key**.
3. **Pull zone ID.** CDN > the pull zone named after the script: the ID is in its URL and General settings.
4. **API key.** Account settings > API key, for purging the cache.

## One-time setup on GitHub

Settings > Secrets and variables > Actions:

| Kind | Name | Value |
|---|---|---|
| Variable | `STORAGE_ZONE` | `webaccess-site` |
| Variable | `STORAGE_HOST` | the storage hostname |
| Variable | `PULLZONE_ID` | the script's pull zone ID |
| Secret | `STORAGE_KEY` | the storage zone password |
| Secret | `SCRIPT_ID` | the edge script ID |
| Secret | `DEPLOY_KEY` | the edge script deploy key |
| Secret | `BUNNY_API_KEY` | the account API key |

Then push to `main`, or run the workflow from the Actions tab. Until `STORAGE_ZONE` is set the workflow skips itself.

## The domains

Both are registered at names.co.uk. Set up on 8 November 2026 as below. **webaccessbuilder.com** is the site's address; **webaccessbuilder.co.uk** forwards visitors to the .com, and has a names.co.uk mailbox (simonwilson@webaccessbuilder.co.uk). The contact address for Web Access Builder is **webaccessbuilder@gmail.com**.

**webaccessbuilder.com** (no email on it, so its DNS can move to Bunny):

1. Bunny: DNS > Add Zone > `webaccessbuilder.com`.
2. names.co.uk: set the .com's nameservers to the two Bunny shows (e.g. `kiki.bunny.net`, `coco.bunny.net`).
3. Bunny: the script's pull zone > Hostnames > add `webaccessbuilder.com` and `www.webaccessbuilder.com`. In the DNS zone, point both at the pull zone (Bunny offers this as a "Pull Zone" record), then turn on the free SSL certificate for each.

**webaccessbuilder.co.uk** (leave its nameservers at names.co.uk, or the mailbox stops working):

- names.co.uk: set up web forwarding from `webaccessbuilder.co.uk` and `www.webaccessbuilder.co.uk` to `https://webaccessbuilder.com`. Don't touch its MX records.
- If its DNS ever moves to Bunny, copy every MX, SPF (TXT), DKIM and autodiscover record from names.co.uk first.

## Reading requests and suggestions

The easiest way is the private admin page, **https://webaccessbuilder.com/admin**. It lists test-instance requests and feature suggestions, with filters (To reply, Replied, All), search, a Replied tick box and a note on each, a Reply button that opens an email, and Delete. Once you've signed in, an **Admin** button appears in the header of every page in that browser, for 30 days.

- The password is the edge script's secret `ADMIN_PASSWORD` (Bunny: Edge Platform > Scripting > webaccess-site > Env Configuration). Without it the admin page can't sign in. Changing it signs every browser out.
- The page is static; the data comes from the edge script's `POST /api/admin/*` routes, which need the sign-in token. POST is never cached by the CDN.
- The tick and note are saved in each item's JSON file in storage (`replied`, `repliedAt`, `note`).
- The Visits panel shows page views, demo clicks and downloads for each day, from `stats/YYYY-MM-DD.json`. A download is counted when a Download button on the site is clicked (left or middle click), with which file (Windows, Linux, Linux ARM). Downloads from a direct link, not through the site, aren't counted.

The files themselves are in Storage > `webaccess-site` > File Manager:

- `requests/`: test-instance requests from the "Request a test instance" form.
- `features/`: suggestions from the "Suggest a feature" form.

Each is a JSON file named by date and time. With Resend set up, each also arrives by email.

## Adding the demo video (Bunny Stream)

The "Watch it in use" section, just below the screen gallery, embeds a Bunny Stream video. It appears once `STREAM_LIBRARY_ID` and `STREAM_VIDEO_ID` at the top of `public/js/site.js` are set; both are blank in a fresh copy.

The current video is the 100-second narrated demo in the Stream library `webaccess-site` (library 803383), with English captions and the PivotChart frame as its thumbnail. To replace it, upload the new video to the same library, add its captions (`.vtt`) on its Captions tab, and change `STREAM_VIDEO_ID`. The player is an iframe from `iframe.mediadelivery.net`, which the edge script's Content-Security-Policy already allows.

## Previewing locally

```sh
node devserver.mjs        # http://localhost:4100, with a stand-in for POST /api/request
```

## The guides

The pages under `/guides/` are built from the Markdown guides in the app repo (`sdawilson/webaccess`, folder `docs/`). The site doesn't store them: each deploy fetches the latest, builds them with `tools/guides/build.mjs`, and uploads them. The deploy runs on every push, once a day at 05:17 UTC, and from Actions > Deploy to Bunny > Run workflow, so a change to the guides reaches the site within a day, or straight away if you run it by hand.

- The build publishes `user-guide.md`, `programmers-guide.md`, `code-by-example.md` and `access-differences.md` (the list is at the top of `build.mjs`). It leaves out the docs README, the changelog, links to GitHub, and paragraphs about the repo's workflows.
- Links between the guides become site links, and every link and anchor is kept working.
- To preview: clone the app repo next to this one, then `npm install` and `npm run guides`.
- If the app repo is made private, the "Fetch the guides" step needs a token with read access to it (`token:` on that checkout step).

## Keeping the site in step with the app

A scheduled task checks the app every morning. When the app has changed, it updates the site's text and screenshots on the branch `app-sync` and opens a pull request for Simon to approve. Its checklist is `docs/keeping-in-step.md`; `.app-sync.json` records the app commit the site was last checked against.

## Re-taking the screenshots

See `tools/screenshots/README.md`.
