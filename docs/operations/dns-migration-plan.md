# DNS plan: make www.kahaanbaxi.com work

Status: **Proposed. Nothing has been changed.** Every DNS edit below waits for the owner's explicit yes.
Checked: 2026-12-19. Related decision: [0003](../architecture/decisions/0003-dns-stays-at-wordpress-com.md).

Goal (master prompt 11.2, 11.3, 11.5): `https://kahaanbaxi.com` is canonical, and
`www.kahaanbaxi.com` (http and https) answers with a 301 to the same path on the apex.

## 1. Current setup

Public lookups through Google Public DNS on 2026-12-19:

| Name | Type | Value | TTL |
| --- | --- | --- | --- |
| kahaanbaxi.com | NS | ns1.wordpress.com, ns2.wordpress.com, ns3.wordpress.com | 21600 |
| kahaanbaxi.com | A | 75.2.60.5 (Netlify load balancer) | 3600 |
| www.kahaanbaxi.com | any | NXDOMAIN (no record) | negative TTL 300 |
| kahaanbaxi.com | SOA | ns1.wordpress.com, serial 2026121907 | |

From the phase 1 audit, same day: no AAAA, MX, TXT or CAA records; `cms` and `_dmarc` do not exist.
Registrar is Automattic (WordPress.com), expiry 2027-06-30, DNSSEC off.

What this means:

- The apex already reaches Netlify through an A record that replaced WordPress.com's default.
- The default `www` CNAME that WordPress.com adds has been removed, and nothing replaced it.
  That is the whole reason `www` fails.
- The planned move to Cloudflare never happened. DNS is still served by WordPress.com.
- There is no email on the domain, so no DNS change here can break mail.
- `netlify.toml` already holds a forced 301 from `https://www.kahaanbaxi.com/*` to
  `https://kahaanbaxi.com/:splat`. Netlify also redirects www to the apex on its own when the
  apex is the primary domain. No code change is needed.

Not yet confirmed: two Netlify sites are linked to this repo (`kahaanbaxi` and
`taupe-fairy-8526a9`). Only the Netlify dashboard shows which one has `kahaanbaxi.com`
under **Domain management > Production domains**. The `www` record must point to that one.

## 2. Options

| | A. One CNAME at WordPress.com (recommended) | B. Move DNS to Netlify DNS | C. Move DNS to Cloudflare |
| --- | --- | --- | --- |
| Change | Add 1 record | Change nameservers at the registrar, recreate the zone in Netlify | New Cloudflare account and zone, change nameservers |
| Risk to the live apex | None, apex record untouched | Short window while nameservers switch (up to 24 to 48 h) | Same as B, plus proxy settings that can fight Netlify's certificates |
| Undo | Delete 1 record | Switch nameservers back | Switch nameservers back |
| Benefit | www works today | Netlify's preferred setup for an apex primary domain, branch subdomains, wildcard certificate | Cloudflare features not needed for this site |

**Recommendation: option A.** It is the least disruptive change and meets the goal. Keep B as the
fallback if WordPress.com reverts the record (section 8). Option C is not worth it now: it adds a
third account between the registrar and Netlify, and Netlify needs the Cloudflare proxy turned off
anyway, which removes most of the reason to use it.

Netlify's documentation notes that with external DNS it prefers a `www` primary domain, because an
apex A record can't use its direct DNS routing. The master prompt sets the apex as canonical, so this
plan keeps it. For a personal site the difference is small. If it ever matters, option B fixes it
without changing the canonical domain.

## 3. The exact record (option A)

| Field | Value |
| --- | --- |
| Type | CNAME |
| Name (host) | `www` |
| Alias of (points to) | `<site-name>.netlify.app`, the Netlify site that holds `kahaanbaxi.com` |
| TTL | 300 for the first week (fast undo), then 3600 |

