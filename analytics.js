/* =====================================================================
   Prevail Exercise Physiology — analytics.js
   Google Analytics 4.

   ── SETUP (one line) ─────────────────────────────────────────────────
   Paste your GA4 Measurement ID below. Find it in Google Analytics under
   Admin → Data streams → (your web stream). It looks like "G-ABC1234XYZ".
   Until it's set, this file does nothing at all — no cookies, no requests.

   ── Why this isn't the snippet Google gives you ──────────────────────
   Google's copy-paste snippet is an *inline* <script>, which would force
   'unsafe-inline' into the page's script-src and weaken the CSP for every
   other script on the site. Loading the tag from here keeps the policy
   strict — see .github/DEPLOY-GUIDE.md.
   ===================================================================== */
(function () {
  "use strict";

  var MEASUREMENT_ID = "G-2R5DVDM991";

  // Not configured yet — stay completely inert.
  if (MEASUREMENT_ID.indexOf("G-") !== 0) { return; }

  // Don't measure local development. Without this, every click made while
  // building a page lands in the production property as real traffic.
  var host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "::1" ||
      host === "" /* file:// */ || host.slice(-6) === ".local") { return; }

  /* ---------- Bootstrap gtag ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // Consent Mode v2. Measurement on, advertising storage off. Google's
  // personalised-advertising policy prohibits building ad audiences from
  // health or disability signals, so these stay denied by default. If you
  // ever run Google Ads, read that policy before changing them.
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted"
  });

  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MEASUREMENT_ID);
  document.head.appendChild(tag);

  /* ---------- Helpers ---------- */
  function track(name, params) { gtag("event", name, params || {}); }

  // Which part of the page a click came from, so you can tell which CTA
  // is actually earning its place. Falls back to the section's first class
  // for the sections that have no id (hero, trustbar).
  function placement(el) {
    var host = el.closest("section, nav, header, footer");
    if (!host) { return "page"; }
    return host.id || (host.className || "").split(" ")[0] || host.tagName.toLowerCase();
  }

  function label(el) { return (el.textContent || "").trim().slice(0, 80); }

  /* ---------- Contact + CTA clicks ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) { return; }
    var href = a.getAttribute("href") || "";

    if (href.indexOf("tel:") === 0) {
      track("contact_click", { method: "phone", link_location: placement(a) });
    } else if (href.indexOf("mailto:") === 0) {
      track("contact_click", { method: "email", link_location: placement(a) });
    } else if (href.indexOf("#waitlist") !== -1) {
      track("waitlist_cta_click", { link_location: placement(a), link_text: label(a) });
    } else if (href.indexOf("booking.html") !== -1) {
      // The primary CTA since 1 Sep 2026. Without this the booking funnel has
      // no top: you can see slots picked and calls booked, but not how many
      // people set out to book in the first place, or from which section.
      track("booking_cta_click", { link_location: placement(a), link_text: label(a) });
    }
  }, true);

  /* ---------- FAQ: which questions people actually open ---------- */
  var faqs = document.querySelectorAll(".faq details");
  for (var i = 0; i < faqs.length; i++) {
    faqs[i].addEventListener("toggle", function () {
      if (!this.open) { return; }
      var summary = this.querySelector("summary");
      track("faq_open", { faq_question: summary ? label(summary) : "" });
    });
  }

  /* ---------- Waitlist funnel ---------- */
  // Started filling it in (fires once) — the gap between this and
  // generate_lead is your form drop-off.
  var form = document.getElementById("waitlist-form");
  if (form) {
    var started = false;
    form.addEventListener("input", function () {
      if (started) { return; }
      started = true;
      track("waitlist_start");
    });
  }

  // script.js dispatches these once the Web3Forms round-trip resolves.
  // The payload carries enquiry *segments* only — never name, email, phone,
  // free text or anything else that could identify a person.
  document.addEventListener("prevail:waitlist-success", function (e) {
    var d = (e && e.detail) || {};
    track("generate_lead", {
      // Both contact paths fire generate_lead, so this is what tells them
      // apart in GA4. Booked intro calls send lead_type "intro_call".
      // Needs a custom dimension on `lead_type` to show up in reports.
      lead_type: "enquiry_form",
      enquiring_as: d.enquiring_as || "not specified",
      funding: d.funding || "not specified"
    });
  });

  document.addEventListener("prevail:waitlist-error", function (e) {
    var d = (e && e.detail) || {};
    track("waitlist_error", { error_type: d.reason || "unknown" });
  });

  /* ---------- Funding checker ----------
     The single most useful thing this measures: which funding types
     people actually arrive with, and how many bail out mid-flow. Only
     the fixed answer values are sent — the checker collects nothing else. */
  document.addEventListener("prevail:checker-step", function (e) {
    var d = (e && e.detail) || {};
    track("checker_step", { step: d.step || "", choice: d.choice || "" });
  });

  document.addEventListener("prevail:checker-result", function (e) {
    var d = (e && e.detail) || {};
    track("checker_result", {
      funding: d.funding || "not specified",
      verdict: d.verdict || ""   // yes / maybe / no
    });
  });

  document.addEventListener("prevail:checker-restart", function () {
    track("checker_restart");
  });

  /* ---------- Aged care / Support at Home ----------
     Split out from the general enquiry count so the aged care line can be
     judged on its own. Same custom dimension as everything else: lead_type. */
  document.addEventListener("prevail:aged-care-success", function (e) {
    var d = (e && e.detail) || {};
    track("generate_lead", {
      lead_type: "aged_care",
      enquiring_as: d.enquiring_as || "not specified",
      funding: d.funding || "not specified"
    });
  });

  document.addEventListener("prevail:aged-care-error", function (e) {
    var d = (e && e.detail) || {};
    track("aged_care_error", { error_type: d.reason || "unknown" });
  });

  /* ---------- Funding pages ----------
     Each funding page carries its own enquiry form, and each is worth
     judging on its own: the whole point of splitting the one-pager up was
     to find out which funding stream actually produces enquiries. Same
     custom dimension as everything else, so these land in the existing
     lead_type breakdown next to aged_care. Registered in a loop because
     five identical blocks is five places to forget to edit. */
  ["ndis", "medicare", "dva", "workcover", "private"].forEach(function (name) {
    document.addEventListener("prevail:" + name + "-success", function (e) {
      var d = (e && e.detail) || {};
      track("generate_lead", {
        lead_type: name,
        enquiring_as: d.enquiring_as || "not specified",
        funding: d.funding || "not specified"
      });
    });

    document.addEventListener("prevail:" + name + "-error", function (e) {
      var d = (e && e.detail) || {};
      track("funding_form_error", {
        error_type: d.reason || "unknown",
        funding_page: name
      });
    });
  });

  /* ---------- Intro-call bookings ---------- */
  document.addEventListener("prevail:booking-slot", function () {
    track("booking_slot_selected");
  });

  document.addEventListener("prevail:booking-success", function (e) {
    var d = (e && e.detail) || {};
    track("generate_lead", { lead_type: "intro_call", enquiring_as: d.enquiring_as || "not specified" });
  });

  document.addEventListener("prevail:booking-error", function (e) {
    var d = (e && e.detail) || {};
    track("booking_error", { error_type: d.reason || "unknown" });
  });

  /* ---------- Referrals ----------
     Referrals are the highest-value conversion on the site — one
     coordinator can send participants for years. Tracked separately so
     they don't get lost inside the general lead count. */
  document.addEventListener("prevail:referral-success", function (e) {
    var d = (e && e.detail) || {};
    track("generate_lead", {
      lead_type: "referral",
      referrer_type: d.referrer_type || "not specified",
      plan_management: d.plan_management || "not specified"
    });
  });

  document.addEventListener("prevail:referral-error", function (e) {
    var d = (e && e.detail) || {};
    track("referral_error", { error_type: d.reason || "unknown" });
  });
})();
