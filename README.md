# Forma

A responsive furniture storefront built with React, Vite, Tailwind CSS, GSAP, Three.js and Express. The included catalog, brand, pricing and US shipping policy are fictional.

## Run locally

The project was tested on Node.js 22.4.0 and npm 10.8.1. Use these commands from the project folder in Windows PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:5173](http://localhost:5173) or the local URL printed by Vite. On other platforms use `npm` in place of `npm.cmd`.

## Try the shop

- Choose a plus marker in the homepage image to open that product. Swipe or use the arrows to change collections.
- Search by product, material or category. The heart saves a piece to your wishlist.
- Open [Sora Lounge Chair](http://localhost:5173/product/sora) and select **View in 3D**. Drag or use the left and right arrows to rotate. Nine products include approximate 3D models. The viewer loads on demand and requires WebGL 2.
- Add products to the bag, choose checkout, and enter sample details such as `demo@example.org` and ZIP code `10001`. Choose standard or express shipping to see the total change.
- Open **Order history** in the footer to revisit receipts from this browser.

## Demo checkout

This project does not charge cards, reserve stock, send email, calculate taxes or ship goods. Use fictitious checkout details. The API validates the address and discards it. It recalculates totals using the catalog. Express saves receipts under `.data/orders` locally. Netlify uses a site store in Netlify Blobs. Anyone with a receipt URL can view its purchased items, prices and delivery method.

The bag, wishlist and up to 50 recent receipts are stored in the browser. There are no customer accounts. Selling real inventory would require a payment provider, inventory and order management, fulfillment and production data storage.

## Production build

```powershell
npm.cmd run build
npm.cmd start
```

Open [http://localhost:3000](http://localhost:3000). Express serves the compiled frontend, direct page links and the order API. The API needs a Node server with write access to its receipt directory. Set `PORT` and `ORDER_DIR` to override the defaults. A static copy of `dist` alone cannot process orders.

## Publish to GitHub and Netlify

1. Create an [empty GitHub repository](https://github.com/new) named `forma-store`. Leave the README, license and .gitignore options off. Choose private if you want to share only the deployed site.
2. In Windows CMD, replace `YOUR-USERNAME` with your GitHub username. Run the following once for a new repository. Check the staged file list before committing.

```cmd
cd /d "D:\Portfolio\Portfolio 1"
git init -b main
git add .
git status --short
git commit -m "Initial Forma storefront"
git remote add origin https://github.com/YOUR-USERNAME/forma-store.git
git push -u origin main
```

3. In [Netlify](https://app.netlify.com/), choose **Add new project** → **Import a Git repository** → **GitHub**. Grant access to the repository and select it. Use branch `main` and leave the base directory blank.
4. Confirm the settings from [netlify.toml](netlify.toml). The build command is `npm run build`, the publish directory is `dist`, and the functions directory is `netlify/functions`. Deploy the project. Use Git import so Netlify includes the order function.
5. Open the deployed URL, refresh `/product/sora`, and place a demo order using sample details. Open the receipt link in a private window to check that it loads from Netlify Blobs.

To update the linked project, review your changes, run `git add .`, commit with `git commit -m "Update storefront"`, then run `git push`. Netlify builds the new commit automatically.

See [GitHub's instructions](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github), [Netlify's repository deployment guide](https://docs.netlify.com/start/quickstarts/deploy-from-repository/) and [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/).

## Customize

| File | What to edit |
| --- | --- |
| `src/catalog.js` | Products, collections, prices in USD, desktop image markers and shipping rules |
| `src/Home.jsx` | Homepage sections and phone image markers |
| `src/styles.css`, `tailwind.config.js` | Responsive layouts, type and colors |
| `src/models.js`, `src/Viewer.jsx` | Product geometry, materials and 3D controls |
| `server/receipt.js` | Shared receipt creation and validation |
| `server/orders.js`, `netlify/functions/api.mjs` | Express and Netlify receipt storage |
| `public/images/` | Storefront photography in WebP format |

To replace a photo, use the same filename and aspect ratio. The [image prompts](docs/image-prompts.md) record the original image set. To prepare a new set from PNGs named after the prompt headings, run `node scripts/prepare-images.mjs path/to/source tmp/new-images`. Review the results before copying them into `public/images`. The script expects the category and product source sheets to use equal quadrants.

## Checks

```powershell
npm.cmd test
npm.cmd run test:browser
```

The first command checks catalog references, geometry, search, totals and order validation. The browser suite starts an isolated local Vite server, exercises the shop at desktop and phone sizes, and saves screenshots and test receipts under `tmp/`. It uses installed Chrome through Playwright. Set `$env:BROWSER = 'msedge'` to use Microsoft Edge instead.
