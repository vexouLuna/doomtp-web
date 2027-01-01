import '@vex/ui/fonts.css'
import '@vex/ui/style.css'
import '@vex/platform-web/style.css'
import './styles.css'
import '@vex/ui/platform.css'

import { twitchUserLookup } from '@vex/platform-web/chat'
import { signInTarget } from '@vex/platform-web'
import { createPlatformUi } from '@vex/platform-web/vue'
import { VxBuild, syncDocumentTitle, useToast } from '@vex/ui'
import { createApp } from 'vue'
import { createRouter, createWebHistory, RouterLink } from 'vue-router'

import App from './App.vue'
import { isAdmin } from './lib/access'
import { account } from './lib/account'
import { hashPosition } from './lib/hash'
import { ensure, session, setExpiredHandler, twitchLoginUrl } from './lib/session'
import { storeUnsaved } from './lib/unsaved'

// The same URLs as the bot's own pages, so links already out there (chat's explain links included) keep working.
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/HomePage.vue'), meta: { title: 'Home' } },
    { path: '/docs/start', component: () => import('./pages/GetStartedPage.vue'), meta: { title: 'Get started' } },
    { path: '/docs/features', component: () => import('./pages/FeaturesPage.vue'), meta: { title: 'Features' } },
    { path: '/docs/commands', component: () => import('./pages/CommandsPage.vue'), meta: { title: 'Commands' } },
    { path: '/docs/language', component: () => import('./pages/LanguagePage.vue'), meta: { title: 'Language' } },
    { path: '/docs/api', component: () => import('./pages/ApiPage.vue'), meta: { title: 'API' } },
    { path: '/stats', component: () => import('./pages/StatsPage.vue'), meta: { title: 'Stats' } },
    { path: '/channels', component: () => import('./pages/ChannelsPage.vue'), meta: { title: 'Channels' } },
    { path: '/channels/:login', component: () => import('./pages/ChannelPage.vue'), props: true, meta: { title: 'Channel' } },
    // The OBS chat overlay: a bare page for a browser source, linked from vexoul.net/obs_sources.
    { path: '/overlay/:login', component: () => import('./pages/OverlayPage.vue'), props: true, meta: { title: 'Chat overlay' } },
    { path: '/explain/:token', component: () => import('./pages/ExplainPage.vue'), props: true, meta: { title: 'Explain report' } },
    // Manage. Every page needs a session (see src/lib/session.ts); what each shows depends on its rank.
    { path: '/manage', component: () => import('./pages/manage/OverviewPage.vue'), meta: { title: 'Manage' } },
    { path: '/manage/me', component: () => import('./pages/manage/MePage.vue'), meta: { title: 'Me · Manage' } },
    { path: '/manage/channels/:login', component: () => import('./pages/manage/ChannelPage.vue'), props: true, meta: { title: 'Channel · Manage' } },
    { path: '/manage/explain', component: () => import('./pages/manage/ExplainPage.vue'), meta: { title: 'Explain · Manage' } },
    { path: '/manage/jobs', component: () => import('./pages/manage/JobsPage.vue'), meta: { title: 'Jobs · Manage' } },
    { path: '/manage/jobs/:id(\\d+)', component: () => import('./pages/manage/JobPage.vue'), props: true, meta: { title: 'Job · Manage' } },
    { path: '/manage/audit', component: () => import('./pages/manage/AuditPage.vue'), meta: { title: 'Audit · Manage' } },
    { path: '/manage/bot', component: () => import('./pages/manage/BotPage.vue'), meta: { title: 'Bot · Manage' } },
    // The sign-in page: the bot's Twitch sign-in lands here with ?error=, and the admin password lives here.
    { path: '/admin/login', component: () => import('./pages/admin/AdminLoginPage.vue'), meta: { public: true, title: 'Sign in' } },
    // The old admin area, for links and bookmarks already out there.
    { path: '/admin/:rest(.*)*', redirect: (to) => ({ path: `/manage${to.path.slice('/admin'.length)}`, query: to.query, hash: to.hash }) },
    { path: '/:pathMatch(.*)*', component: () => import('./pages/NotFoundPage.vue'), meta: { title: 'Not found' } },
  ],
  scrollBehavior: (to, from, saved) => {
    if (saved) return saved
    // Anchors (#grammar, #variables): a page that renders after its data loads is scrolled once the anchor appears (lib/hash.ts).
    if (to.hash) return hashPosition(to.hash)
    return to.path !== from.path ? { top: 0 } : undefined
  },
})

syncDocumentTitle(router, 'doomtp-bot')

// A session that ends mid-use sends the visitor to the sign-in page, which says why and brings them back.
setExpiredHandler(() => {
  storeUnsaved()
  const here = router.currentRoute.value
  if (here.path.startsWith('/manage')) router.push({ path: '/admin/login', query: { next: here.fullPath } })
})

// Manage pages need a session. Signed out, the visitor goes through the bot's Twitch sign-in (which, with the vexoul.net
// account as its provider, is the account sign-in) and comes back to the page; without it, to the password page.
router.beforeEach(async (to) => {
  if (!to.path.startsWith('/manage')) return true
  await ensure()
  const target = signInTarget(session, to.fullPath, twitchLoginUrl)
  if (!target) return true
  if ('href' in target) {
    window.location.assign(target.href)
    return false
  }
  return { path: '/admin/login', query: { next: target.next } }
})

createApp(App)
  .use(router)
  .use(VxBuild, { commit: __COMMIT__ })
  .use(account)
  // The shared jobs and audit components: where a job lives (its page is for admins), and toasts.
  .use(
    createPlatformUi({
      link: RouterLink,
      jobHref: (id) => (isAdmin() ? `/manage/jobs/${id}` : null),
      subjectHref: (s) => {
        const job = /^job:(\d+)$/.exec(s)
        return job && isAdmin() ? `/manage/jobs/${job[1]}` : null
      },
      notify: (msg, kind) => useToast().show(msg, { kind, duration: kind === 'error' ? 5000 : 3000 }),
      appName: 'bot',
      // Chat user cards: the bot looks the chatter up on Twitch (same origin, ADR-0035).
      userLookup: twitchUserLookup('/api/v2/twitch/users'),
    }),
  )
  .mount('#app')
