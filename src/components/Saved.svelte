<script lang="ts">
  import { bookmarks, recents } from '../lib/store.svelte';
  import EntryList from './EntryList.svelte';
</script>

<div class="page narrow">
  <h1>Saved</h1>
  <EntryList entries={bookmarks.list} empty="Nothing saved yet." />
  <h2 class="sec">History</h2>
  <EntryList entries={recents.list} empty="No history yet." />
</div>
