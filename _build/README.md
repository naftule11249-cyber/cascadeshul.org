# cascadeshul.org main page

The shul's front door: links to every shul system (zmanim/minyanim, lockers, pay my bill, mikvah campaign, simcha hall, office suites).

- Live: https://cascadeshul.org (GitHub Pages, repo naftule11249-cyber/cascadeshul.org, branch main)
- Change words/links: edit `_build/site.json` (status live|soon), then
  `NODE_PATH=C:/Users/User/tzetlach-sheren/node_modules node _build/build.js`, commit, push.
- Hebrew lettering is outlined from FbForma (the logo font) - no font files are published.
- Keep alerts.html, privacy.html, terms.html, optin-form.png and the facebook-domain-verification tag: they back the Twilio SMS sign-up and Meta.
- `_build` is not served (GitHub Pages / Jekyll skips folders starting with _).
