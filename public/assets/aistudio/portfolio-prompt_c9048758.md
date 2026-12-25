# Master Prompt: Animated full-stack developer portfolio (no intro)

> How to use: attach the screen recording and say "ignore the intro in the first seconds".
> Send PART 0 + PART 1 first, approve, then send the next parts one by one.
> Fill in everything inside [ ] with your own data before sending.

## MY DATA
Name: [FIRST] [LAST] | Initials logo: [XX] | Title: Full stack developer | City: [CITY, COUNTRY]
Hero line: "I build web apps end to end: [FRONT] in front, [BACK] behind."
About statement: "I'm a full stack developer from [CITY]. I build the [FRONT] interface people use, and the [BACK] API and [DB] database behind it."
Studied: [..] | Languages: [..] | Looking for: [..]
Projects (4): name, type, 2-line description, tech, "Read about it" link, live/code link, screenshot or looping video
Smaller projects (2): name, one line, thumbnail, link
Education (2): title, place, dates, bullet points
Contact: email, WhatsApp number, LinkedIn, GitHub, Telegram, Instagram, CV file

---

## PART 0: Setup and global rules
Build a premium, motion-rich one-page developer portfolio.
Stack: Next.js (App Router) + TypeScript + Tailwind CSS + GSAP (ScrollTrigger) + Lenis smooth scroll + Canvas/WebGL for the hero effect.
IMPORTANT: NO intro, NO preloader, NO splash screen, NO "Skip intro" button. The page opens directly on the hero, fully visible.

Fonts: headings in a wide, extra-bold grotesque (Syne 800, or Unbounded 700); body in a clean technical sans (Barlow or DM Sans).
Colors: light bg #E9E7F1, ink #120E1F, dark bg #110D24, violet #4B22D6, lilac #A992F5, hero dark-theme gradient #5B3FA8 (center) to #1E1340.
Signature background (every section): large soft organic "topographic" blobs in 2-3 very close tones with thin outlines and subtle inner shadows, like layered paper. They drift very slowly. Build it with SVG or a shader, tinted per section.
Section dividers between light and dark: an irregular hand-drawn wavy edge, not a straight line.
Respect prefers-reduced-motion, keep 60fps, fully responsive (on mobile: stack columns, shrink headings, replace hover effects with touch).
Build ONLY the part I ask for, then stop.

## PART 1: Navbar + Hero
Navbar at top: logo [XX] + full name on the left, links About / Skills / Work / Education in the center, theme toggle (sun/moon) and a dark pill button "Start a project" on the right.
On scroll it becomes a floating frosted-glass pill with rounded corners and soft shadow. The active section link gets a violet pill highlight that slides between links, with a tiny robot-head mascot sitting on top of it that hops along.

Hero (100vh):
- Huge name split in two: [FIRST] on the left, [LAST] on the right, and my cut-out portrait (transparent PNG, waist up, arms resting at the bottom edge) in the middle between them, slightly overlapping the letters.
- Under the last name: small grey "Full stack developer".
- Bottom-left: the hero line (3 short lines). Bottom-right: dark pill "See my work" and ghost button "Download CV".
- X-RAY LENS: a second image of the SAME pose as a glossy chrome-black android with glowing violet lines is stacked exactly on the portrait. Moving the mouse over the portrait reveals the android only inside an organic, liquid-edged circle (about 180px) with a glowing violet rim that follows the cursor with smooth lag, trails a little and closes when the mouse stops or leaves.
- Name hover: a liquid metallic/chrome reflection sweeps through the letters under the cursor.
- Theme toggle: light (lavender-white, dark text) and dark (violet radial gradient, off-white text), with a smooth 500ms transition. Buttons invert colors.

## PART 2: About + Skills (dark)
About: very large statement text (about 56px desktop) that reveals word by word as I scroll (from 20% to 100% opacity). Below it 3 small columns: Studied / Languages / Looking for, then "Get in touch" (light pill) and "Download CV".

Skills: heading "What I work with". Left column scrolls through 4 blocks: Front end ("What people see and touch."), Back end ("The rules behind the page, and who is allowed in."), Database ("Where everything is kept."), Tools ("How the layers go together and get online."). Each block: short line, small dark chips with tech icons, a tiny grey line of extra skills, and "See it in [project links]".
Right column is sticky: a 3D isometric exploded stack of 3 floating layers (top = a UI screenshot, middle = a list of API endpoints, bottom = database tables). As I scroll, the layer matching the current block lifts and brightens while the others dim.

## PART 3: Work
Transition: the giant word "WORK" scales up as I scroll until the letters pass the camera, revealing a light section.
Then 4 large rounded project cards with sticky stacking: each new card slides up over the previous one, which shrinks a little and darkens. The page background tint changes to match the active card.
Card layout: big project name top-left, type label top-right, left column with description, tech line and two pill buttons, right side a large screenshot or muted looping video with a pause button.
Card colors: 1) deep indigo #221650 on lilac bg, 2) sky blue #8FD3E4, 3) near-black #07070A, 4) forest green #10492B.
Card 1 is interactive instead of a screenshot (for a back-end project): tabs "Who is calling?" No token / Customer / Lawyer / Admin (rename to my project's roles), and a list of endpoints that shows "200 Allowed" or "403 Not your role" depending on the tab.
After the cards: "More builds", two wide rows with thin dividers: name, one line, small thumbnail. Hover turns the name violet and nudges the row.

## PART 4: Education + Contact + Footer
Education: two white cards side by side. Each: small label (Degree / Diploma), big title, place, bullets, dates, and a row of violet segmented bars that fill one by one on scroll (e.g. 4 segments = four years; 5 solid + 5 light = front end then back end).

Contact (dark, wavy top edge): big heading "Start a project". A fill-in-the-blank sentence: "Hi [FIRST], I'm [your name input]. I need [a website ▾] [within a month ▾]." plus an optional textarea. Buttons "Send on WhatsApp" (opens wa.me with the composed message) and "Send by email" (mailto). Small note: "This site keeps nothing." Right column: availability line, email with "Copy email" button, social rows with icon, name and handle.

Footer: name + city on the left, nav links + Download CV on the right, then my full name HUGE across the whole width in lilac with a soft 3D gradient, rising into view.

## Assets
Use clearly named placeholders in /public: me.png, me-android.png, project1.mp4 ... cv.pdf

---

## Image prompts (to create the two hero images)
1) Portrait (upload your photo): "Studio portrait of this exact person, keep the face identical, black t-shirt, sitting facing camera, arms resting at the bottom edge, soft studio light, transparent background, 3:4, high detail."
2) Android (upload result 1): "Turn this exact image into a glossy black and chrome android with thin glowing violet light lines and violet eyes. Keep the same pose, framing, head position and hair silhouette pixel-aligned. Transparent background."
