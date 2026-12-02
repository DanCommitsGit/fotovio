import type { FotovioApi } from '../shared/ipc-contract';

declare global {
  interface Window {
    fotovio: FotovioApi;
  }
}
