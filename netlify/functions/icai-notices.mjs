const OFFICIAL_PORTALS = [
  {
    id: 'portal-exam',
    title: 'ICAI Examination Department — Important Announcements',
    category: 'Exam Dept',
    date: 'Official Portal',
    url: 'https://www.icai.org/category/examination',
    summary: 'Admit cards, exam timetable updates, centre notices, and official exam day guidelines.',
    isPinned: true,
  },
  {
    id: 'portal-bos',
    title: 'ICAI BoS Knowledge Portal — New Scheme Modules, RTP & MTP',
    category: 'BoS Academic',
    date: 'New Scheme',
    url: 'https://boslive.icai.org/',
    summary: 'Official CA Foundation Study Material, Revision Test Papers (RTP), Mock Test Papers (MTP) & Suggested Answers.',
    isPinned: true,
  },
  {
    id: 'portal-ssp',
    title: 'ICAI SSP & Exam Admit Card Portal (eservices.icai.org)',
    category: 'Admit Card',
    date: 'Official Login',
    url: 'https://eservices.icai.org/',
    summary: 'Download CA Foundation Admit Card, check roll number and exam centre details.',
    isPinned: true,
  },
];

function stripTags(html) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#8211;|&ndash;/g, '-')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchIcaiLiveAnnouncements() {
  const sources = [
    { url: 'https://www.icai.org/category/examination', category: 'Exam Dept' },
    { url: 'https://www.icai.org/category/students-announcements', category: 'BoS Students' },
  ];

  const collected = [];

  for (const src of sources) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5500);
      const res = await fetch(src.url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CASarthiStudyBot/1.0)',
          Accept: 'text/html,application/xhtml+xml',
        },
      });
      clearTimeout(timer);

      if (!res.ok) continue;
      const html = await res.text();

      const linkRegex = /<a[^>]+href=["'](https?:\/\/[^"']*icai\.org\/post\/[^"']+|\/post\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let match;
      let count = 0;

      while ((match = linkRegex.exec(html)) !== null && count < 10) {
        let href = match[1];
        if (href.startsWith('/')) href = `https://www.icai.org${href}`;
        const rawTitle = stripTags(match[2]);
        if (!rawTitle || rawTitle.length < 18) continue;

        const lower = rawTitle.toLowerCase();
        const isFoundationRelevant =
          lower.includes('foundation') ||
          lower.includes('mock test') ||
          lower.includes('admit card') ||
          lower.includes('examination') ||
          lower.includes('bos') ||
          lower.includes('january') ||
          lower.includes('revised') ||
          lower.includes('important announcement');

        if (!isFoundationRelevant && collected.length >= 6) continue;

        const dateMatch = rawTitle.match(/\(([^)]*202\d[^)]*)\)/);
        const dateStr = dateMatch ? dateMatch[1] : 'Recent Notice';

        if (!collected.some((item) => item.url === href)) {
          collected.push({
            id: `live-${collected.length + 1}`,
            title: rawTitle,
            category: src.category,
            date: dateStr,
            url: href,
            summary: 'Live announcement fetched directly from icai.org.',
            isPinned: false,
          });
          count++;
        }
      }
    } catch {
      // Fallback gracefully
    }
  }

  return collected.slice(0, 12);
}

export async function handler(event) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=900',
    'Access-Control-Allow-Origin': '*',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  try {
    const liveNotices = await fetchIcaiLiveAnnouncements();
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        fetchedAt: new Date().toISOString(),
        liveCount: liveNotices.length,
        notices: [...liveNotices, ...OFFICIAL_PORTALS],
      }),
    };
  } catch {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        fetchedAt: new Date().toISOString(),
        liveCount: 0,
        notices: OFFICIAL_PORTALS,
      }),
    };
  }
}
