# Insert Disk 404
Retro amber-CRT site. Valid pages return 200; every other URL returns a REAL HTTP 404 and shows the terminal.

Run locally:  node server.js   (then open http://localhost:3000)
Test:         curl -I http://localhost:3000/nope   -> 404

Deploy:
- Netlify: publish the `public` folder (the `_redirects` file makes unknown URLs return a 404 status).
- Any Node host (Render, Railway, VPS): run `node server.js`.
