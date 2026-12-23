# sneakypetestudios.com

Static site for Sneaky Pete Studios, served by GitHub Pages with the custom domain in `CNAME`.

- `/` studio home
- `/diver-down/` Diver Down landing page with the store buttons (the kiosk QR code points here, so keep this URL)
- `/privacy/` list of app privacy policies
- `/privacy/diver-down/` Diver Down privacy policy (the URL used in App Store Connect and Google Play)
- `/terms/` list of app terms of service
- `/terms/diver-down/` Diver Down terms of service (the URL for Play Console, Google Auth Platform and App Store Connect)
- `/deep-diver/` and `/privacy/deep-diver/` redirects from the game's old name (Deep Diver); keep them so old links and early kiosk QR codes still work

## Adding a new app
Copy `privacy/diver-down/` to `privacy/<app-slug>/` and `terms/diver-down/` to `terms/<app-slug>/`, edit them, and add a card to `index.html`, `privacy/index.html` and `terms/index.html`.

## When Diver Down's data use changes
The privacy policy (Dec 4, 2026) covers AdMob interstitials with Google's consent message, RevenueCat + store purchases, Play Games cloud save, and the public Play Games leaderboard (Dec 6). It says the game is not directed at under-13s, so set Play Console's Target audience to 13+. Update `privacy/diver-down/index.html` **before** shipping a build that adds a rewarded ad network, analytics, crash reporting, Game Center cloud save, or tracking on iOS, bump "Last updated", and update the Play Data safety form and App Store privacy label to match.

## Diver Down page (`diver-down/index.html`)
The store buttons are designed to fit on the first screen of a phone, so add anything new below them.
- **Store links:** Google Play is live. The App Store button is still a greyed-out `<div class="store soon">` until the iPhone app is live. To turn it on, change that `<div>` to `<a href="STORE URL">` (and `</div>` to `</a>`) and delete `soon` from the class. A comment in the file shows where. Then update the tags on the game card in the home page (`index.html`).
  Before launch, consider swapping in the official badge artwork (Apple: developer.apple.com/app-store/marketing/guidelines, Google: play.google.com/intl/en_us/badges).
- **Browser version / online leaderboard:** links are already there with `hidden`. Set the `href` and delete `hidden` to show them.
- Android visitors see Google Play first; everyone else sees the App Store first.

## Design system ("Midnight Dive")
All colors, fonts, spacing and radii are CSS custom properties at the top of `style.css` (`--color-*`, `--font-*`, `--space-*`, `--radius-*`). Use those instead of raw values.
- **Colors:** Navy `#0b1d2e` background (also the `theme-color`), Panel `#12293f` cards, Line `#24425e` borders, Brass `#e7b14a` for buttons and links (never body text), Sonar `#5cc8e8` for small labels.
- **Fonts:** Space Grotesk (headings), Inter (body), JetBrains Mono (labels/tags). They're self-hosted in `/fonts` (latin subset) so pages make no requests to Google; keep it that way, since the privacy policy doesn't mention a font service.
- **Components:** `.btn .btn-primary`, `.btn .btn-secondary`, `.tag`, `.tag-brass`, `.card`, `.eyebrow`. The home page adds `.hero`, `.game` (a featured app or game) and `.panel`, and uses `<body class="wide">` for the 1160px layout; other pages keep the 720px reading width.
- **Logo:** the white sloth on Navy. The animated mask plays once in the home hero.
