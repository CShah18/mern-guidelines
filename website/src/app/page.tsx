import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-gradient-to-br from-background to-muted">
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
        MERN Guidelines
      </h1>
      <p className="text-xl text-muted-foreground max-w-2xl mb-12">
        A comprehensive, production-ready guide to building scalable full-stack applications with MongoDB, Express, React, and Node.js.
      </p>
      <Link 
        href="/docs/00-getting-started/README"
        className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors text-lg"
      >
        Read the Docs
      </Link>
    </div>
  );
}
