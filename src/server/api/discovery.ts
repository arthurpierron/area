import type { Deps } from '../core/deps.js';
import { buildAbout } from '../engine/about.js';

export function createDiscoveryHandlers(deps: Deps) {
  return {
    async getAbout() {
      return buildAbout(deps.nodes, new Date());
    },
  };
}
