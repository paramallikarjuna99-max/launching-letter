# Royal Curtain Opening — Version 11

Version 11 animates 400 small confetti pieces sampled from the supplied video.
The entire curtain video frame, including its lower edge, fills the screen so the bottom curtain moves with the opening. The canvas scales to high-density screens for a crisp result. Pieces vary in size,
color and motion, fading individually. The animation fades in gently and fades
out over 0.8 seconds. It lasts 4.5 seconds. Version 9 remains available as a
backup.

After the homepage appears, colorful pieces sampled from the supplied
`party-confetti.mp4` animate over it for 4.5 seconds. Its pale blue background
is removed so the page remains visible. The overlay is silent and does not block clicks. Reduced
motion settings skip the effect. Version 8 remains available as a backup.

Use `?review=1` and **Preview confetti** to test the overlay.

The final message uses two larger lines, **WITH LOVE FROM** and **YOUR FANS**.
It stays on screen for 2.25 seconds before the homepage transition.
Version 7 remains available as a backup.

The message uses the same gold brush lettering as **Are You Ready**.

Version 6 uses the supplied `royal-curtain.jpg` for the closed curtain screen.
The centered Launch button starts the existing video and music. The still
image blends into the video just before the curtain opens. Version 5 remains
available separately as a backup.

## Opening music

The opening uses `launch-music.mp3`. The centered **Launch** button starts the
curtain and music together. Press **Mute sound** during the opening to stop it.
Replace `launch-music.mp3` with another MP3 to change the music later. The
first 24 seconds play and fade out at the end of the opening. You can also edit
the `src` on the `launch-music` audio element in `index.html` to use another
audio format. The earlier instrumental is retained in `launch-music.wav`.

Open `index.html` in a browser. Keep `curtain_intro_1080p.mp4` beside it.
Version 8 keeps the earlier timing and effects, with larger gold countdown numbers.
It keeps Version 2's radial bursts and fountains. More bursts appear
in gold, pink, cyan, violet, green and orange. Effects are clipped as the
velvet moves aside. Larger fireworks begin at 1.8 seconds. Sound is optional.
The opening bounds
are calibrated in `curtainAperture` in `fireworks.js` for the supplied video.
The opening lasts approximately 25 seconds, including the upward slide into
the fan-page preview. The source video plays at 60% speed. The new gold
countdown runs from 5 to 1 at seconds 15.3–20.3. The brush-lettered words Are,
You and Ready begin at seconds 11, 12 and 13, and fade out at 15.3 seconds.
A clean stage frame covers the countdown embedded in the source video.
The video starts muted and offers a sound toggle and Skip. Replay is available
on the preview page. Add `?review=1` to the preview URL to inspect individual
seconds and mark sections.

To integrate it into the real site, keep the `#curtain-intro` section, its
styles, playback script and `fireworks.js`. Replace the demo `#home` content with the existing
homepage and update the video path if it lives in a different assets folder.
The intro respects reduced-motion preferences by entering the homepage directly.
