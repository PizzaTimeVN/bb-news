import { JSDOM } from 'jsdom';

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { url, source } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const response = await fetch(url);
    const html = await response.text();
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    let content = '';
    let paragraphs = [];

    // Extract based on source
    switch (source) {
      case 'dantri':
        const dantriContent = doc.querySelector('.singular-content') || 
                             doc.querySelector('.detail-content');
        if (dantriContent) {
          paragraphs = Array.from(dantriContent.querySelectorAll('p'));
        }
        break;

      case 'vov':
        const vovContent = doc.querySelector('.detail-content') ||
                          doc.querySelector('.article-body');
        if (vovContent) {
          paragraphs = Array.from(vovContent.querySelectorAll('p'));
        }
        break;

      default:
        // Generic extraction - get all paragraphs from article/main content
        const article = doc.querySelector('article') || 
                       doc.querySelector('main') ||
                       doc.querySelector('[role="main"]');
        if (article) {
          paragraphs = Array.from(article.querySelectorAll('p'));
        }
    }

    // Extract text from paragraphs (no images)
    content = paragraphs
      .map(p => p.textContent.trim())
      .filter(text => text.length > 20) // Remove very short paragraphs
      .join('\n\n');

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    return res.status(200).json({ content });

  } catch (error) {
    console.error('Error fetching article:', error);
    return res.status(500).json({ error: 'Failed to fetch article' });
  }
}
