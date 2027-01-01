import { updateRoutes } from '@root/cronjob';
import { getRoutes as getMTRBusRoutes } from '@services/bus/mtr';
import { getBusRoutes } from '@services/routes';

vi.mock('@services/bus/mtr', () => ({ getRoutes: vi.fn() }));
vi.mock('@services/routes', () => ({ getBusRoutes: vi.fn() }));

describe('test can updateRoutes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  test('Updates MTR bus first, because the route index reads its file', async () => {
    const order: string[] = [];
    vi.mocked(getMTRBusRoutes).mockImplementation(async () => {
      await Promise.resolve();
      order.push('mtr');
    });
    vi.mocked(getBusRoutes).mockImplementation(async () => {
      order.push('others');
    });

    await updateRoutes();
    expect(order).toEqual(['mtr', 'others']);
  });

  test('Updates the others when MTR bus fails', async () => {
    vi.mocked(getMTRBusRoutes).mockRejectedValue(new Error('down'));

    await updateRoutes();
    expect(getBusRoutes).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledTimes(1);
  });
});
