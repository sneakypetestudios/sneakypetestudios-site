# sneakypetestudios.com

Static site for Sneaky Pete Studios, served by GitHub Pages with the custom domain in `CNAME`.

- `/` studio home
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
