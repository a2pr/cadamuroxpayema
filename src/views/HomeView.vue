<template>
  <main class="home-page d-flex align-items-center">
    <div class="home-container container text-center py-5">
      <h1 class="home-title mb-3">Cadamuro &amp; Payema</h1>
      <p class="home-message mb-4">Site em construção. Volte em breve!</p>
      <RouterLink to="/wedding-dinner" class="btn btn-outline-gold">Ver convite do jantar</RouterLink>
    </div>
  </main>
</template>

<style scoped>
.home-page {
  min-height: 100vh;
  background-color: var(--color-c-bg);
}

.home-container {
  max-width: 480px;
}

.home-title {
  font-family: var(--font-script-c);
  font-size: 3rem;
  color: var(--color-c-text);
}

.home-message {
  font-family: var(--font-detail-c);
  font-size: 1.25rem;
  color: var(--color-c-text);
}
</style>
