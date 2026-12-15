# Victory Day quiz, Our Narayanganj

Landing page, online exam and admin panel for the বিজয় দিবস অলিম্পিয়াড ২০২৬.

| Page | Path |
| --- | --- |
| Landing page | `/` |
| Registration, exam, result | `/quiz` |
| Admin panel | `/our-narayanganj/admin/panel` |

## Run it

1. Copy `.env.example` to `.env.local` and fill in the three values.
2. `npm install`
3. `npm run db:setup` creates the tables and loads the questions (safe to run again).
4. `npm run dev`

When deploying, set the same three variables on the host. `vercel.json` places the functions next to the Neon database.

## Where things are

- `db/questions.private.json`: the 25 questions and answers. Git ignores this file, so keep your own copy. After editing it, run `npm run db:setup`; the running site picks it up within a minute.
- `src/server/quiz.ts`: registration, exam clock, scoring, exit limit.
- `src/hooks/useExamGuard.ts`: what gets recorded during the exam.
- `src/app/<route>/components`: the parts of each page.
- `src/app/(home)/components/story.ts`: the history chapters and their videos. Keep exam answers out of it.
- `public/brand/logo.png`: replace this file to change the logo.

Start time, exam length, seats, the exit rule and the optional group code are changed in the admin panel under Settings.

Before the start, visitors see a countdown and cannot register. From then on people register and begin straight away, until the seats are full, an admin stops it under Settings, or the results are released.

Marks stay hidden from participants until an admin presses "Release results" under Submissions. Changing the start time opens the exam again and hides the marks. The posters and the result sheet are drawn in the browser by `src/utils/images`.

Each participant gets a six-digit entry code to get back in on another phone. If someone loses theirs, it is in the admin panel under Participants. Changing `SESSION_SECRET` changes every code.

## Photo credits

- `memorial.webp`: Nasir Khan Saikat, CC BY-SA 2.0, recoloured, flag removed. The derived image is under the same licence.
- `march-7.webp`: Press Information Department, public domain.
- `jagannath-hall.webp`: Pritam Saha, CC BY-SA 4.0.
- `refugees.webp`: ETH-Bibliothek Zürich, CC BY-SA 4.0.
- `aparajeyo.webp`: Nurunnaby Chowdhury (Hasive), CC BY-SA 4.0.
- `intellectuals.webp`: Muhammad Nazmul Hasan, CC BY-SA 3.0.
- `surrender.webp`: Indian Navy, GODL-India.

All come from Wikimedia Commons, were turned black and white, and are credited in the site footer. Derived images keep the licence of the original. Keep the credits if you keep the photos.
