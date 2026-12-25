<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

async function logout() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="masthead">
    <div class="masthead-inner">
      <RouterLink to="/" class="brand">Nest<em>egg</em></RouterLink>
      <nav>
        <template v-if="auth.user">
          <RouterLink to="/portfolios">Portfolios</RouterLink>
          <span class="muted small">{{ auth.user.email }}</span>
          <button class="btn-link" @click="logout">Sign out</button>
        </template>
      </nav>
    </div>
  </header>
  <main class="page">
    <RouterView />
  </main>
  <footer class="colophon">
    <p>Nestegg is a planning tool, not financial advice. Projections are estimates built from the assumptions you enter — they are not predictions or guarantees.</p>
  </footer>
</template>

<style scoped>
.colophon {
  max-width: 1060px;
  margin: 0 auto;
  padding: 0 1.5rem 1.5rem;
  color: var(--ink-soft);
  font-size: 0.78rem;
}

.colophon p {
  margin: 0 0 1em;
  padding-top: 1em;
  border-top: 1px solid var(--line);
}
</style>
