// The bottom menu icons, one drawn for each tab
const P1 = 'pathLength="1"';
export const ICON = { Today: `<g class="a1"><path class="t" d="M5.5 6.5h4v13h-4zM16.5 6.5h4v13h-4z"/><path d="M2.5 9.5v7M23.5 9.5v7M9.5 13h7"/></g>`,
  Body: `<g class="a2"><circle cx="13" cy="4.6" r="2.9"/><path class="t" d="M7 10h12l-2.4 13.5H9.4z"/><path d="M4 10.5v9M22 10.5v9"/></g>`,
  Log: `<path class="t" d="M3.5 5.5h19v4h-19z"/><path d="M3.5 5.5h19v17h-19zM8.5 2.5v5M17.5 2.5v5"/><path class="a3" ${P1} d="M8.5 15.5l3.5 3.5 6-6.5"/>`,
  Progress: `<path class="t" d="M3.5 17.5h4v5h-4zM11 13.5h4v9h-4z"/><path d="M18.5 13.5v9h4v-9"/><path class="a4" d="M4 11.5l7-6.5 4 3 7-6M17 2h5v5"/>`,
  Plan: `<path d="M4.5 4.5h17v19h-17z"/><path class="t" d="M9.5 2.5h7v4h-7z"/>${[0, 1, 2].map(i => `<path class="a5" style="--n:${i}" d="M8 ${11.5 + i * 4}h2M12.5 ${11.5 + i * 4}h${[6, 4, 6][i]}"/>`).join('')}` };
