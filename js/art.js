// Product artwork, drawn as SVG from each product's own colours.
//
// I didn't want stock photos of somebody else's snacks, and I didn't want
// hotlinks that break the week someone reviews this. So every product gets
// a printed packet: a crimped top, a scalloped label, truck-art corners and
// one motif. It also means the shop works completely offline.

const MOTIFS = {
  chilli: (c) => `
    <path d="M100 62c26 4 40 26 36 52-3 22-20 36-40 38 14-10 20-26 16-44-3-16-14-28-28-34 5-8 10-12 16-12z" fill="${c}"/>
    <path d="M96 66c-2-12 4-22 16-26-2 4-2 8 0 12 6-4 12-4 18-2-10 8-22 12-34 16z" fill="#146b54"/>`,
  lotus: (c) => `
    <g fill="${c}">
      <path d="M100 44c12 16 12 38 0 56-12-18-12-40 0-56z"/>
      <path d="M64 58c18 4 30 18 34 38-20-2-34-16-34-38z" opacity=".75"/>
      <path d="M136 58c-18 4-30 18-34 38 20-2 34-16 34-38z" opacity=".75"/>
      <path d="M52 96c30 14 66 14 96 0-10 22-28 34-48 34s-38-12-48-34z" opacity=".55"/>
    </g>`,
  sun: (c) => `
    <g fill="${c}">
      ${Array.from({ length: 12 }, (_, i) =>
        `<path d="M100 34l7 22h-14z" transform="rotate(${i * 30} 100 92)"/>`).join("")}
      <circle cx="100" cy="92" r="30"/>
      <circle cx="100" cy="92" r="19" fill="#fff6e9" opacity=".9"/>
      <circle cx="100" cy="92" r="10"/>
    </g>`,
  leaf: (c) => `
    <g fill="${c}">
      <path d="M100 138C66 118 54 78 64 42c36 4 66 30 72 68 2 14-2 26-10 34 2-34-14-66-44-86 22 26 30 54 26 84z"/>
      <path d="M100 138c-2 8-8 14-16 18 8 2 18-2 22-10z" opacity=".7"/>
    </g>`,
  star: (c) => `
    <g fill="${c}">
      <path d="M100 36l13 34 36-4-26 25 10 35-33-19-33 19 10-35-26-25 36 4z"/>
      <circle cx="100" cy="92" r="13" fill="#fff6e9"/>
      <circle cx="58" cy="130" r="5"/><circle cx="144" cy="130" r="5"/>
    </g>`,
};

export function packetArt(product, { small = false } = {}) {
  const [bg, packet, accent] = product.colours;
  const id = product.id + (small ? "-s" : "");
  const initials = product.brand.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return `
  <svg viewBox="0 0 200 200" role="img" aria-label="${product.name} packet illustration" preserveAspectRatio="xMidYMid slice">
    <defs>
      <pattern id="dots-${id}" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="2" fill="${accent}" opacity=".35"/>
        <circle cx="11" cy="11" r="2" fill="${packet}" opacity=".25"/>
      </pattern>
    </defs>
    <rect width="200" height="200" fill="${bg}"/>
    <rect width="200" height="200" fill="url(#dots-${id})"/>
    <circle cx="100" cy="104" r="76" fill="#fff6e9" opacity=".65"/>
    <!-- the packet -->
    <g>
      <path d="M52 30h96l6 140a8 8 0 0 1-8 9H54a8 8 0 0 1-8-9z" fill="${packet}"/>
      <path d="M52 30h96l2 14H50z" fill="#1d140e" opacity=".22"/>
      ${Array.from({ length: 12 }, (_, i) =>
        `<rect x="${54 + i * 8}" y="30" width="3" height="14" fill="#fff6e9" opacity=".55"/>`).join("")}
      <rect x="50" y="158" width="100" height="7" fill="${accent}"/>
      <rect x="50" y="168" width="100" height="3" fill="#fff6e9" opacity=".8"/>
      <!-- scalloped label -->
      <g>
        ${Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2;
          return `<circle cx="${(100 + Math.cos(a) * 43).toFixed(1)}" cy="${(98 + Math.sin(a) * 43).toFixed(1)}" r="8" fill="#fff6e9"/>`;
        }).join("")}
        <circle cx="100" cy="98" r="44" fill="#fff6e9"/>
        <circle cx="100" cy="98" r="38" fill="none" stroke="${accent}" stroke-width="1.6" stroke-dasharray="3 4"/>
      </g>
      <g transform="translate(0,6) scale(.82) translate(22,10)">${MOTIFS[product.motif](packet)}</g>
      <text x="100" y="152" text-anchor="middle" font-family="Mukta,sans-serif" font-weight="800"
            font-size="10" letter-spacing="2.5" fill="#fff6e9">${initials} · EST. GALI 5</text>
    </g>
  </svg>`;
}

export const spiceMarks = (n) =>
  n === 0
    ? `<span class="spice spice-none">No heat</span>`
    : `<span class="spice" title="Heat ${n} of 3" aria-label="Heat ${n} of 3">${"●".repeat(n)}<span class="spice-off">${"●".repeat(3 - n)}</span></span>`;
