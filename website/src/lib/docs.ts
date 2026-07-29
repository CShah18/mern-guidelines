import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

// The docs directory is one level up from the website folder
const docsDirectory = path.join(process.cwd(), '../docs');

export interface DocPost {
  slug: string;
  title: string;
  content: string;
}

export interface NavItem {
  title: string;
  slug: string;
  children?: NavItem[];
}

// Format folder names (e.g., "04-nextjs" -> "Nextjs", "00-getting-started" -> "Getting Started")
function formatTitle(str: string) {
  return str
    .replace(/^\d+-/, '') // Remove leading numbers and dash
    .replace(/-/g, ' ') // Replace dashes with spaces
    .replace(/\b\w/g, (c) => c.toUpperCase()); // Title case
}

export function getDocsNavigation(): NavItem[] {
  if (!fs.existsSync(docsDirectory)) return [];

  const folders = fs.readdirSync(docsDirectory, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)
    .sort();

  return folders.map(folder => {
    const folderPath = path.join(docsDirectory, folder);
    const files = fs.readdirSync(folderPath)
      .filter(file => file.endsWith('.md'))
      .sort(); // Sort files alphabetically

    const children = files.map(file => {
      const slug = file.replace(/\.md$/, '');
      const fullPath = path.join(folderPath, file);
      
      // We can try to read frontmatter, or just format the filename
      let title = formatTitle(slug);
      try {
        const fileContents = fs.readFileSync(fullPath, 'utf8');
        const { data } = matter(fileContents);
        if (data.title) title = data.title;
      } catch (e) {}

      return {
        title: title === 'Readme' ? 'Overview' : title,
        slug: `${folder}/${slug}`,
      };
    });

    // Bring README (Overview) to the top if it exists
    children.sort((a, b) => {
      if (a.slug.endsWith('README')) return -1;
      if (b.slug.endsWith('README')) return 1;
      return 0;
    });

    return {
      title: formatTitle(folder),
      slug: folder,
      children,
    };
  });
}

export function getDocBySlug(slugArray: string[]): DocPost | null {
  const relativePath = slugArray.join('/') + '.md';
  const fullPath = path.join(docsDirectory, relativePath);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug: slugArray.join('/'),
    title: data.title || formatTitle(slugArray[slugArray.length - 1]),
    content,
  };
}
