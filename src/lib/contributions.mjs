// Manually curated forks to which I have contributed. Store stable source links
// only; the public portfolio does not list individual commits or contribution details.
/** @type {Record<string,{upstream:string}>} */
export const contributedForks = {
  'miuread-koreader': {
    upstream: 'https://github.com/miumiupy98-art/miuread-koreader',
  },
};
/** @param {string} name */
export function contributionFor(name) {
  return contributedForks[name.toLowerCase()] || undefined;
}
