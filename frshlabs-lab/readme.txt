=== FrshLabs Lab Homepage ===
Version: 1.0.0

The approved frshlabs.co "lab" homepage (design baseline v6) as a WordPress plugin.

INSTALL
1. Plugins → Add New → Upload Plugin → frshlabs-lab.zip → Activate.
2. Pages → Add New → title "Home" → Template: "FrshLabs Lab (full page)" → Publish.
3. Settings → Reading → Your homepage displays → A static page → Home.
4. Lab Requests → Lab settings: phone, notification email, CRM webhook, stats, case-file brands, Multicultural line.
5. (Optional) Appearance → Menus → assign a menu to "FrshLabs Lab: header menu". Without one, the header shows Services · About Us · Blog · Contact.

WHAT IT DOES
- Renders every section server-side: all service paragraphs, research findings, FAQ answers, blog notes and city links are in the page HTML, so Google indexes them without running JavaScript.
- Hero specimens fly into the services bento on scroll; the bento morphs into a slider on hover.
- FL-06 lab board pulls the 3 latest posts. "same market" arrow links posts that share a tag (tag = market, e.g. Lehigh Valley). A sticky post becomes the red "start here!" note. Optional custom field "lab_note_label" sets the short "Read: …" text.
- Lab Request intake + calculator email: saved under Lab Requests (wp-admin), emailed to the notification address, and POSTed as JSON to the CRM webhook if set. Nonce, honeypot and rate limit (6 per 10 min per IP).
- Schema: ProfessionalService (services, areas served, phone) + FAQPage JSON-LD.
- Works with Yoast / Rank Math (wp_head runs), so titles and meta descriptions stay in your SEO plugin.

NOTES
- Make sure the site can send mail (WP Mail SMTP or similar), or rely on the webhook.
- Google only shows FAQ rich results for a small set of sites; the FAQ schema is still valid markup.
