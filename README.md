# sneakypetestudios.com

Static site for Sneaky Pete Studios, served by GitHub Pages with the custom domain in `CNAME`.

- `/` studio home
- `/deep-diver/` Deep Diver landing page with the store buttons (the kiosk QR code points here, so keep this URL)
- `/privacy/` list of app privacy policies
- `/privacy/deep-diver/` Deep Diver privacy policy (the URL used in App Store Connect and Google Play)

## Adding a new app
Copy `privacy/deep-diver/` to `privacy/<app-slug>/`, edit it, and add a card to `index.html` and `privacy/index.html`.

## When Deep Diver adds the rewarded ad
Update `privacy/deep-diver/index.html` **before** that build ships:
1. Remove "no network connections" and "no advertising" from "What we do not collect".
2. Add an "Advertising" section naming the ad network (e.g. Google AdMob), what it collects (advertising ID / IDFA, IP address, coarse location, device info, ad interactions), and link to its privacy policy.
3. iOS: say ads are only personalized if the player allows tracking (App Tracking Transparency); otherwise non-personalized.
4. Children: if the game is aimed at or used by under-13s, ads must be configured as child-directed / non-personalized; say so.
5. Bump "Last updated", and update the App Store privacy "nutrition label" and the Play Data safety form to match.

## Deep Diver page (`deep-diver/index.html`)
The store buttons are designed to fit on the first screen of a phone, so add anything new below them.
- **Store links:** each button is a greyed-out `<div class="store soon">` until the app is live. To go live, change that `<div>` to `<a href="STORE URL">` (and `</div>` to `</a>`) and delete `soon` from the class. Comments in the file show where.
  Before launch, consider swapping in the official badge artwork (Apple: developer.apple.com/app-store/marketing/guidelines, Google: play.google.com/intl/en_us/badges).
- **Browser version / online leaderboard:** links are already there with `hidden`. Set the `href` and delete `hidden` to show them.
- Android visitors see Google Play first; everyone else sees the App Store first.
