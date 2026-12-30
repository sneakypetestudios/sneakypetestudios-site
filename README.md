# sneakypetestudios.com

Static site for Sneaky Pete Studios, served by GitHub Pages with the custom domain in `CNAME`.

- `/` studio home
- `/diver-down/` Diver Down page with the store buttons (the kiosk QR code points here, so keep this URL)
- `/privacy/` list of app privacy policies
- `/privacy/diver-down/` Diver Down privacy policy (the URL used in App Store Connect and Google Play)
- `/terms/` list of app terms of service
- `/terms/diver-down/` Diver Down terms of service (the URL for Play Console, Google Auth Platform and App Store Connect)
- `/roundout/`, `/privacy/roundout/`, `/terms/roundout/` and `/support/roundout/` Roundout's pages. Nothing else on the site links to them yet, see "Roundout" below
- `/deep-diver/` and `/privacy/deep-diver/` redirects from the game's old name (Deep Diver); keep them so old links and early kiosk QR codes still work

## Adding a new app
Copy `privacy/diver-down/` to `privacy/<app-slug>/` and `terms/diver-down/` to `terms/<app-slug>/`, edit them, and add a screen to `index.html` and the app to `privacy/index.html` and `terms/index.html`.

## Roundout
Its page and its privacy, terms and support pages are live for App Review and Google Play, but Roundout isn't announced (Pete, December 29, 2026). So nothing else on the site links to them or names the app, and each has a `noindex` line that keeps it out of search results. They are still public: anyone with the address can open them.
- **Keep the addresses.** The iPhone and Android apps link to the privacy and terms pages, and `/support/roundout/` is the App Store Support URL. `/roundout/` is the Marketing URL.
- **When Roundout is announced:** delete the `noindex` line in all four, link `/roundout/` from the home page, and add the app to `privacy/index.html` and `terms/index.html`.
- **When it's in the stores:** replace "Coming soon" in `roundout/index.html` (first screen, header, description and share text) with the store links.
- **The `/roundout/` page** is a swipe page like Diver Down's, with `screens.css` and `screens.js` plus its own `roundout/roundout.css` and `roundout/roundout.js`. One halo stays on screen and moves between seven screens. It has no `sound.js`: only the trailer and Play sample make sound, the sample with the app's chime (`/audio/roundout-chime.mp3`) and a voice from the visitor's own device. The theme colors and reminder lines are the app's (`Theme.swift`, `MessageCatalog.swift`), and the last screen says what is free, so check those when the app changes. `/img/share-roundout.jpg` is a screenshot of the first screen.
- **The trailer:** Watch trailer on the first screen opens the YouTube video in a window over the dimmed page. The player loads from `youtube-nocookie.com` only when someone presses it, so other visitors send nothing to YouTube. To change the video, change the `youtu.be` link in `roundout/index.html`.
- **When the app changes:** update the privacy policy before that version ships, and its date. The support answers use the same words as the app's own help page (`ProblemHelp.swift`).

## When Diver Down's data use changes
The privacy policy (Dec 4, 2026) covers AdMob interstitials with Google's consent message, RevenueCat + store purchases, Play Games cloud save, and the public Play Games leaderboard (Dec 6). It says the game is not directed at under-13s, so set Play Console's Target audience to 13+. Update `privacy/diver-down/index.html` **before** shipping a build that adds a rewarded ad network, analytics, crash reporting, Game Center cloud save, or tracking on iOS, bump "Last updated", and update the Play Data safety form and App Store privacy label to match.

## Home page and Diver Down page
These two are full-screen "swipe" pages: each swipe, scroll or arrow key moves one screen. They're plain HTML, CSS and JavaScript with no build step.
- **Files:** `screens.css` and `screens.js` run both pages, and `sound.js` adds their sound. `home.css` and `home.js` add the home page's art and ninja sloth intro. `diver-down/diver-down.css` adds the Diver Down page's art. The drawings are in `/art` and the sounds in `/audio`.
- **Sound:** off until the visitor presses the speaker button (browsers block it before a click), then on for the rest of the visit, including on the privacy and terms pages. Each screen loops `/audio/<screen id>.mp3` and crossfades into the next, so a new screen needs a file with its `id`. Each file is a 20 s loop plus its first second again, because `sound.js` loops from 0.5 s to 20.5 s to skip the gap mp3 adds. Swipes between two screens above water (`DRY` in `sound.js`) play `swipe-air-*`; all others play `swipe-water-*`. Volumes and fade times are at the top of `sound.js`.
- **Screens:** each `<section class="w-p">` is one screen, and its `id` is what the dots and the Contact menu link point to with `data-go`. The Diver Down menu link opens its own page. To add one, add the section, a dot, and a menu link if it needs one, and raise the `z-index` of the screens after it. Links such as `/#work` and `/#contact` open on that screen; the menus on the privacy, terms and 404 pages use them.
- **Sizes:** use `svh`, not `vh`, so nothing hides behind a phone's address bar. Check changes on a small phone (360 x 560) and a phone held sideways (667 x 331) too.
- **Without JavaScript** the screens stack up and scroll. With "reduce motion" on, nothing moves.
- **Font:** Figtree, self-hosted. **Colors:** Navy `#0b1d2e` for buttons and dark text, white on the sea and night scenes.
- **Store links:** Google Play is live, and its button must stay on the first screen of a phone. The Diver Down page uses Google's official badge, `/img/google-play-badge.png` (from play.google.com, unaltered). Its transparent edge is the clear space Google requires, so don't crop it. The iPhone app isn't out yet: search `diver-down/index.html` for "Coming soon to iOS" (first and last screens) and put the App Store link there when it is. Apple has no "coming soon" badge (only download and pre-order), so it stays as text until then. When both badges show, Apple wants its black badge listed first and Google wants its badge at least as large.
- **Not on the page:** the browser version and online leaderboard. Add their links when those pages exist.
- **Share previews:** `/img/share-home.jpg` and `/img/share-diver-down.jpg` are 1200 x 630 screenshots of the first screens. Retake them if those screens change.

## Privacy, terms, delete-data and 404 pages
These use `style.css`, and only Diver Down's privacy and terms pages and the two lists have any JavaScript (`sound.js`), with the same Figtree font and `/art` drawings as the home and Diver Down pages. The class on `<body>` picks the scene:
- **`doc sea`** (privacy policy) starts at the surface with the boat, **`doc deep`** (terms) goes down to the Abyss, and **`doc tidy`** (delete-data) has the recycling machine. **`doc rings`** (Roundout's pages) has the app's rings and is silent. Add `bed` for the pages that end on the seabed.
- **`list night`** and **`list day`** are the privacy and terms lists. The hanging sign holds one app, so its layout needs a change when a second app is added.
- **`lost`** is the 404 page.
- **"On this page":** each long page lists its headings twice, in `.toc` (wide screens) and `.jump` (phones). When you add, rename or remove a heading, update its `id` and both lists.
- **Sound:** `data-sounds` on `<body>` lists the page's backgrounds from top to bottom, by file name in `/audio`, and scrolling fades from one to the next. The lists play one each. The delete-data and 404 pages are silent.
- **Printing** drops the scenery and menus and uses black text.
- The font is self-hosted so pages make no requests to Google; keep it that way, since the privacy policy doesn't mention a font service.
