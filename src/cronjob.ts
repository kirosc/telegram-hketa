import { CronJob } from 'cron';
import { DateTime } from 'luxon';
import { getBusRoutes } from '@services/routes';
import env from '@root/constant';

const isProduction = env.ENV === 'production';

const every12Hours = '0 0 */12 * * *';

CronJob.from({
  cronTime: every12Hours,
  onTick: updateBusRoutes,
  start: isProduction,
  timeZone: 'Asia/Hong_Kong',
  runOnInit: isProduction,
});

async function updateBusRoutes() {
  console.info(
    `Start updating bus routes data at ${DateTime.now().toString()}`
  );

  try {
    await getBusRoutes();
  } catch (error) {
    console.error('Error on updating bus routes', error);
  }

  console.info(
    `Successfully updated bus routes data at ${DateTime.now().toString()}`
  );
}
