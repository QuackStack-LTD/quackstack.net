# quackstack.net
The repository for the Official site. Hosted on [quackstack.net](https://quackstack.net)

## The static site (`docs/`)

Plain HTML, CSS and a little JavaScript. No framework, no build, no server: open `docs/index.html` or run `python3 -m http.server -d docs`.

It is made for GitHub Pages: Settings → Pages → Deploy from a branch → `main`, folder `/docs`. `docs/CNAME` tells Pages the address is quackstack.net, and it answers there once the DNS records of the domain point to GitHub:

- `A` for `quackstack.net`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- `CNAME` for `www`: `quackstack-ltd.github.io`
- leave `MX` and `TXT` as they are, they are for the mail

After a change in `style.css` or `app.js`, change the number after `?v=` in the HTML files, or visitors keep the old file from their browser's cache with the new page.

The contact form opens the visitor's own mail app with the letter written, since Pages cannot send mail.
