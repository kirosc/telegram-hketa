import axios from 'axios';
import { setupCache } from 'axios-cache-interceptor';

// Users asking for the same URL share one request, so a hung one blocks them all
export const cAxios = setupCache(axios.create({ timeout: 30000 }), {
  ttl: 0, // Without cache headers, a response is not cached
  staleIfError: false, // Never answer a failed request with an expired ETA
  cacheTakeover: false, // Do not ask upstream servers to skip their own cache
});

// For route and stop lists. Cache headers are ignored because KMB sends a
// malformed one ("max-age=300;") and GMB sends none.
export const STATIC_CACHE = { ttl: 300000, interpretHeader: false }; // 5mins

export default cAxios;
