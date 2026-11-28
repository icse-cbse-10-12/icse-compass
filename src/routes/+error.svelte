<script lang="ts">
  import { page } from '$app/state';
  import { siteBase } from '#lib/site.ts';
</script>
<svelte:head>
  <title>{page.status === 404 ? 'Page not found | ICSE Compass' : 'Something went wrong | ICSE Compass'}</title>
  <meta name="description" content="Return to the ICSE Compass study library and continue exploring trusted learning resources." />
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>
<main class="page-content simple-page error-page">
  <p class="eyebrow">ICSE COMPASS / NAVIGATION</p>
  {#if page.status === 404}
    <h1>This page is off the map.</h1>
    <p>We couldn’t find the page you requested. The study library is still here — choose a route below.</p>
  {:else}
    <h1>We couldn’t open this page.</h1>
    <p>Something interrupted this request. Your locally saved syllabus progress is not affected. Please try again or return to the library.</p>
  {/if}
  <a class="home-enter-button" href={siteBase + '/'}>Return to ICSE Compass <span aria-hidden="true">→</span></a>
  <a class="text-link" href={siteBase + '/materials/'}>Browse the materials library</a>
</main>
