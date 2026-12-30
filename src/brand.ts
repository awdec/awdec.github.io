// One continuous AW silhouette shared by the header and the tab icon.
const path = 'M0 46 31 0H57L72 30 82 16 91 30 106 8H121L95 46H83L78 35 70 46H65L44 9 27 33H52L43 46Z';

export const mark = `<svg aria-hidden="true" viewBox="0 0 121 46" fill="currentColor"><path d="${path}"/></svg>`;

const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
  <rect width="140" height="140" rx="28" fill="#0b2052"/>
  <path transform="translate(9.5 47)" fill="white" d="${path}"/>
</svg>`;
export const favicon = 'data:image/svg+xml,' + encodeURIComponent(tile);
