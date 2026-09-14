# Prevail Website — Maintenance & Deploy Guide

Internal notes. This file lives in `.github/` so GitHub Pages does **not** publish it — it stays in the repo but never appears on the website.

---

## How the site is hosted

| | |
|---|---|
| **Host** | GitHub Pages (free) |
| **Repo** | `louissakrzewski123/prevailep.com.au` (must stay **public** — Pages on a private repo requires a paid GitHub plan) |
| **Source** | branch `main`, folder `/ (root)` |
| **Domain** | `prevailep.com.au`, registered with VentraIP |
| **DNS** | VentraIP nameservers (`ns1-3.nameserver.net.au`), managed in VIPControl → DNS Hosting |

---

## What's in this folder

The site is a **hub and spoke**: the homepage sorts people by funding, and each
funding stream has its own page. Nothing is duplicated between them — if a fact
belongs to one funding body, it lives on that body's page and nowhere else.

| File | What it is |
|------|------------|
| `index.html` | **The router.** Hero + funding checker, six funding cards, short proof, About, enquiry form. Deliberately short — it exists to send people somewhere, not to explain everything |
| `ndis.html` | NDIS — self-, plan- and NDIA-managed |
| `support-at-home.html` | Aged care, incl. notes for care managers |
| `medicare.html` | GP Chronic Disease Management plans |
| `dva.html` | Gold and White Card, D904 referrals |
| `workcover.html` | Accepted claims, return-to-work programs |
| `private.html` | No referral, health-fund rebates |
| `how-it-works.html` | The long-form story: what an AEP is, why sessions happen in your home, the kit, first four weeks, general FAQ |
| `for-referrers.html` | Support coordinators — commitments, coverage, referral form |
| `service-profile.html` | One-page printable profile for referrers' files |
| `booking.html` | Intro-call booking (Cal.com) |
| `privacy.html` | Privacy policy page |
| `styles.css` | All the styling / design |
| `script.js` | Mobile menu + enquiry/referral form logic, incl. the success-message CTA |
| `analytics.js` | Google Analytics 4 + conversion tracking. Live on `G-2R5DVDM991` |
| `favicon.svg`, `apple-touch-icon.png` | Browser tab + phone icons |
| `og-image.png` | Preview image shown when the link is shared |
| `robots.txt`, `sitemap.xml` | SEO |
| `CNAME` | Tells GitHub Pages the custom domain. **Don't delete it** — the site drops back to a github.io address |
| `.nojekyll` | Stops GitHub running Jekyll over the files. **Don't delete it** — without it, anything starting with `_` silently stops being served |
| `netlify.toml` | Left over from the old Netlify plan. Does nothing on GitHub Pages. Kept only as a fallback if hosting ever moves |

**Where does a change go?** If it's about *paying* for sessions, it belongs on
that funding body's page. If it's about *what happens in a session*, it belongs
on `how-it-works.html`. The homepage only changes when the set of funding
options changes.

Three things are generated from a single source and must not be hand-edited
out of step:

- **The funding checker's verdicts** (`checker.js`, `RESULTS`) are mirrored by
  the verdict block at the top of each funding page. Change one, change both.
- **Each page's FAQ** appears twice — as visible `<details>` and as
  `FAQPage` JSON-LD in the `<head>`. Google flags a mismatch between them.
- **`analytics.js` listens for one event name per form.** A new form with a new
  `data-event` value fires nothing until a listener is added for it.

---

## Updating the site

Edits deploy by pushing to `main`. There's no drag-and-drop step any more.

```bash
git add -A
git commit -m "Describe the change"
git push
```

Pages rebuilds automatically, usually within a minute. Hard-refresh (Cmd-Shift-R) if you still see the old version — the CDN caches aggressively.

---

## DNS records (already configured)

For reference, in VIPControl → Domain Names → `prevailep.com.au` → **DNS Hosting**.

> **VentraIP quirk:** the Hostname field auto-appends `.prevailep.com.au`. For the root domain, leave Hostname **blank** — typing `@` produces the invalid `@.prevailep.com.au`.

| Type | Hostname | Value |
|------|----------|-------|
| `A` | *(blank)* | `185.199.108.153` |
| `A` | *(blank)* | `185.199.109.153` |
| `A` | *(blank)* | `185.199.110.153` |
| `A` | *(blank)* | `185.199.111.153` |
| `CNAME` | `www` | `louissakrzewski123.github.io` |

All four A records are required — they're a redundancy set, not alternatives. Current values can always be re-checked at `https://api.github.com/meta` under `pages`.

The domain also carries **email records** now that Google Workspace hosts
`hello@prevailep.com.au`. These are nothing to do with the website — deleting
them breaks mail, not Pages, and vice versa.