Do not touch the apex A record. Do not add AAAA records. Do not add a CAA record now; if one is
added later it must allow Let's Encrypt (Netlify's account URI is in Netlify's HTTPS docs).

## 4. Before the change (owner, in Netlify)

1. Open the Netlify site that serves the live site, then **Domain management > Production domains**.
2. Confirm `kahaanbaxi.com` is the **primary domain**. Netlify adds `www.kahaanbaxi.com` next to it
   automatically; it will likely show **Pending DNS verification**. That is expected.
3. Note the site's own `*.netlify.app` name. That is the CNAME target.
4. In WordPress.com, check that no WordPress.com site still uses `kahaanbaxi.com` as its address.
   An earlier `www` CNAME was reportedly reverted while the domain was tied to the old
   "UX Voyage" site, and WordPress.com manages default `@` and `www` records for a connected site.

## 5. The change (WordPress.com DNS)

Following WordPress.com's "Add a DNS record" guide:

1. Hosting Dashboard > **Domains** > `kahaanbaxi.com`.
2. **Settings > DNS records > Add record**.
3. Type **CNAME**, Name `www`, Alias of `<site-name>.netlify.app`, TTL 300.
4. **Add DNS record**. Leave every other record as it is.

## 6. Certificate and propagation

- `www` has no record today, so nothing is cached except a 5 minute negative answer. The new name
  usually resolves within minutes. WordPress.com allows up to 72 hours; Netlify up to 24.
- Netlify includes domain aliases in its Let's Encrypt certificate only once their DNS is correct.
  It retries every 10 minutes for the first 24 hours. Check **Domain management > HTTPS**; the
  certificate should list both `kahaanbaxi.com` and `www.kahaanbaxi.com`.
- If it still has no `www` after 24 hours, Netlify's troubleshooting guide points to DNS first,
  then the **Provision certificate** action on that page, then Netlify support.

## 7. Checks after the change

```sh
dig +short CNAME www.kahaanbaxi.com        # <site-name>.netlify.app.
dig +short A kahaanbaxi.com                # 75.2.60.5 (unchanged)
curl -sI http://www.kahaanbaxi.com/        # 301 to https
curl -sI https://www.kahaanbaxi.com/about  # 301, location: https://kahaanbaxi.com/about
curl -sI https://kahaanbaxi.com/           # 200
```

Also open `https://www.kahaanbaxi.com` in a browser and confirm no certificate warning, and look
at the record again after 48 hours to make sure WordPress.com kept it.

## 8. Rollback

- **Undo option A:** delete the `www` CNAME at WordPress.com (DNS records > the record's menu >
  Delete). `www` goes back to not resolving, which is today's state. The apex is never touched.
- **If WordPress.com removes or changes the record by itself:** don't keep re-adding it. Move to
  option B with its own approval: add the domain in Netlify DNS, copy the records it shows, then
  change the nameservers at WordPress.com to the four Netlify gives. The zone holds no email, so
  the copy is short. Rollback for B is setting the nameservers back to `ns1/ns2/ns3.wordpress.com`.

## 9. Out of scope

`cms.kahaanbaxi.com` waits for the CMS decision. The optional switch of the apex A record to an
ALIAS for `apex-loadbalancer.netlify.com` (WordPress.com supports ALIAS) is a separate change.

## Sources

- Netlify: [Configure external DNS](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/)
- Netlify: [Manage multiple domains, apex and www](https://docs.netlify.com/manage/domains/manage-domains/manage-multiple-domains.md)
- Netlify: [HTTPS (SSL)](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/)
- Netlify: [Troubleshoot SSL and HTTPS](https://docs.netlify.com/manage/domains/troubleshooting/troubleshoot-ssl-and-https/)
- WordPress.com: [Add a DNS record](https://wordpress.com/support/domains/custom-dns/add-a-new-dns-record/)
- WordPress.com: [Restore default DNS records](https://wordpress.com/support/domains/custom-dns/view-or-restore-default-dns-records/)
