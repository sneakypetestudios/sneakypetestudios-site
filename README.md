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
The privacy policy (Dec 4, 2026) covers AdMob interstitials with Google's consent message, RevenueCat + store purchases, and Play Games cloud save. It says the game is not directed at under-13s, so set Play Console's Target audience to 13+. Update `privacy/diver-down/index.html` **before** shipping a build that adds a rewarded ad network, analytics, crash reporting, Game Center cloud save, or tracking on iOS, bump "Last updated", and update the Play Data safety form and App Store privacy label to match.

## Diver Down page (`diver-down/index.html`)
The store buttons are designed to fit on the first screen of a phone, so add anything new below them.
- **Store links:** each button is a greyed-out `<div class="store soon">` until the app is live. To go live, change that `<div>` to `<a href="STORE URL">` (and `</div>` to `</a>`) and delete `soon` from the class. Comments in the file show where.
  Before launch, consider swapping in the official badge artwork (Apple: developer.apple.com/app-store/marketing/guidelines, Google: play.google.com/intl/en_us/badges).
- **Browser version / online leaderboard:** links are already there with `hidden`. Set the `href` and delete `hidden` to show them.
- Android visitors see Google Play first; everyone else sees the App Store first.
