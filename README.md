# Sivoril Website

Public websites for Sivoril, the DBA of ASIOS LLC, and its apps.

## Production URLs

| Public URL | Site root | Cloudflare target |
| --- | --- | --- |
| `sivoril.com` | Repository root | Worker `sivoril-router` → Pages `asios-tech` |
| `www.sivoril.com` | Repository root | Worker redirect to `sivoril.com` |
| `sivoril.com/apps/become` | `sites/become/` | Pages `asios-become` |
| `sivoril.com/apps/faro` | `sites/faro/` | Pages `asios-faro` |

The company site serves `/privacy`, `/terms`, `/support.html`, and `/feedback.html`. The router sends the legacy `/privacy.html` and `/terms.html` paths to the Become legal pages. The router serves each app from its Pages project under `/apps/<name>`. The former product subdomains redirect to the corresponding paths. Each product site serves its own legal pages and uses its `_redirects` file for support links.

Namecheap is the registrar. Cloudflare manages DNS and TLS. The old `asios.tech` domain is parked, so existing links to it need to be updated at their source.

## Deploy

Install the pinned dependencies with `npm ci` and check Wrangler access with `npm run cloudflare:whoami`.

Deploy the company site from a clean bundle containing only public files.

```sh
(
  bundle_dir=$(mktemp -d)
  trap 'rm -r -- "$bundle_dir"' EXIT
  cp index.html privacy.html terms.html support.html feedback.html "$bundle_dir/"
  cp -R css assets "$bundle_dir/"
  npx wrangler pages deploy "$bundle_dir" --project-name asios-tech --branch main
)
```

Deploy the router and product sites as needed.

```sh
npm run deploy:sivoril:router
npm run deploy:become
npm run deploy:faro
```

## App and Apple Developer follow-up

- [ ] In Become, update the in-app privacy, terms, and support links in the iOS settings and paywall and the Android secondary screens. Use `https://sivoril.com/apps/become/privacy`, `https://sivoril.com/apps/become/terms`, and `support@sivoril.com`. Review the same surfaces and third-party paywalls for Faro.
- [ ] In App Store Connect, review each app's localized Support, Marketing, Privacy Policy, and Privacy Choices URLs and any links in the App Store description or review metadata. Update the checked-in metadata and Fastlane files in Become so a future sync preserves the changes.
- [ ] For any app that uses Apple Associated Domains, update its Xcode entitlements and confirm the capability on the Apple Developer App ID. Serve `/.well-known/apple-app-site-association` directly on each associated hostname and test universal links on a device. Review Sign in with Apple web domains and return URLs if used. [Apple Associated Domains](https://developer.apple.com/documentation/xcode/supporting-associated-domains)