| Type | Hostname | Value | Purpose |
|------|----------|-------|---------|
| `MX` | *(blank)* | `1 SMTP.GOOGLE.COM` | Delivers mail to Workspace |
| `TXT` | *(blank)* | `google-site-verification=...` | Proves domain ownership |

See **Email authentication** below for the SPF, DKIM and DMARC records that
still need adding, and **Reading an MXToolbox report** for which of the
warnings those clear.

---

## HTTPS

GitHub requests a free Let's Encrypt certificate automatically once DNS points at it. You don't buy or request anything.

Once issued, tick **Enforce HTTPS** in Settings → Pages. That makes `http://` redirect to `https://`. Essential — the site collects health enquiries.

**If the checkbox stays greyed out** more than an hour after the DNS check goes green: clear the Custom domain field → Save → wait a minute → re-enter `prevailep.com.au` → Save. This re-triggers provisioning. Note it rewrites the `CNAME` file in the repo, so `git pull` afterwards.

**To verify it's genuinely working:**

```bash
echo | openssl s_client -connect prevailep.com.au:443 -servername prevailep.com.au 2>/dev/null | openssl x509 -noout -subject -dates
```

The subject must be `CN=prevailep.com.au`. If it says `CN=*.github.io`, the certificate has **not** been issued yet and visitors on `https://` are seeing a security warning.

---

## Google Analytics

### Turning it on — **done**, kept as a record

The Measurement ID `G-2R5DVDM991` is already in `analytics.js` and reporting. These
steps are only useful if you ever rebuild the property from scratch.

