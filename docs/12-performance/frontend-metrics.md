# Frontend Metrics (Core Web Vitals)

> Understanding and optimizing what the user actually sees and feels.

Google measures the performance of your website using **Core Web Vitals**. These directly impact your SEO ranking and user conversion rates.

## 1. LCP (Largest Contentful Paint)
**Measures**: Loading performance.
**Definition**: How long it takes for the largest image or text block to become visible in the viewport.
**Target**: < 2.5 seconds.

### How to improve LCP:
1. **Optimize Images**: Use Next.js `<Image>` component. It automatically converts images to WebP/AVIF and resizes them based on the device.
2. **Preload Critical Assets**: If your LCP is a hero image, add a preload link tag to fetch it immediately.
3. **Use SSR/SSG**: If the LCP is text (like a blog post title), server-side rendering ensures it arrives in the initial HTML document, rather than waiting for React to hydrate and fetch data.

## 2. INP (Interaction to Next Paint)
**Measures**: Interactivity and responsiveness. (Replaced FID in 2024).
**Definition**: How long it takes for the page to visually respond after a user clicks, taps, or presses a key.
**Target**: < 200 milliseconds.

### How to improve INP:
1. **Reduce JavaScript execution time**: If the main thread is busy parsing 2MB of JavaScript, it cannot respond to a button click.
2. **Code Splitting**: Don't load the JS for the settings modal on the homepage. Use React `lazy()` or Next.js `dynamic()` to load it only when clicked.
3. **Yield to the Main Thread**: If you have heavy JS calculations, break them up using `setTimeout` or Web Workers so the browser has a chance to paint frame updates.

## 3. CLS (Cumulative Layout Shift)
**Measures**: Visual stability.
**Definition**: How much the page content jumps around as it loads.
**Target**: < 0.1.

### How to improve CLS:
1. **Always include width and height size attributes on images and videos.** This reserves the space on the page before the image downloads.
2. **Never insert content dynamically above existing content**, unless in response to a user interaction.
3. **Preload fonts**: Web fonts loading late can cause the text to change size, shifting the layout (FOUT - Flash of Unstyled Text).

## 4. Bundle Size Optimization

The number one cause of poor frontend performance is shipping too much JavaScript.

1. **Analyze your bundle**: Use `@next/bundle-analyzer` or `source-map-explorer` to see what is taking up space.
2. **Beware of massive libraries**: Don't import all of `lodash` just for one function. Import specific functions (`import debounce from 'lodash/debounce'`). Better yet, use modern native JS methods.
3. **Use React Server Components (Next.js App Router)**: Because RSCs never send their dependencies to the browser, you can use massive libraries (like `marked` for Markdown rendering) on the server with 0kb impact on the client bundle.

## Interview Questions

1. **What are Core Web Vitals?** — A set of specific factors that Google considers important in a webpage's overall user experience, consisting of LCP (loading speed), INP (interactivity), and CLS (visual stability).

2. **How does setting `width` and `height` on an `<img>` tag improve performance?** — It doesn't make the image download faster, but it improves the CLS score. It tells the browser exactly how much space to reserve for the image, preventing the rest of the page from suddenly jumping down when the image finally renders.

## Checklist

- [ ] Next.js `<Image>` used for all static and external images
- [ ] Explicit width/height (or aspect-ratio CSS) set on media elements
- [ ] Code splitting (`lazy`/`dynamic`) used for components not visible on initial load
- [ ] Bundle size analyzed for bloated third-party dependencies

## References
- [Web Vitals (web.dev)](https://web.dev/articles/vitals)
- [Next.js Optimizing Images](https://nextjs.org/docs/app/building-your-application/optimizing/images)
