const siteUrl = 'https://arnevo.co';
const imageUrl = `${siteUrl}/assets/arnevo-social.png`;

export function renderSocialMetadata(html, pagePath) {
  const head = html.match(/<head>[\s\S]*?<\/head>/i)?.[0];
  const socialTags = /<meta (?:property="og:|name="twitter:)([^"]+)" content="([^"]*)">/gi;
  const overrides = new Map([...head?.matchAll(/<meta property="og:(type|title|description)" content="([^"]+)">/gi) ?? []]
    .map(([, key, value]) => [key, value]));
  const title = overrides.get('title') ?? head?.match(/<title>([^<]+)<\/title>/i)?.[1].trim();
  const description = overrides.get('description') ?? head?.match(/<meta name="description" content="([^"]+)">/i)?.[1].trim();
  if (!title || !description) throw new Error(`Missing title or description for ${pagePath}`);

  const path = pagePath.replace(/index\.html$/, '').replace(/\/?$/, '/');
  const pageUrl = new URL(path, siteUrl).href;
  const imageAlt = 'Arnevo Creative Studio logosu';
  const openGraph = {
    type: overrides.get('type') ?? 'website',
    title: title.replaceAll('"', '&quot;'),
    description,
    url: pageUrl,
    image: imageUrl,
    'image:type': 'image/png',
    'image:width': '1200',
    'image:height': '630',
    'image:alt': imageAlt,
  };
  const twitter = {
    card: 'summary_large_image',
    title: openGraph.title,
    description,
    image: imageUrl,
    'image:alt': imageAlt,
  };
  const tags = [
    ...Object.entries(openGraph).map(([key, value]) => `<meta property="og:${key}" content="${value}">`),
    ...Object.entries(twitter).map(([key, value]) => `<meta name="twitter:${key}" content="${value}">`),
  ];
  const updatedHead = head.replace(socialTags, '').replace('</head>', () => `\n  ${tags.join('\n  ')}\n</head>`);
  return html.replace(head, () => updatedHead);
}
