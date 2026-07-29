import Link from 'next/link';
import { NavItem } from '@/lib/docs';

export function Sidebar({ navigation }: { navigation: NavItem[] }) {
  return (
    <aside className="w-64 border-r bg-muted/30 p-4 hidden md:block overflow-y-auto h-screen sticky top-0">
      <div className="font-bold text-xl mb-6">MERN Guidelines</div>
      <nav className="space-y-6">
        {navigation.map((section) => (
          <div key={section.slug}>
            <h3 className="font-semibold text-sm text-foreground/90 tracking-tight mb-2">
              {section.title}
            </h3>
            {section.children && (
              <ul className="space-y-1 border-l ml-2 pl-4">
                {section.children.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/docs/${item.slug}`}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors block py-1"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
