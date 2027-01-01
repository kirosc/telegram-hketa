import { AxiosError } from 'axios';
import cAxios from '@services/axios';
import {
  getBravoBusETA,
  getBravoBusRouteStop,
  getBravoBusRouteStopDetail,
} from '@services/bus/bravo';
import { listGMBRouteStops, retrieveGMBRouteStopETAs } from '@services/bus/gmb';
import {
  getKMBETA,
  getKMBRouteStop,
  getKMBRouteStopDetail,
} from '@services/bus/kmb';

describe('test caching of transport API calls', () => {
  let calls: string[];
  let headers: Record<string, string>;
  let isDown: boolean;

  beforeEach(() => {
    calls = [];
    headers = {};
    isDown = false;
    cAxios.defaults.adapter = async (config) => {
      if (isDown) {
        throw new AxiosError('upstream is down', 'ECONNREFUSED', config);
      }

      calls.push(config.url!);
      const stop = { route: '1', stop: 'A', name_tc: `#${calls.length}` };
      const list = [stop];
      // Citybus sends one stop, KMB a list, and GMB a list in route_stops
      const data = config.url!.includes('/citybus-nwfb/stop/')
        ? stop
        : Object.assign(list, { route_stops: list });
      return {
        data: { data },
        status: 200,
        statusText: 'OK',
        headers,
        config,
      };
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('KMB ETAs are always fetched, even with a cache header', async () => {
    headers = { 'cache-control': 'max-age=300' };
    await getKMBETA('1', '1', 'eta-stop');
    await getKMBETA('1', '1', 'eta-stop');
    expect(calls).toHaveLength(2);
  });

  test('ETAs without a cache header are always fetched', async () => {
    await retrieveGMBRouteStopETAs(1, 1, 1);
    await retrieveGMBRouteStopETAs(1, 1, 1);
    await getBravoBusETA('CTB', 'no-header', '1');
    await getBravoBusETA('CTB', 'no-header', '1');
    expect(calls).toHaveLength(4);
  });

  test('CTB ETAs are cached for as long as the header allows', async () => {
    headers = { 'cache-control': 'max-age=45' };
    await getBravoBusETA('CTB', 'with-header', '1');
    await getBravoBusETA('CTB', 'with-header', '1');
    expect(calls).toHaveLength(1);
  });

  test('A failed request is not answered with an old ETA', async () => {
    // The library keeps expired entries only when the response has an ETag
    headers = { 'cache-control': 'max-age=45', etag: '"1"' };
    await getBravoBusETA('CTB', 'goes-down', '1');
    vi.setSystemTime(Date.now() + 46000);
    isDown = true;
    await expect(getBravoBusETA('CTB', 'goes-down', '1')).rejects.toThrow(
      'upstream is down'
    );
  });

  test('Route and stop lists are cached', async () => {
    headers = { 'cache-control': 'max-age=300;' }; // as sent by KMB
    await getKMBRouteStop('1', 'O', 'cached');
    await getKMBRouteStop('1', 'O', 'cached');
    headers = { 'cache-control': 'no-cache' };
    await listGMBRouteStops(1, 1);
    await listGMBRouteStops(1, 1);
    expect(calls).toHaveLength(2);
  });

  test('Adding stop names does not change the cached list', async () => {
    await getKMBRouteStopDetail('1', 'O', 'merged');
    const [stop] = await getKMBRouteStop('1', 'O', 'merged');
    expect(stop).toHaveProperty('name_tc', '#1');

    calls = [];
    headers = { 'cache-control': 'max-age=300' };
    await getBravoBusRouteStopDetail('CTB', 'merged', 'O');
    const [ctbStop] = await getBravoBusRouteStop('CTB', 'merged', 'outbound');
    expect(ctbStop).toHaveProperty('name_tc', '#1');
  });
});
