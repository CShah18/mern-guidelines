---
title: React SEO Best Practices
description: How to optimize single-page React applications for search engines.
---

# React SEO Best Practices

Single-page applications (SPAs) built with React present unique challenges for Search Engine Optimization (SEO). Because React ships an initially empty HTML file (`<div id="root"></div>`) and relies on JavaScript to render content, older or less sophisticated search engine bots may struggle to index the page correctly.

Here are the best practices for improving SEO in a standard React application.

## 1. Pre-rendering or Server-Side Rendering
If you are building a highly content-driven site, consider adopting a meta-framework like Next.js (which handles SSR out of the box). However, if you are sticking with plain React (e.g., Vite or CRA):
- Use **Pre-rendering** tools like `react-snap` to generate static HTML files for your routes at build time.
- Consider **Dynamic Rendering** solutions like `prerender.io`, which serve static HTML specifically to web crawlers while serving the normal JS app to regular users.

## 2. Dynamic Meta Tags, Open Graph, and JSON-LD
To ensure each route in your app has the correct meta tags and structured data, use a library like `react-helmet-async`. This allows you to inject `<title>`, `<meta>`, and `<script type="application/ld+json">` tags directly into the `<head>` of the document.

### Comprehensive SEO Header Example
Here is a complete example of a React component injecting standard SEO tags, Open Graph (Social) tags, and Schema.org JSON-LD structured data.

```jsx
import { Helmet } from 'react-helmet-async';

function ArticlePage({ article }) {
  // Generate JSON-LD Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.title,
    "image": [article.imageUrl],
    "datePublished": article.publishDate,
    "author": [{
      "@type": "Person",
      "name": article.authorName,
    }]
  };

  return (
    <>
      <Helmet>
        {/* Standard SEO Tags */}
        <title>{article.title} | My React App</title>
        <meta name="description" content={article.excerpt} />
        <link rel="canonical" href={`https://mywebsite.com/articles/${article.slug}`} />

        {/* Open Graph (Facebook, LinkedIn) */}
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.excerpt} />
        <meta property="og:image" content={article.imageUrl} />
        <meta property="og:url" content={`https://mywebsite.com/articles/${article.slug}`} />
        <meta property="og:type" content="article" />

        {/* Twitter Cards */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={article.excerpt} />
        <meta name="twitter:image" content={article.imageUrl} />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      </Helmet>
      
      <article>
        <h1>{article.title}</h1>
        <p>{article.content}</p>
      </article>
    </>
  );
}
```

## 3. Proper Routing
Ensure you are using `BrowserHistory` (standard URLs like `/about`) rather than `HashHistory` (URLs like `/#/about`). Search engines generally ignore anything after the `#` symbol in a URL, which means they won't crawl your internal pages.

## 4. Crawlable Links
Do not rely on JavaScript `onClick` events for primary navigation if you want crawlers to follow the links. Always use standard `<a>` tags. If using React Router, the `<Link>` component automatically renders an `<a>` tag.

- **Bad for SEO:** `<button onClick={() => navigate('/products')}>Products</button>`
- **Good for SEO:** `<Link to="/products">Products</Link>`

## 5. Semantic HTML
Search engines rely on semantic tags to understand the structure and importance of your content.
- Use one `<h1>` per page.
- Use `<header>`, `<main>`, `<article>`, `<section>`, and `<footer>` instead of a generic `<div className="header">`.

## 6. Image Optimization
Ensure all `<img>` tags have descriptive `alt` attributes. This helps search engines understand the image content and improves accessibility.

For a concise, actionable list of these items, check out the [SEO Checklist](../19-checklists/seo.md).
