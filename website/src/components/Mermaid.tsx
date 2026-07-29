'use client';

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark', // Fits the dark theme aesthetic
});

export function Mermaid({ chart }: { chart: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    
    const renderChart = async () => {
      try {
        const id = `mermaid-${Math.random().toString(36).substring(2, 10)}`;
        const { svg: renderedSvg } = await mermaid.render(id, chart);
        
        if (isMounted) {
          setSvg(renderedSvg);
        }
      } catch (error) {
        console.error("Mermaid parsing failed", error);
        if (isMounted) {
          setSvg(`<div class="text-red-500 text-sm p-4 border border-red-500 rounded bg-red-500/10">Invalid mermaid syntax</div>`);
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (!svg) {
    return <div className="animate-pulse h-32 bg-muted/30 rounded-lg w-full flex items-center justify-center text-muted-foreground text-sm">Rendering diagram...</div>;
  }

  return (
    <div 
      ref={containerRef} 
      dangerouslySetInnerHTML={{ __html: svg }} 
      className="my-6 overflow-x-auto flex justify-center bg-[#0d1117] p-4 rounded-xl border shadow-inner [&_svg]:max-w-full" 
    />
  );
}
