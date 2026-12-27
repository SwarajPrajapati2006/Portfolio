# Portfolio admin

Open `/admin` and sign in with the owner email and password from this project's Supabase Authentication users. Choose **Projects**, **3D showcase**, **Résumé**, **Certificates**, **Skills**, or **Photos**, then **Save & publish**. The portfolio refreshes its data on page load and when its tab regains focus.

**Projects** starts with the ten original projects. The first edit saves the list in `profile.projects`. New projects appear first. You can include a full-stack or frontend project in Hackathons too. Keep the original titles in `src/components/work.js` stable because they identify bundled images. You can freely rename a project through the admin panel.

**3D showcase** controls Selected Work after About Me on the homepage. Select one to three projects and use the arrows to set their order. Click a thumbnail to preview it. Removing a slide keeps the project in the gallery. Save the selection to pin it, or choose **Use automatic selection** and publish to return to the default order. If you delete the last pinned project, the showcase automatically selects from the remaining projects.

In **Projects**, edit a project to override its automatic phone or laptop frame. The optional `device` and `showcasePosition` fields live inside each project in `profile.projects`. No schema update is needed.

**Résumé** lets you preview and replace your PDF, hide both public links or restore the original file. Removing links leaves the original `/Resume.pdf` and previous uploads reachable by their direct URLs.

The existing Supabase project already has the fields in `projects-resume.sql`. That file upgrades older installations. Fresh installations use `portfolio-setup.sql`.

## Deployment

Use a signed commit on `main` for production. If Vercel blocks a deployment before the build starts, check the signature on the latest GitHub commit. After deploying, open `/admin` to confirm the sign-in form loads.

The current Supabase project already has its tables, owner policies and public `portfolio-media` bucket. Its 13 original skills and seven certificates have been imported. Leave the setup script alone for this project.

For Vercel, copy the three values from the local, ignored `.env.local` into the project's environment settings before building and deploying.

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_PORTFOLIO_OWNER_ID`

Vite exposes these values in the browser. Never put a secret key, service role key or password in these settings. The owner check in the database controls writes. Keep new sign-ups disabled.

## Media and recovery

Only upload public content. Images can be PNG, JPEG or WebP. Certificates can also use a PDF. The admin accepts files up to 10 MB each. Replacing or removing an entry leaves its uploaded files accessible by URL in Storage, so check for shared links before deleting a file there.

The original certificate images use `builtin:N` references to the ordered list in `src/defaults.js`. Keep that order and the PDF paths in `public/certificates` intact. An empty list can be restored from the admin page. If the initial database request fails, the public portfolio displays the original bundled content.

For a separate new project only, create an owner in Supabase Auth, replace the UID placeholder in `portfolio-setup.sql`, run it once, create a public bucket named `portfolio-media`, and disable new sign-ups. Configure the three build variables above and use the import buttons in the empty lists.
