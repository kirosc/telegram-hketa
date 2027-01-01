import { createHash } from 'crypto';
import { BotContext } from '@root/app';
import { createBackMainMenuButtons } from 'telegraf-inline-menu/dist/source';
import env from '@root/constant';
import * as Sentry from '@sentry/node';
import { Telegraf } from 'telegraf';

export const sentryOptions: Sentry.NodeOptions = {
  dsn: `https://${env.SENTRY_TOKEN}@sentry.io/1873982`,
  // Sentry 11 sends request bodies by default, which hold users' messages
  dataCollection: { httpBodies: [], userInfo: false },
  // Telegram's URLs hold the bot token. They end up in breadcrumbs, and in the
  // error message when Telegram's answer is cut off.
  beforeSend({ sdkProcessingMetadata, ...event }) {
    const report = JSON.stringify(event);
    return JSON.parse(report.replace(/\/bot\d+:[\w-]+/g, '/bot[hidden]'));
  },
};

if (env.ENV === 'production') {
  Sentry.init(sentryOptions);
}

/**
 * Accept updates only from Telegram, which sends the secret set by
 * `pnpm set:webhook`. Both sides derive it from the bot token.
 */
export function createWebhook(bot: Telegraf<BotContext>, token: string) {
  const secretToken = createHash('sha256').update(token).digest('hex');

  return bot.webhookCallback('/message', { secretToken });
}

export async function errorHandler(error: unknown, ctx: BotContext) {
  console.error(error);
  ctx.reply('未知錯誤發生，請稍後再試');
  Sentry.captureException(error);
}

export function createNavButtons(
  backButtonText: string = '🔙 返回',
  mainMenuButtonText: string = '🔝 主目錄'
) {
  return createBackMainMenuButtons(backButtonText, mainMenuButtonText);
}

export async function sendMessageToUsers(
  bot: Telegraf<BotContext>,
  users: number[],
  msg: string
) {
  let successfulCount = 0,
    failedCount = 0;
  for (const user of users) {
    try {
      await bot.telegram.sendMessage(user, msg);
      successfulCount++;
      console.log(`Success: ${user}`);
    } catch (error) {
      failedCount++;
      console.log(`Failed: ${user}`);
    }
  }

  console.log(
    `Sent messages to users.\nSuccess: ${successfulCount} Failed: ${failedCount}`
  );
}
