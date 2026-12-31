<script setup lang="ts">
// The user's own channel: add the bot to it, by connecting it or without (at once: signing in with Twitch proved it's
// theirs), or, once it's there on the basic tier, connect it; or why it can't, when the channel banned it. Shows
// nothing otherwise: elevated is a choice, not something to nag about.
import { VxButton, VxCallout, useToast } from '@vex/ui'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { mayAddOwn, mayConnect, ownBanned } from '@/lib/access'
import { errorText } from '@vex/platform-web'
import { CONNECT_FULL_URL, CONNECT_URL, joinOwnChannel, session } from '@/lib/session'

const toast = useToast()
const router = useRouter()
const busy = ref(false)
const error = ref<string | null>(null)

async function add() {
  const login = session.ownChannel?.login
  if (!login || busy.value) return
  busy.value = true
  error.value = null
  try {
    await joinOwnChannel()
    toast.show(`The bot joined #${login}`)
    router.push(`/manage/channels/${encodeURIComponent(login)}`)
  } catch (e) {
    error.value = errorText(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <VxCallout v-if="mayAddOwn()" tone="info" :title="`Add doomtp-bot to #${session.ownChannel!.login}`" class="own">
    Twitch asks you to let the bot read your channel points, subs and cheers, and then it joins. Full access also lets
    it change the stream's title and category, place markers and start raids. You can add it without connecting too,
    for commands and timers only.
    <p v-if="error" class="err">{{ error }}</p>
    <template #actions>
      <VxButton :href="CONNECT_URL" variant="primary" size="sm">Add the bot to my channel</VxButton>
      <VxButton :href="CONNECT_FULL_URL" size="sm">Add with full access</VxButton>
      <VxButton variant="ghost" size="sm" :loading="busy" @click="add">Add without connecting</VxButton>
    </template>
  </VxCallout>
  <VxCallout v-else-if="ownBanned()" tone="warn" :title="`#${session.ownChannel!.login} banned the bot`" class="own">
    The bot left your channel when it was banned there, and only a bot admin can bring it back. Unban it in your
    channel first, then ask for a rejoin.
  </VxCallout>
  <VxCallout
    v-else-if="mayConnect()"
    tone="info"
    :title="`#${session.ownChannel!.login} isn't connected`"
    class="own"
  >
    Connect your channel to let the bot read channel points, subs and cheers. Full access also lets it change the
    stream's title and category, place markers and start raids. Twitch asks you to confirm what it gets.
    <template #actions>
      <VxButton :href="CONNECT_URL" size="sm" variant="primary">Connect my channel</VxButton>
      <VxButton :href="CONNECT_FULL_URL" size="sm">Connect with full access</VxButton>
    </template>
  </VxCallout>
</template>

<style scoped>
.own { margin-bottom: 20px; }
.err { color: var(--vx-bad); margin: 8px 0 0; }
</style>
