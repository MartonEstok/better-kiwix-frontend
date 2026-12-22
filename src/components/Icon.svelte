<script lang="ts">
  let { name }: { name: 'search' | 'dice' | 'mark' | 'back' | 'ext' | 'list' | 'type' | 'x' | 'book' } = $props();
  const d: Record<string, string> = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".9" fill="currentColor"/><circle cx="15" cy="9" r=".9" fill="currentColor"/><circle cx="12" cy="12" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/><circle cx="15" cy="15" r=".9" fill="currentColor"/>',
    mark: '<path d="M6.5 4h11v16.5L12 16.5l-5.5 4z"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    type: '<path d="M3 19L8.5 5 14 19M5 14.5h7M15 19l3-8 3 8M16.2 16.5h3.6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    book: '<path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"/>',
  };
</script>

<svg class="i" viewBox="0 0 24 24" aria-hidden="true">{@html d[name]}</svg>
