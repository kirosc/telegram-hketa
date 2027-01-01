<div align="center">
<h1>
Telegram Bot to Check Hong Kong Public Transport ETA<br>
<br>
<img src="https://raw.githubusercontent.com/kirosc/tg-hketa/master/images/icon_128.png" title="Telegram Bot to Check Hong Kong Public Transport ETA" alt="Icon">
<br>

![GitHub](https://img.shields.io/github/license/kirosc/tg-hketa)
![Build Status](https://github.com/kirosc/telegram-hketa/actions/workflows/test.yml/badge.svg?branch=master)
[![FOSSA Status](https://app.fossa.io/api/projects/git%2Bgithub.com%2Fkirosc%2Ftg-hketa.svg?type=shield)](https://app.fossa.io/projects/git%2Bgithub.com%2Fkirosc%2Ftg-hketa?ref=badge_shield)
![Monthly User](https://kd1rv712zf.execute-api.ap-east-1.amazonaws.com/monthly-user-count)
[![@HK_ETA_BOT](https://img.shields.io/badge/%F0%9F%92%AC%20Telegram-Bot-blue)](https://t.me/HK_ETA_BOT)

</h1>
</div>

## Introduction

A [**Telegram**](https://telegram.org) bot to check the Hong Kong public transport's estimated time of arrival. Currently support metro, light rail, tram, green minibus and all franchised buses, including

- MTR(港鐵)
- LRT(輕鐵)
- Tram(電車)
- Citybus(城巴)
- New World First Bus(新巴)
- The Kowloon Motor Bus(九巴)
- Long Win Bus(龍運巴士)
- New Lantao Bus(新大嶼山巴士)
- MTR Bus(港鐵巴士)
- Green Minibus(專線小巴)

Use this bot [@HK_ETA_BOT](https://t.me/HK_ETA_BOT)

## Planned features

- Error catching
- Testing

## Known bugs

- Please let me know

## Usage

Requires Node 26 and pnpm 11. Put the bot tokens in `.env`: `TG_DEV_KEY` for
development, `TG_KEY` for production.

```
pnpm install
pnpm update:route
```

`update:route` downloads the bus routes to `data/routes.json`. Without that file
the bot finds no bus routes.

Run locally

```
pnpm dev:app
```

Run production

```
pnpm build && pnpm start
```

Connect Telegram to the bot, again after every token change. The bot ignores
updates until this is done.

```
URL=<host> TOKEN=<bot token> pnpm set:webhook
```

### Deploy to Fly.io

`fly.toml` is sized for the [free plan](https://docs.fly.io/about/free-plan): one
256 MB machine in `iad`, the cheapest region. Add a card to the account. Without
one, Fly stops the machine after 5 minutes.

First time only:

```
fly auth login
fly apps create <name>
fly secrets set TG_KEY=<bot token> SENTRY_TOKEN=<Sentry key>
```

Put the name in `fly.toml`. Then deploy and connect Telegram:

```
pnpm deploy:fly
URL=<name>.fly.dev TOKEN=<bot token> pnpm set:webhook
```

To deploy from GitHub, save the output of `fly tokens create deploy` as the
repository secret `FLY_API_TOKEN`, and run the "Fly Deploy" workflow.

## License

[GPL-3.0 ©](./LICENSE)

## Acknowledgement

- [telegraf](https://github.com/telegraf/telegraf) - Modern Telegram Bot Framework for Node.js
- [telegraf-inline-menu](https://github.com/EdJoPaTo/telegraf-inline-menu) - Easily create an inline menu for Telegram bot
- [telegraf-stateless-question](https://github.com/EdJoPaTo/telegraf-stateless-question) - Create stateless questions to Telegram users working in privacy mode
- [axios](https://github.com/axios/axios) - Promise based HTTP client for the browser and node.js
- [express](https://github.com/expressjs/express) - Fast, unopinionated, minimalist web framework for node.
- [DATA.GOV.HK](https://data.gov.hk) - Public sector information.
- [Fly.io](https://fly.io) - Deploy App Servers close to Your Users
