# Inspections — installable app (PWA)

Upload this whole folder to a web server that uses **HTTPS**. The iPad only allows the camera and the app install over HTTPS (or on `localhost`).

```
index.html             the app
manifest.webmanifest   app name, icon, full-screen mode
sw.js                  offline support
icons/                 icon C in black and white (PNG + SVG)
```

## Hosting options
- **Your own server (IIS, nginx, Apache):** copy the folder into a site with an HTTPS certificate. On IIS, add a MIME type for `.webmanifest` → `application/manifest+json`.
- **SharePoint later:** host the files on an Azure Static Web App or an IIS site. SharePoint document libraries won't serve the app correctly.

## Install on the iPad
1. Open the HTTPS address in **Safari**.
2. Tap **Share › Add to Home Screen**, then **Add**.
3. Open **Inspections** from the home screen. It runs full screen with the bottom tab bar in portrait.
4. Tap **Scan** in the tab bar. The camera opens straight away; allow camera access the first time. **Photos** picks a picture of a tag, and **Type ID** lets you enter it by hand.

## Updating
After you upload a new `index.html`, change `VERSION` at the top of `sw.js` (e.g. `inspections-v2`) so the tablets fetch the new version.

## Notes
- The first time the app opens on a tablet, it asks for the admin's name. No names or company details are built into the files. Records are saved on each tablet (localStorage), so each tablet keeps its own list for now. Moving it to SharePoint Lists with Microsoft sign-in is the next stage.
- The scanner libraries load from public CDNs the first time, then they're cached for offline use.
