import {escape as e} from '../utils/format.js';
import {icon} from './icons.js';
const networks={Bluesky:'bluesky',Facebook:'facebook',Instagram:'instagram',Threads:'threads',X:'x',YouTube:'youtube'};
export function socialLogo(name) {
  const slug=networks[name];
  return slug ? `<span class="social-logo social-${slug}" aria-hidden="true"><img src="./assets/social/${slug}.svg" alt="" width="20" height="20"></span>` : `<span class="social-logo social-all" aria-hidden="true">${icon('globe')}</span>`;
}
export const networkLabel=name=>`${socialLogo(name)}<span>${e(name||'Todas as redes')}</span>`;
