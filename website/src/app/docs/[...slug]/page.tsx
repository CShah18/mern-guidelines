import { getDocBySlug } from '@/lib/docs';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import 'highlight.js/styles/github-dark.css';
import { ChatWidget } from '@/components/ChatWidget';
import { Mermaid } from '@/components/Mermaid';

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export default async function DocPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);

  if (!doc) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-6 sm:px-12 lg:px-16 relative">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">
        {doc.title}
      </h1>
      
      <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-semibold prose-a:text-primary hover:prose-a:text-primary/80 prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none prose-pre:bg-[#0d1117] prose-pre:p-4 prose-pre:rounded-lg prose-pre:border">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeHighlight]}
          components={{
            code({node, inline, className, children, ...props}: any) {
              const match = /language-(\w+)/.exec(className || '')
              if (!inline && match && match[1] === 'mermaid') {
                return <Mermaid chart={String(children).replace(/\n$/, '')} />
              }
              return <code className={className} {...props}>
                {children}
              </code>
            }
          }}
        >
          {doc.content}
        </ReactMarkdown>
      </div>

      <ChatWidget documentContent={doc.content} />
    </div>
  );
}
