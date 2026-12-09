/** @type {import('next').NextConfig} */
const nextConfig = {
  // Armory protocols are read from disk at request time (outside public/ so they
  // stay behind the Architect gate) — make sure Vercel ships them with the route.
  outputFileTracingIncludes: {
    '/ops/armory/[protocolId]': ['./armory/protocols/**/*', './armory/client-bar.js'],
    '/ops/armory/doctrine': ['./armory/doctrine/*.md'],
    // The client file's arc checklist reads every movement from the week cards.
    '/ops/api/clients/[clientId]': ['./armory/protocols/**/*'],
    '/ops/api/clients/[clientId]/arc-ticks': ['./armory/protocols/**/*'],
    '/ops/command': ['./hub/ROADMAP.md', './hub/LEDGER.md', './hub/LINKS.md', './hub/HVO_PLAYBOOK.md', './hub/RECUP_PRICING.md', './hub/INTAKE.md'],
    '/ops/archive/[[...path]]': ['./archive/*.html', './archive/data/**/*.json', './archive/BRAIN.md', './archive/docs/*.md', './archive/files/**/*'],
  },
  // RECUP.STN pages on our own domain (studio.theoperatorplaybook.com/recup/…), clean URLs.
  // /station alone would break the pages' relative links (assets/…), so send it to the hub page by name.
  async redirects() {
    return [{ source: '/station', destination: '/station/index.html', permanent: false }];
  },
  async rewrites() {
    // ?lang=zh|ms|fr serves that language (built by scripts/build-recup-i18n.py); anything else is English.
    const langs = ['zh', 'ms', 'fr'];
    return {
      beforeFiles: ['guide', 'deck'].flatMap((page) =>
        langs.map((lang) => ({
          source: `/recup/${page}`,
          has: [{ type: 'query', key: 'lang', value: lang }],
          destination: `/recup/${page}-${lang}.html`,
        })),
      ),
      afterFiles: [
        { source: '/recup/guide', destination: '/recup/guide.html' },
        { source: '/recup/deck', destination: '/recup/deck.html' },
        // Hotel fitness and spa version (sales/recup-deck-hotel): two roads, sponsored or members pay.
        { source: '/recup/deck-hotel', destination: '/recup/deck-hotel.html' },
        // RECUP.STN God Terminal and check-ins on our own domain (founder, 27 Nov: no github.io in any link).
        // The files still deploy from the recup-station repo; this serves them at /station/… unchanged.
        { source: '/station/:path*', destination: 'https://joeycoachie.github.io/recup-station-/:path*' },
      ],
    };
  },
};

export default nextConfig;