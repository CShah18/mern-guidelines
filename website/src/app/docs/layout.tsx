import { getDocsNavigation } from '@/lib/docs';
import { Sidebar } from '@/components/Sidebar';
import { ReactNode } from 'react';

export default function DocsLayout({ children }: { children: ReactNode }) {
  const navigation = getDocsNavigation();

  return (
    <div className="flex min-h-screen">
      <Sidebar navigation={navigation} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
