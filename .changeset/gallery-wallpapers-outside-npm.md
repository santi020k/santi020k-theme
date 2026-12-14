---
"@santi020k/theme": major
---

Move gallery wallpaper downloads out of the npm package to reduce install size. Replace imports from assets/wallpapers with a downloaded local file or a gallery download URL. The shared asset manifest now lists package files, and the gallery keeps its current and Classic downloads.