1. Go to [analytics.google.com](https://analytics.google.com) and sign in with your Google account.
2. **Admin** (cog, bottom-left) → **Create** → **Property**. Name it `Prevail Exercise Physiology`, timezone **Australia/Brisbane**, currency **AUD**.
3. When it asks for a platform, choose **Web**. Website URL `https://prevailep.com.au`, stream name `Prevail website`.
4. It shows you a **Measurement ID** in the top right — `G-` followed by ten characters. Copy it. *(Ignore the installation snippet it offers; it's already wired up.)*
5. Open `analytics.js` and replace the ID on the `MEASUREMENT_ID` line with that one. Keep the quotes:

   ```js
   var MEASUREMENT_ID = "G-ABC1234XYZ";
   ```

6. Commit and push. Open the site, then check **Reports → Realtime** in Analytics — you should appear within about 30 seconds.

Note that without a Measurement ID the file is completely inert — no cookies set, no requests to Google. That's the state it ships in, not the state it's in now.

### What gets tracked

Page views and scrolling come free with GA4. On top of that:

| Event | Fires when |
|-------|-----------|
| `generate_lead` | **The conversion.** Enquiry form submitted successfully |
| `booking_cta_click` | Any link to `booking.html` — the **primary** CTA, tagged with which section it came from |
| `booking_slot_selected` | A time was picked on the booking page |
| `booking_error` | The booking round-trip failed |
| `waitlist_start` | Someone starts typing in the enquiry form — the gap to `generate_lead` is your drop-off |
| `waitlist_error` | Form failed (`validation` or `network`) |
| `waitlist_cta_click` | Any link to `#waitlist`, tagged with which section it was in |
| `contact_click` | Phone or email link tapped |
| `faq_open` | An FAQ opened, with the question — tells you what people are worried about |

**Mark the conversion:** in GA4, **Admin → Events**, find `generate_lead` and toggle **Mark as key event**. Without this it's just a number in a list; with it, it becomes the metric every report can be measured against.

**There is no separate booking conversion to mark.** A booked intro call fires
`generate_lead` too — the same event as the enquiry form. Marking
`generate_lead` therefore already counts both paths, and there is nothing else
to switch on.

**Telling them apart needs `lead_type`.** There are in fact three paths, all
firing `generate_lead`:

| `lead_type` | Fired by |
|---|---|
| `intro_call` | A booked call on `booking.html` |
| `enquiry_form` | The `#waitlist` enquiry form on the homepage |
| `referral` | The referral form on `for-referrers.html` |
| `aged_care` | The Support at Home enquiry form on `support-at-home.html` |
| `ndis` | The enquiry form on `ndis.html` |
| `medicare` | The enquiry form on `medicare.html` |
| `dva` | The enquiry form on `dva.html` |
| `workcover` | The enquiry form on `workcover.html` |
| `private` | The enquiry form on `private.html` |

The five funding-page values need **no new GA4 setup** — the `lead_type` custom
dimension already exists, and new values simply start appearing in it. They are
the point of the hub-and-spoke split: this breakdown is what tells you which
funding stream actually produces enquiries.

An event parameter is invisible in GA4 reports until it is registered.
**Done 1 September 2026** — the `lead_type` custom dimension exists (Event
scope, parameter `lead_type`), so `generate_lead` can now be broken down by
which path produced it.

To rebuild it: **Admin → Data display → Custom definitions → Create custom
dimension**, name `lead_type`, scope **Event**, event parameter `lead_type`.
The parameter won't be in the dropdown until it has been seen in live data —
type it in by hand rather than waiting for it to appear.

Note this is **not retroactive**. GA4 only applies a custom dimension to data
collected after it is created, so the split starts from 1 September 2026 and
nothing before that date can be broken down.

`generate_lead` was confirmed marked as a key event on the same date. If the
Home card reads **Key events 0**, that is the count in the window, not a
configuration problem — it means nobody has converted yet.

**The event names still say `waitlist`** even though the visible copy now says
"enquiry". That's deliberate — renaming them would split the GA4 history into
before-and-after series that can't be compared. The names are internal; only
the copy changed.

### Privacy choices baked in

- **Advertising storage, ad user data and ad personalisation are all set to `denied`** (Consent Mode v2), and Google Signals is off. Google's personalised-advertising policy prohibits building ad audiences from health or disability signals, so this is the correct default for this site — not just a nicety. Don't flip it on without reading that policy.
- **No personal data reaches Google.** On a successful submission only two dropdown values are sent (enquirer type, funding source). Name, email, phone and the free-text message never leave the browser. If you'd rather send nothing at all, delete those two lines in `script.js`.
- **Section 8 of `privacy.html` discloses all of this.** If you change what's tracked, change that section too.

### No cookie banner?

Correct — Australian privacy law doesn't require one, and the Privacy Act is satisfied by disclosure in the privacy policy. If you ever advertise into the EU or UK, you'd need a real consent banner before GA loads.

---

## Known gotchas

- **Repo must stay public.** Making it private silently disables Pages and the site 404s. GitHub Free does not support Pages on private repos.
- **Deleting `CNAME`** drops the custom domain.
- **`.section-deep` loses colour fights it should win.** Its own rules are one
  class deep (`.section-deep h2`), so any two-class rule elsewhere —
  `.section .narrow h2` was the one that bit — silently repaints dark-section
  text in the light palette. The result is near-black on dark green at about
  **1:1 contrast**: invisible on the page, completely normal in the source.
  Both offenders are now scoped with `:not(.section-deep)`. If you add a
  `.narrow`-style rule, scope it the same way.
- **A new form needs a matching listener in `analytics.js`.** `script.js` fires
  `prevail:<data-event>-success` when a form submits; if nothing listens for
  that exact name, the form works perfectly and reports zero conversions. This
  fails silently and looks like "nobody is enquiring".
- **Old `index.html#section` links are forwarded, not fixed.** `script.js` maps
  the one-pager's anchors (`#services`, `#mobile`, `#faq`, …) onto
  `how-it-works.html`. If you rename a section there, update that map too.
- **Every page's nav needs the `.nav-toggle` button**, not just the `.nav-list`.
  Below 640px `styles.css` sets `.nav-list { display: none }` and only
  `.nav-list.open` reveals it — and `script.js` adds `.open` by wiring
  `.nav-toggle` to `#nav-list`. A page with the list but no button therefore
  has a nav that is **invisible on mobile with no way to open it**, and it
  looks perfectly fine on a desktop browser, which is why it survives review.
  `privacy.html` and `service-profile.html` both shipped this way and were
  fixed 8 September 2026. Copy the whole `<nav class="main-nav">` block from
  an existing page when adding a page — button, `id="nav-list"` and all.
- **Security policy lives in the HTML, not in headers.** GitHub Pages cannot send custom headers, so the CSP from `netlify.toml` was ported into a `<meta http-equiv="Content-Security-Policy">` tag in both `index.html` and `privacy.html`. It sits directly under `<meta charset>` and **must stay there** — a meta CSP only governs content that appears *after* it in the document.
  - **If you add anything external** (analytics, a booking widget, embedded video, a new font host), it will be **blocked** until you add its domain to the policy. Symptom: the feature silently doesn't load, with a CSP violation in the browser console. Update the `content` attribute in *both* files.
  - **Still not covered:** `frame-ancestors`, `X-Frame-Options`, `X-Content-Type-Options`, and `Permissions-Policy` are header-only and cannot be set via meta. Clickjacking protection is therefore unavailable on GitHub Pages. Moving to Netlify or Cloudflare Pages would restore them via `netlify.toml`.

---

## Email authentication (SPF, DKIM, DMARC)

**Status: all three published 31 August 2026.** SPF, DKIM and DMARC are live
and resolving on both Cloudflare and Google's public resolvers. The domain now
proves that mail sent from it is genuine. Unauthenticated mail from a new
domain with no sending reputation is the textbook spam profile, and the people
this site is built to reach — GPs, support coordinators, plan managers — sit
behind exactly the corporate filters that act on it. Nothing bounces; it just
silently lands in Junk, so you never learn it happened.

Published on **31 August 2026** and confirmed resolving through a public
resolver the same day:

```
v=spf1 include:_spf.google.com ~all
v=DMARC1; p=none; rua=mailto:hello+dmarc@prevailep.com.au
```

DKIM was generated in Google Admin (2048-bit, `google` prefix) and published to
`google._domainkey`. The value is 410 characters, over the 255-character DNS
string limit — VentraIP split it into two quoted strings automatically, which is
correct and resolvers rejoin them. The published record was verified
byte-identical to what Google generated.

See *Reading an MXToolbox report* below for which of the remaining warnings are
real.

All three go in VIPControl → DNS Hosting. Remember the blank-Hostname quirk above.

| Type | Hostname | Value | Status |
|------|----------|-------|--------|
| `TXT` | *(blank)* | `v=spf1 include:_spf.google.com ~all` | **live** |
| `TXT` | `google._domainkey` | *(generated — see below)* | **live** |
| `TXT` | `_dmarc` | `v=DMARC1; p=none; rua=mailto:hello+dmarc@prevailep.com.au` | **live** |

### The order matters

Publish **SPF and DKIM first, DMARC last**. DMARC only tells receivers what to
do when the other two fail, so publishing it against a domain that can't yet
pass either is how you break your own mail.

### SPF

`v=spf1 include:_spf.google.com ~all` — one record, and it must stay one
record. A domain with two `v=spf1` TXT records is a **permanent error** and
fails outright; if you ever add another sender, edit this record rather than
adding a second one.

Web3Forms and Cal.com don't need an `include`. Both send from their own domains
with `hello@` only as the reply-to, so they never claim to be you.

`~all` (softfail) rather than `-all` is deliberate, and matches Google's own
recommendation — it pairs with `p=none` below while you're still confirming
nothing legitimate is being missed.

SPF is capped at **10 DNS lookups** and fails hard when a record exceeds it.
`_spf.google.com` currently inlines its IP ranges rather than nesting further
includes, so this record spends **1** of the 10 — ample headroom if a mail
service is ever added, but check the count before adding a second `include`.

### DKIM

**Needs generating first.** Google Admin → Apps → Google Workspace → Gmail →
*Authenticate email*. Choose **2048-bit**, generate the record, publish the TXT
it gives you at `google._domainkey`, wait for propagation, then come back and
click **Start authentication**.

That last click is the step everyone misses — **the key is inert until you do
it**, and DNS looks completely correct in the meantime. If mail still shows
`dkim=none` a day later, this is why.

The generated value is long (~400 characters) and VentraIP may reject it as a
single string. If it does, split it into quoted chunks under 255 characters —
`"p=MIIBIjANBg..." "...rest"` — which DNS concatenates back together.

### DMARC

`v=DMARC1; p=none; rua=mailto:hello+dmarc@prevailep.com.au`

**`p=none` is deliberate**: it reports without acting on anything, so a
misconfigured SPF or DKIM can't take your mail offline while you're still
checking. Leave it there for **at least two weeks**, confirm the reports show
consistent passes, then move to `p=quarantine` and eventually `p=reject`.
MXToolbox flags `p=none` as an error on principle — it's a correct starting
state, not a fault.

**Reports go to a subaddress, not to `hello@` directly.** Aggregate reports are
gzipped XML, arrive daily from every provider that receives your mail, and are
unreadable without a parser — pointed at the inbox you actually watch they are
pure noise. `hello+dmarc@` is still the same Workspace mailbox, so it needs no
extra DNS authorisation, and one Gmail filter (`to:hello+dmarc@` → skip inbox,
apply label) keeps them out of the way. That filter is **live since
2 September 2026** — imported into the `hello@` mailbox from XML, matching
`to:hello+dmarc@`, skipping the inbox and applying a `DMARC` label.

If you'd rather read them than archive them, **dmarcian** and **Postmark DMARC
Digests** both have free tiers that turn the XML into a weekly plain-English
summary. Point `rua` at their address instead — that one *is* an external
domain, so it needs their verification record published too.

### To verify

```bash
dig +short TXT prevailep.com.au
dig +short TXT google._domainkey.prevailep.com.au
dig +short TXT _dmarc.prevailep.com.au
```

Then send a test to both a Gmail and an Outlook/Hotmail address and check the
message headers show `spf=pass`, `dkim=pass` and `dmarc=pass`. Header
inspection is the only real confirmation — a published record that fails
alignment looks identical to a working one from the DNS side.

---

## Reading an MXToolbox report

Email Health returns 9 problems for this domain today. Six are one underlying
gap counted repeatedly, and three are not faults at all. Worth knowing which is
which, so a clean-looking list isn't chased at the cost of the real work.

| Reported | Verdict |
|---|---|
| No SPF Record found | **Real.** Fixed by the SPF record above |
| No DMARC Record found *(×3 — once each under `dmarc`, `spf`, `mx`)* | **Real, counted three times.** One record clears all three |
| Recommended to use a quarantine or reject policy *(×2)* | **Deferred, on purpose.** This is the BIMI prerequisite, not a defect. Start at `p=none`; revisit once reports are clean |
| Reverse DNS does not match SMTP Banner — `smtp.google.com` | **Not yours to fix.** That's Google's outbound infrastructure. Every Workspace domain reports it. Ignore permanently |
| Brand Logo not appearing in inboxes (BIMI) | **Not worth doing.** See below |
| SOA Expire Value out of recommended range | **Cosmetic.** See below |

**BIMI** puts your logo beside your name in the inbox. It needs DMARC at
`p=quarantine` or `p=reject` with `pct=100`, an SVG Tiny PS logo on HTTPS, and
— for Gmail and Apple Mail specifically — a **Verified Mark Certificate**,
which runs to roughly US$1,000+ a year from DigiCert or Entrust and requires a
registered trade mark. For a solo practice that is not a sensible spend.
Revisit only if the trade mark exists for other reasons.

**SOA Expire** is currently `604800` (7 days); the convention is 1–4 weeks, so
it sits just under. Expire only governs how long a secondary nameserver keeps
serving a zone after it has lost contact with the primary — at 7 days of total
DNS outage the domain has much larger problems. It is set by VentraIP's DNS
platform, not by any record you can add, so the only route is a support ticket.
Low value; raise it only if you want the report to come back clean.

**What "fixed" looks like:** after SPF, DKIM and DMARC are live, expect the
report to show the two BIMI/quarantine notes, the Google reverse-DNS warning
and the SOA warning, and nothing else. That is the correct end state — not
zero.

---

## Outstanding to-dos

**Before driving any traffic to the site:**

- [x] ~~**Publish SPF and DMARC**~~ — both live and resolving since
      31 August 2026. Added in VIPControl → DNS Hosting.
- [x] ~~**Send a test message and read the headers**~~ — done 2 September 2026.
      Gmail reported **SPF PASS, DKIM PASS (domain `prevailep.com.au`), DMARC
      PASS**. DKIM passing confirms *Start authentication* was clicked in Google
      Admin — the step DNS cannot show you. Email authentication is complete.

      **The test still landed in spam, and that is not an authentication
      fault.** The message was subject "test" with an empty body, from a domain
      with no sending history — a contentless email is a spam signal on its own,
      regardless of how it authenticates. Reputation builds by sending real
      mail. Don't go changing DNS records to chase this; they are correct and
      verified.
- [x] ~~**Publish DKIM**~~ — generated and published 31 August 2026.

      **Admin console note for next time:** it must be reached as
      `hello@prevailep.com.au`. The personal `louissakrzewski123@gmail.com`
      that VIPControl and Chrome default to has no admin rights on the domain
      and cannot see the page.
- [ ] **Set `p=quarantine`** once DMARC reports have shown consistent passes
      for a fortnight — **not before 14 September 2026** (DMARC went live
      31 August, so the fortnight ends then). Left at `p=none`, DMARC observes
      and never protects.

      **The reports have been read — 8 September 2026 — and they are clean.**
      All four aggregate reports in the `DMARC` label were decompressed and
      parsed. **Seven messages, zero failures, two independent reporters.**

      | Window (UTC) | Reporter | Msgs | SPF | DKIM | Disposition |
      |---|---|---|---|---|---|
      | 31 Aug | google.com | 3 | pass | pass | none |
      | 31 Aug | Enterprise Outlook (Microsoft) | 1 | pass | pass | none |
      | 1 Sep | google.com | 1 | pass | pass | none |
      | 6 Sep | google.com | 2 | pass | pass | none |

      Every message came from Google Workspace egress (`209.85.220.41`, and
      `2a00:1450:4864:20::62f` for the Microsoft-observed one). Every one was
      **fully aligned**: `header_from` `prevailep.com.au`, DKIM `d=` the same
      domain on selector `google`. **No unknown or unauthorised source IP
      appears anywhere in the data** — which is the single thing `p=none` was
      published to find out.

      **The Microsoft report is the valuable one.** It records real mail
      delivered to `ndsp.com.au` — a plan manager — passing DMARC through
      Microsoft's corporate filter. That is precisely the audience and
      precisely the filter that the whole exercise was about, and it passed.

      **What this does and doesn't prove.** It proves there is no second
      sender using this domain today. It does not protect against one you add
      later: a newsletter tool, invoicing software or a practice-management
      system that puts `hello@prevailep.com.au` in the From line will be
      quarantined under the new policy until it is added to SPF/DKIM. Add any
      new sender *before* it sends. Web3Forms and Cal.com are unaffected —
      they send from their own domains with `hello@` only as reply-to, so they
      never claim to be you and cannot fail alignment.

      **Volume is the one caveat.** Seven messages over five days is thin, and
      a sender that only fires occasionally (a monthly invoice, say) might not
      have appeared yet. That is the argument for keeping to the 14 September
      date rather than moving early — not any doubt about the data.

      **Reading them needs the right Chrome profile.** Sessions *and*
      extensions are per-profile. `hello@prevailep.com.au` lives in its own
      Chrome profile, separate from the personal `louissakrzewski123@gmail.com`
      one; requesting `/mail/u/1/` from the wrong profile silently redirects to
      `u/0`, and `/mail/u/hello@prevailep.com.au/` returns **Temporary Error
      (404)**. Neither failure says "wrong profile", so it's an easy hour to
      lose. Same trap as the Admin console note above.

      **Gmail will not show you the XML.** The reports are zipped, and Gmail's
      zip preview lists the filename but won't open the file inside it — the
      only menu item is *Copy file name*. Decompressing in the page works and
      avoids downloading anything; note Gmail's Trusted Types policy blocks
      `DOMParser`, so read the raw XML rather than parsing it in-page.
- [ ] **Review Cal.com availability** — still on the default Mon–Fri 9am–5pm.
      Set it to hours you would genuinely take a call, in Australia/Brisbane.
      **Now the highest-priority item on this list:** as of 1 September 2026 the
      call is the site's primary CTA, so these hours are what most visitors act
      on. A booking you have to withdraw from is a worse first impression than
      no booking at all.

**Sender identity:**

- [x] ~~**Fix the From display name**~~ — corrected 2 September 2026. It had
      been going out as "louis Sakrewski-Hetherington", missing the `z`. Set in
      Gmail under **Settings → Accounts → "Send mail as" → edit info**, signed
      in as `hello@`.

**Content:**

- [ ] **NDIS Worker Screening / WWCC in `service-profile.html`** — still
      commented out, pending the clearances. Note this is *not* a legal blocker:
      Worker Screening is mandatory for registered providers in risk-assessed
      roles, and Prevail is unregistered, taking only self- and plan-managed
      participants. Coordinators do still ask, so it's a commercial gap rather
      than a compliance one. Uncomment the line once the numbers exist and can
      be produced on request.

**Discoverability:**

- [~] **Google Business Profile** — in progress as of 18 August 2026.
- [x] ~~**Confirm `sitemap.xml` was submitted** in Search Console~~ — confirmed
      8 September 2026 from the Sitemaps screen. Submitted 11 August 2026,
      status **Success**, last read 6 September 2026, **6 pages discovered** —
      which matches `sitemap.xml` exactly, so nothing is being missed. Google
      re-reads it on its own; you only resubmit if you add a page and want it
      picked up sooner.
- [ ] *(Optional)* Add 2–3 testimonials once you have written, de-identified consent.

**Decided, not doing:**

- **Cal.com notifications stay on the personal address.** Deliberate: the
  account is tied to the personal Google Calendar that Cal reads for conflicts,
  so splitting the notification address off would mean either moving the
  calendar or running two. Worth revisiting only if someone else ever needs to
  see bookings, or if `hello@` becomes the address you actually watch.
- **ESSA / AEP registration number is not shown** on the site.

**Done:**

- [x] ~~Fix the mobile nav on `privacy.html` and `service-profile.html`~~ —
      8 September 2026. Both had a `.nav-list` with no `.nav-toggle`, so their
      header nav was unreachable below 640px. `privacy.html` matters most: it
      is linked from the consent checkbox on every form, so anyone reading the
      policy on a phone before submitting a health enquiry landed on a page
      whose only way out was the in-body "Back to home" link. Both now carry
      the standard toggle, and `privacy.html` gained the two page links it was
      missing (Support at Home, For referrers).
- [x] ~~Add a success CTA to the Support at Home form~~ — 8 September 2026.
      It was the only enquiry form that dead-ended at "thanks"; it now offers
      the intro call, matching the homepage form.

- [x] ~~Waitlist form connected.~~ Web3Forms key live in all three form pages.
- [x] ~~Tick **Enforce HTTPS**~~ — certificate issued, `http://` 301s to `https://`.
- [x] ~~Paste the GA4 Measurement ID into `analytics.js`~~ — `G-2R5DVDM991` is live.
- [x] ~~Remove the draft banner and set the effective date on `privacy.html`~~ —
      effective 17 August 2026.
- [x] ~~Swap the contact address to `hello@prevailep.com.au`~~ — done across
      `index.html` (including structured data), `booking.html`,
      `for-referrers.html`, `service-profile.html`, `privacy.html` and the
      form-failure message in `script.js`. Web3Forms followed (below); **Cal.com
      is still outstanding** — it's a separate system with its own notification
      address, and it did not move with this.
- [x] ~~Add a photo in the About section~~ — `about-louis.jpg`.
- [x] ~~Fix `medicalSpecialty` in the structured data~~ — field dropped.
- [x] ~~Re-issue the Web3Forms key against `hello@prevailep.com.au`~~ — key
      `93210d81-c28c-47c1-9651-b04172fda6cb` is live in `index.html`,
      `booking.html` and `for-referrers.html`. Site display and actual delivery
      destination now agree.
- [x] ~~Add a service address to the structured data~~ — Paddington QLD 4064,
      as a `PostalAddress` plus a `GeoCircle` `areaServed`.
- [x] ~~Trim the suburb list in `for-referrers.html`~~ — now a 12 km radius from
      Paddington. See *Service area* below.
- [x] ~~Verify the site in Google Search Console~~ — meta tag in `index.html`
      plus a TXT record on the domain.

---

## Service area

The advertised area is **roughly a 12 km radius from Paddington 4064**. Before
that was set, the site claimed Brisbane *and* Logan, Redlands, Ipswich and
Moreton Bay — a far larger area than could actually be serviced, and the kind of
claim that produces a booking you have to withdraw from.

It is stated in **four places that must move together**:

| Where | What it says |
|-------|--------------|
| `index.html` structured data | `areaServed` as a `GeoCircle` — midpoint −27.4606, 152.9963, `geoRadius` 12000 (metres) |
| `index.html` FAQ | Both the visible answer **and** its mirror in the `FAQPage` JSON-LD |
| `for-referrers.html` | Section intro plus the four-column suburb grid |
| `service-profile.html` | The Coverage block |

Footers and meta descriptions across all pages also carry the short form
("within about 12 km of Paddington"). Grep for `Paddington` before changing the
radius and you'll find every one of them.

**The suburb grid is illustrative, not exhaustive** — that's stated in the copy,
which is what keeps the list from being a promise. The note under it invites
people just outside to ask anyway, so a near-miss doesn't become a lost referral.

---

## The two contact paths

There are two ways in, and **the free intro call is the primary one**. The
enquiry form is the secondary path for people who would rather write than talk.
Changed 1 September 2026; before that the waitlist was primary and the call was
a ghost button beside it.

**Why.** The two CTAs were previously the same visual weight, which made the
visitor choose, and they contradicted each other — "join the waitlist" reads as
*we're full, take a number*, while "book a chat" reads as *I'm available now*.
Only one of those can be true. With capacity to take clients selectively, the
call is the honest primary: it's the higher-intent action, and it's where the
fit is actually decided.

**Gating the call behind the form was considered and rejected.** The concern it
addressed — strangers filling the calendar — is already handled by Cal.com's
*Requires confirmation* (see step 5 below): a booking arrives as a request you
approve, not a locked-in appointment. Gating it a second time would have added
a manual "send them the link" step to every enquiry, made conversion depend on
reply speed, and cost the high-intent path to prevent something that can't
happen. The Cal booking form already collects enquirer type, phone and privacy
consent, so a booking is not an anonymous slot grab either.

**The scarcity framing is gone.** "As soon as a spot opens" and "I'm running a
waitlist right now" both implied a full practice. They're replaced with
selectivity — small caseload, taken on carefully, the intro call is where fit
gets decided — which is true and is stronger positioning anyway. If you ever
genuinely have no capacity, that copy has to change back rather than being left
to imply something false.

**What stayed put.** The section `id` is still `#waitlist`, the form is still
`waitlist-form`, and the GA4 event is still `data-event="waitlist"` — so the
analytics history stays continuous and old inbound links still land. Only the
visible copy changed. Don't rename those to match the new wording unless you're
willing to break the funnel comparison in GA4.

**Where the paths are stated** — these must move together:

| Where | What it is |
|-------|-----------|
| `index.html` nav + hero | Primary button → `booking.html` |
| `index.html` "How it works" step 1 | "Book a free chat" |
| `index.html` `#waitlist` section | "Send an enquiry" — eyebrow, `h2`, both intros, submit button |
| `checker.js` verdict actions | Booking primary, enquiry ghost (keeps `data-prefill`) |
| `booking.js` empty-state | Fallback copy when no slots render |
| Footers, all pages | Both links, booking first |

**The success message now carries the booking link.** A submitted enquiry used
to dead-end at "thanks" — the moment intent is highest. `script.js` reads
`data-success-cta` and `data-success-cta-href` off the form and appends a
button, built with `createElement` rather than `innerHTML` so the attribute
can't inject markup. Both attributes must be present or nothing renders. This
does automatically what gating the call would have done by hand.

---

## Turning on Cal.com for the intro call

The booking page ships with two pickers. Which one runs depends on a single
line in `cal-embed.js`:

- **`CAL_LINK` not set** (how it ships) — the hand-maintained picker in
  `booking.js` is live. It shows the times listed in its `AVAILABILITY`
  block, and you keep the `booked` list up to date yourself.
- **`CAL_LINK` set** — Cal.com takes over. It reads your Google Calendar,
  so slots that clash with something already in your diary stop being
  offered without you doing anything. `booking.js` stands down, and comes
  back automatically if the widget is ever blocked or unreachable.

Nothing breaks in between, so there's no rush to finish this in one sitting.

**Status: done.** `CAL_LINK` is set to `prevail-ep/intro-call` and the account
is configured, so Cal.com is the live picker. The steps below are kept as a
record of how it was set up — useful if you ever add a second event type or
need to rebuild it. **The one thing still worth reviewing is availability
(step 3)** — it's on Cal's default Mon–Fri 9am–5pm.

### Setup, once

1. **Create a free account** at cal.com. The username you pick becomes part
   of your booking URL — something like `prevail-ep`.
2. **Connect Google Calendar** (Settings → Apps → Calendars). Two separate
   choices worth getting right: which calendars it *checks* for conflicts,
   and which calendar it *writes* confirmed bookings to.
3. **Set your availability** — the hours you're willing to take intro calls.
   This is the outer boundary; Cal subtracts your real calendar events from
   it. Set the timezone to **Australia/Brisbane**.
4. **Create the event type**: 15 minutes, slug `intro-call`. Under *Limits*,
   match what the old picker did — minimum notice **18 hours**, bookable
   **21 days** out.
5. **Turn on "Requires confirmation"** (event type → **Privacy & security**,
   not Confirmation — that tab is about confirmation *emails*). This is the
   important one. It keeps today's behaviour: a booking arrives as a request
   you approve, not a locked-in appointment. Leave "Unconfirmed bookings
   still block calendar slots" ticked, so two people can't request the same
   slot while you're deciding.
6. **Add the booking questions** so you still collect what the old form did.
   Under **Booking form**, add "I'm enquiring as" (select — participant/client,
   family or carer, support coordinator, GP or health professional, private
   client, other) and a **required checkbox for privacy consent** linking to
   prevailep.com.au/privacy.html. Phone is already covered: setting the
   location to "Attendee phone number" makes it a required field, so don't
   also enable the separate Phone question or people will type it twice.
7. **Paste your link into `cal-embed.js`** — just the path part, no domain.
   If your page is `cal.com/prevail-ep/intro-call`, the line reads:

   ```js
   var CAL_LINK = "prevail-ep/intro-call";
   ```

Deploy, then load `/booking.html` and check the widget renders and the times
match your real calendar.

### Afterwards

- **`privacy.html` — done.** Section 9 now discloses both Cal.com and
  Web3Forms as overseas recipients under Australian Privacy Principle 8, and
  offers phone or email as an alternative for anyone who would rather their
  details didn't go through them. The policy is no longer marked draft and
  is effective 17 August 2026 — which matters, because the booking form asks
  people to tick that they've read it, and consent to a document labelled
  "draft" is a weak footing.
- **Re-date the policy whenever you change it.** Both the effective date and
  "last updated" are now real dates rather than placeholders, so they need
  to move when the wording does.
- **Keep `booking.js` roughly current.** It's the fallback now rather than
  the main path, but if Cal is ever blocked it's what visitors see — so
  don't let its `AVAILABILITY` block drift so far from reality that it
  offers times you'd never take.

### Longer term

If you move to full practice management, **Halaxy** or **Cliniko** handle
booking *and* NDIS invoicing. Point the "Book a free 15-min chat" links at
whichever tool wins; they're in `index.html`, `for-referrers.html` and
`service-profile.html`.

---

## After launch

1. **Google Business Profile** — free, gets you into local search and Maps.
2. **Professional email** on the domain.
3. **A real headshot + an action photo.**
4. **Testimonials** as they come in.
