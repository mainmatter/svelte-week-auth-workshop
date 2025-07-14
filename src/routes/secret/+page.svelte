<script lang="ts">
	let { data } = $props();
</script>

{#if data.authenticated}
	Nobody should see this unless they are logged in.
{/if}
