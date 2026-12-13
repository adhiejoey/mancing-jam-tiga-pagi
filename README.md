# mancing-jam-tiga-pagi

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/adhiejoey/mancing-jam-tiga-pagi/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/adhiejoey/mancing-jam-tiga-pagi/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Mancing Jam Tiga Pagi** — Pak Rudi, a Jakarta motorcycle-taxi (ojol) driver, has had no order since 01:40. So from 03:00 until the dawn fish market opens, he fishes off the Muara Angke dock, motorbike parked behind him, phone dark on the crate.

- **Cast** by holding click/SPACE to charge power, release to throw. Farther casts reach deeper water.
- **Read the bobber**: small fish nibble first; strike (click/SPACE) only when it truly sinks.
- **Reel against a living tension needle**: hold to crank, ease off when the fish runs, or the line snaps in the red.
- **12 real Jakarta species** (belanak, lele dumbo, bandeng, baronang, kakap putih, kerapu macan… and one golden legend that only bites on a bright moon and a high tide), each weighed, priced in rupiah at dawn-market rates, and written into the catch notebook.
- **Tonight's real moon phase and a semidiurnal tide model** drive the bite rate; the sky thins from 03:00 night to 06:00 dawn.
- **Three spots** (concrete dock, river mouth, under the fishing boats), **four baits** and **three rods** from Bu Lastri's 24-hour stall, a Rp 150.000 nightly target for the motorbike installment and rice — and at 06:00 sharp, the phone finally buzzes: *ORDER MASUK*.

All art is drawn with canvas paths and all sound is synthesized WebAudio (waves, crickets, a distant boat horn). No network, no build step, no libraries.

## Run it

```sh
# play: serve game/ with any static server, or open game/index.html
python3 -m http.server --directory game 8080

# hand-in rehearsal (copies game/ + screenshots/ and writes dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: hold/release click or SPACE to cast and reel · L catch notebook · B bait stall · 1–4 bait · 5–7 rods · Q/W/E spots · S sell the cooler · M mute · R next night.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
