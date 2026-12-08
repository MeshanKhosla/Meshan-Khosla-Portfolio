import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { blogDescription, blogFeedTitle } from '../utils/site-metadata';

export async function GET(context: APIContext) {
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  const blogUrl = new URL('/blog/', context.site ?? 'https://meshan.dev');
  const feedUrl = new URL('/rss.xml', blogUrl);

  return rss({
    title: blogFeedTitle,
    description: blogDescription,
    site: blogUrl,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en</language><atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
    })),
  });
}
