import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import { AddressInfo } from 'net';
import * as Sentry from '@sentry/node';
import express, { json } from 'express';
import { Telegraf } from 'telegraf';
import { BotContext } from '@root/app';
import { createWebhook, sentryOptions } from '@services/telegram';

const TOKEN = '123:test-token_1';
const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));

describe('test sentryOptions', () => {
  test('Hides the bot token everywhere in a report', async () => {
    const reports: string[] = [];
    Sentry.init({
      ...sentryOptions,
      dsn: 'https://key@example.com/1',
      transport: (options) =>
        Sentry.createTransport(options, async ({ body }) => {
          reports.push(body.toString());
          return { statusCode: 200 };
        }),
    });

    const url = `https://api.telegram.org/bot${TOKEN}/sendMessage`;
    Sentry.addBreadcrumb({ category: 'http', data: { url } });
    Sentry.captureException(new Error(`Invalid response from ${url}: cut off`));
    await Sentry.close();

    // With a release set, as on CI, Sentry also sends a session record
    const sent = reports.join('\n');
    expect(sent).not.toContain(TOKEN);
    expect(sent.match(/\/bot\[hidden\]\/sendMessage/g)).toHaveLength(2);
  });
});

describe('test can createWebhook', () => {
  const handler = vi.fn();

  async function post(secret?: string) {
    const bot = new Telegraf<BotContext>(TOKEN);
    bot.botInfo = { id: 1, is_bot: true, first_name: 'bot' } as any;
    bot.use(handler);

    const app = express().use(json()).use(createWebhook(bot, TOKEN));
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}/message`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(secret && { 'x-telegram-bot-api-secret-token': secret }),
      },
      body: JSON.stringify({ update_id: 1, message: { text: 'hi' } }),
    });
    server.close();

    return res.status;
  }

  test('Accepts the secret that set:webhook registers', async () => {
    // Runs the real script with `echo` in place of curl
    const command = scripts['set:webhook'].replace(/^curl/, 'echo');
    const output = execFileSync('sh', ['-c', command], {
      env: { ...process.env, TOKEN, URL: 'example.com' },
      encoding: 'utf8',
    });
    const [, secret] = output.match(/secret_token=(\S+)/)!;

    expect(await post(secret)).toBe(200);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  test('Rejects a missing or wrong secret', async () => {
    expect(await post()).toBe(404);
    expect(await post('wrong')).toBe(404);
    expect(handler).not.toHaveBeenCalled();
  });
});
