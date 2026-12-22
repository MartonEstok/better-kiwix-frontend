<script lang="ts">
  import type { Part } from '../lib/api';
  let { parts }: { parts: Part[] } = $props();
</script>

{#each parts as p}{#if p.match}<mark>{p.text}</mark>{:else}{p.text}{/if}{/each}
