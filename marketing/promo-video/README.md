# Girly Care — 40s vertical promo

`girly-care-promo-40s.mp4`: 1080×1920, 30 fps, AAC stereo, about -14 LUFS.

## Rebuild
Source files are in `source/`. To rebuild, put these into one working folder: the files in `source/`, `assets/images/friend-cutout.webp`, `assets/icon.png`, the three app screenshots (`s1.jpg` home, `s2.jpg` measurements, `s3.jpg` pregnancy), and the font TTFs from `@expo-google-fonts/baloo-bhaijaan-2` and `@expo-google-fonts/ibm-plex-sans-arabic`. Then:

1. `python3 music.py music_dry.wav`, then add reverb with ffmpeg (aecho) to make `music.wav`.
2. Cut `vo.mp3` (ElevenLabs, voice "Ghaida", eleven_v4) into six lines and place them at 1.0, 5.6, 12.6, 18.6, 24.6 and 31.5 s to make `vo_placed.wav`. `env.json` is the per-frame loudness that drives the avatar's talking motion.
3. Fill `{{APPLE}}`, `{{GPLAY}}` (from `paths.txt`) and `{{ENV}}` (from `env.json`) in `tpl.html` to make `index.html`.
4. Run `node render.js <dir>` to make `silent.mp4`, then mux it with the voice and music, ducking the music under the voice.

Before a paid launch, replace the drawn store badges with the official App Store and Google Play artwork.
