import { compareOffers, type CompareInput } from '../../../worker/purchases/compare-offers';
self.onmessage = (event: MessageEvent<CompareInput>) => {
  try {
    self.postMessage({ result: compareOffers(event.data) });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Revisá los importes.' });
  }
};
