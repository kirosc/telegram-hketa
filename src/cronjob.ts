import { CronJob } from 'cron';
import { DateTime } from 'luxon';
import { getRoutes as getMTRBusRoutes } from '@services/bus/mtr';
import { getBusRoutes } from '@services/routes';
import env from '@root/constant';

const isProduction = env.ENV === 'production';

const every12Hours = '0 0 */12 * * *';

CronJob.from({
  cronTime: every12Hours,
  onTick: updateRoutes,
  start: isProduction,
  timeZone: 'Asia/Hong_Kong',
  runOnInit: isProduction,
});

export async function updateRoutes() {
  console.info(`Start updating routes data at ${DateTime.now().toString()}`);

  // In this order, because getBusRoutes reads the MTR bus file
  for (const update of [getMTRBusRoutes, getBusRoutes]) {
    try {
      await update();
    } catch (error) {
      console.error('Error on updating routes', error);
    }
  }

  console.info(`Finished updating routes data at ${DateTime.now().toString()}`);
}
