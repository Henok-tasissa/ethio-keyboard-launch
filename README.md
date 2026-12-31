# Ethio Amharic Keyboard: launch site

Product launch site for **Ethio Amharic Keyboard** on iPhone/iPad and Mac: promo, screenshots, install guide and FAQ.
Plain static HTML/CSS (no build step). Live at **https://ethio-keyboard-launch.vercel.app** (Vercel, auto-deploys on every push to `main`).

| Page | File |
|---|---|
| Home (both platforms) | `index.html` |
| iPhone & iPad | `iphone.html` |
| Mac (download, Tab feature, screenshots) | `mac.html` |
| Install and use guide (Mac + iPhone/iPad) | `guide.html` |
| FAQ | `faq.html` |
| Windows | `windows.html` |

Images are in `img/`: `ios-*.jpg` come from the iOS repo's App Store screenshots; `mac-*.jpg` are rendered from the Mac app's own views
(`OUT_DIR=… swift test --filter ScreenshotRenderTests` in the Mac repo), then converted with `sips -s format jpeg -s formatOptions 82 -Z 2000`.

## Deploy (Vercel)
Import this repo at vercel.com/new. Framework preset **Other**, no build command, output directory `.` (repo root). `vercel.json` enables clean URLs.

## Mac download
The button points to the latest GitHub Release asset `Ethio-Amharic-Keyboard.dmg` in this repo. To publish a new version:
```
gh release create vX.Y.Z "/path/Ethio-Amharic-Keyboard-X.Y.Z.dmg#Ethio-Amharic-Keyboard.dmg" --repo Henok-tasissa/ethio-keyboard-launch --title "vX.Y.Z" --notes "..."
```
then update the version text on `mac.html`.

## Windows download
The buttons name the exact release (`windows-vX.Y.Z`, file `Ethio-Amharic-Keyboard-Setup.exe`): change the links in `index.html` and `windows.html` for a new version.
Always publish it with `--latest=false`, or the Mac button breaks.

## Typing box on the home page

`typing.js` follows the Mac and Windows typing rules; `words.txt` (word, key, frequency) holds the common words it knows.
`home.js` and `home.css` belong to the home page only. `img/share.png` is the picture shown when the link is shared.
