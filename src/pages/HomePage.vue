<script setup lang="ts">
import { VxButton, VxCallout, VxChip, VxSkeleton } from '@vex/ui'
import { computed } from 'vue'
import { usePoll } from '@vex/ui/utils'
import ChatLine from '@/components/ChatLine.vue'
import Cmd from '@/components/Cmd.vue'
import DtpShell from '@/components/DtpShell.vue'
import StatsPanel from '@/components/StatsPanel.vue'
import { api } from '@/lib/api'
import { CONNECT_FULL_URL, CONNECT_URL } from '@/lib/session'
import { MOD_TITLE, TIERS, defaultSign, loadSite, site } from '@/lib/site'

const sign = computed(defaultSign)
const tries = computed(() => [`${sign.value}ping`, `${sign.value}random 1-100 | echo you rolled {_1}!`, `${sign.value}help`])

// The bot's own counts, kept fresh while the page is open; the bot recounts every 30 seconds. A bot before
// doomtp-bot #176 has none, and the section stays hidden.
const { data: stats } = usePoll(() => api.stats(), 30_000)

const START = [
  { to: '/docs/features', title: 'Features', text: 'Every part of the bot: permissions, cooldowns, custom commands, packs, variables, triggers, timers, the word filter, logging and the API.' },
  { to: '/docs/commands', title: 'Command reference', text: 'Every built-in command with its arguments, examples, required role and cooldowns.' },
  { to: '/docs/language', title: 'Language reference', text: 'Operators, placeholders, types and the grammar, with the limits that apply, and an editor to try a line in.' },
  { to: '/docs/api', title: 'API', text: 'Every endpoint of /api/v1: parse, explain, language, commands and the rest.' },
]
</script>

<template>
  <DtpShell>
    <div class="hero">
      <div>
        <div class="vx-eyebrow">doomtp-bot<template v-if="site.info"> · v{{ site.info.version }}</template></div>
        <h1 class="vx-display">A Twitch chat bot with a composable command language.</h1>
        <p class="vx-muted lead">
          Shoutouts, quotes, death counters, timers and channel-point rewards in your chat, plus commands your mods can
          build themselves. Every message is logged and searchable.
        </p>
        <div class="join">
          <VxButton :href="CONNECT_URL" variant="primary">Add it to your channel</VxButton>
          <VxButton :href="CONNECT_FULL_URL" title="Also lets the bot change the stream title and category, place markers and start raids">Add with full access</VxButton>
          <VxButton to="/docs/start" variant="ghost">How it works</VxButton>
        </div>
      </div>
      <div class="try vx-panel">
        <div class="vx-eyebrow">Try it in chat</div>
        <ChatLine :lines="tries" :sign="sign" block />
        <p class="vx-muted small">
          The command sign is <code>{{ sign }}</code> by default, and a space after it is fine:
          <Cmd t=" ping" :sign="sign" /> works too. Each channel can pick its own with
          <Cmd t="prefix" :sign="sign" />.
        </p>
      </div>
    </div>

    <h2 class="vx-display sec">Where to start</h2>
    <div class="cards">
      <RouterLink v-for="c in START" :key="c.title" :to="c.to" class="card vx-panel">
        <b>{{ c.title }}</b>
        <span class="vx-muted small">{{ c.text }}</span>
      </RouterLink>
    </div>

    <template v-if="stats">
      <div class="sec-head"><h2 class="vx-display sec">Right now</h2><RouterLink to="/stats" class="small">By channel →</RouterLink></div>
      <StatsPanel :counts="stats" :build="stats" />
    </template>

    <div class="sec-head"><h2 class="vx-display sec">Channels</h2><RouterLink to="/channels" class="small">All details →</RouterLink></div>
    <VxCallout v-if="site.error" tone="error" title="Couldn't load the channels">
      {{ site.error }}
      <template #actions><VxButton size="sm" @click="loadSite">Try again</VxButton></template>
    </VxCallout>
    <div v-else-if="!site.info" class="cards" aria-busy="true">
      <VxSkeleton v-for="i in 3" :key="i" h="64px" />
    </div>
    <p v-else-if="!site.info.channels.length" class="vx-muted">
      The bot hasn't joined any channels yet. A broadcaster can <a :href="CONNECT_URL">connect their channel</a>.
    </p>
    <div v-else class="cards">
      <RouterLink v-for="ch in site.info.channels" :key="ch.login" :to="`/channels/${ch.login}`" class="card chan vx-panel">
        <div class="chan-top">
          <b class="chan-name" :title="`#${ch.login}`">#{{ ch.login }}</b>
          <VxChip :tone="ch.tier === 'full' ? 'ok' : 'default'" :title="TIERS[ch.tier]">{{ ch.tier }}</VxChip>
          <VxChip v-if="ch.can_moderate" :title="MOD_TITLE">mod</VxChip>
          <VxChip v-if="ch.read_only" tone="warn" title="Bot speaks: off. It keeps logging but never sends a message here" class="ro"><span class="ell">Bot speaks: off</span></VxChip>
        </div>
        <div class="vx-muted small vx-mono">sign <code>{{ ch.prefix }}</code></div>
      </RouterLink>
    </div>
  </DtpShell>
</template>

<style scoped>
.hero { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 28px; align-items: center; }
.hero h1 { font-size: 30px; margin: 8px 0 12px; }
.lead { max-width: 34rem; margin: 0; }
.join { margin: 16px 0 0; display: flex; flex-wrap: wrap; gap: 10px; }
.try { padding: 14px; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.try p { margin: 0; }
.sec { font-size: 22px; margin: 36px 0 14px; }
.sec-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 14px; }
.card { padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; color: inherit; min-width: 0; }
.card:hover { border-color: var(--vx-accent); color: inherit; }
.card b { color: var(--vx-ink); }
/* The top line never wraps: the name ellipsizes to make room for the chips, so no width, name or font scale changes
   a card's height. With two chips on a narrow card the name keeps a few letters and the read-only chip's label
   ellipsizes instead (its title has it in full); past that, the line clips rather than spill out of the card. */
.chan-top { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; }
.chan-name { flex: 1 1 0; min-width: 5ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chan-top .vx-chip { flex: none; }
.chan-top .vx-chip.ro { flex: 0 1 auto; min-width: 0; }
.ell { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.small { font-size: 12px; }
code { font-family: var(--vx-font-mono); }
@container vx-site (max-width: 700px) {
  .hero { grid-template-columns: 1fr; }
}
</style>
