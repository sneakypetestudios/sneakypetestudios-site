# sneakypetestudios.com

Static site for Sneaky Pete Studios, served by GitHub Pages with the custom domain in `CNAME`.

- `/` studio home
- `/diver-down/` Diver Down page with the store buttons (the kiosk QR code points here, so keep this URL)
- `/privacy/` list of app privacy policies
- `/privacy/diver-down/` Diver Down privacy policy (the URL used in App Store Connect and Google Play)
- `/terms/` list of app terms of service
- `/terms/diver-down/` Diver Down terms of service (the URL for Play Console, Google Auth Platform and App Store Connect)
- `/deep-diver/` and `/privacy/deep-diver/` redirects from the game's old name (Deep Diver); keep them so old links and early kiosk QR codes still work

## Adding a new app
Copy `privacy/diver-down/` to `privacy/<app-slug>/` and `terms/diver-down/` to `terms/<app-slug>/`, edit them, and add a screen to `index.html` and a card to `privacy/index.html` and `terms/index.html`.

## When Diver Down's data use changes
The privacy policy (Dec 4, 2026) covers AdMob interstitials with Google's consent message, RevenueCat + store purchases, Play Games cloud save, and the public Play Games leaderboard (Dec 6). It says the game is not directed at under-13s, so set Play Console's Target audience to 13+. Update `privacy/diver-down/index.html` **before** shipping a build that adds a rewarded ad network, analytics, crash reporting, Game Center cloud save, or tracking on iOS, bump "Last updated", and update the Play Data safety form and App Store privacy label to match.

## Home page and Diver Down page
These two are full-screen "swipe" pages: each swipe, scroll or arrow key moves one screen. They're plain HTML, CSS and JavaScript with no build step.
- **Files:** `screens.css` and `screens.js` run both pages. `home.css` and `home.js` add the home page's art and ninja sloth intro. `diver-down/diver-down.css` adds the Diver Down page's art. The drawings are in `/art`, and the intro's sound is `/audio/intro.mp3`.
- **Screens:** each `<section class="w-p">` is one screen, and its `id` is what the dots and the Contact menu link point to with `data-go`. The Diver Down menu link opens its own page. To add one, add the section, a dot, and a menu link if it needs one, and raise the `z-index` of the screens after it. Links such as `/#work` and `/#contact` open on that screen; the menus on the privacy, terms and 404 pages use them.
- **Sizes:** use `svh`, not `vh`, so nothing hides behind a phone's address bar. Check changes on a small phone (360 x 560) and a phone held sideways (667 x 331) too.
- **Without JavaScript** the screens stack up and scroll. With "reduce motion" on, nothing moves.
- **Font:** Figtree, self-hosted. **Colors:** Navy `#0b1d2e` for buttons and dark text, white on the sea and night scenes.
- **Store links:** Google Play is live, and its button must stay on the first screen of a phone. The iPhone app isn't out yet: search `diver-down/index.html` for "Coming soon to iOS" (first and last screens) and put the App Store link there when it is.
- **Not on the page:** the browser version and online leaderboard. Add their links when those pages exist.
- **Share previews:** `/img/share-home.jpg` and `/img/share-diver-down.jpg` are 1200 x 630 screenshots of the first screens. Retake them if those screens change.

## Design system for the other pages ("Midnight Dive")
The privacy, terms, delete-data and 404 pages use `style.css`.
All colors, fonts, spacing and radii are CSS custom properties at the top of `style.css` (`--color-*`, `--font-*`, `--space-*`, `--radius-*`). Use those instead of raw values.
- **Colors:** Navy `#0b1d2e` background (also the `theme-color`), Panel `#12293f` cards, Line `#24425e` borders, Brass `#e7b14a` for buttons and links (never body text), Sonar `#5cc8e8` for small labels.
- **Fonts:** Space Grotesk (headings), Inter (body), JetBrains Mono (labels/tags). They're self-hosted in `/fonts` (latin subset) so pages make no requests to Google; keep it that way, since the privacy policy doesn't mention a font service.
- **Components:** `.btn .btn-primary`, `.btn .btn-secondary`, `.tag`, `.tag-brass`, `.card`, `.eyebrow`. Pages keep a 720px reading width. `.hero`, `.game`, `.panel` and `.wide` belong to the old home page and are no longer used.
- **Logo:** the white sloth on Navy.
