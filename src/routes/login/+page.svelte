<script lang="ts">
	import { enhance } from '$app/forms';

	let { form, data } = $props();
</script>

<form method="POST" action="?/login" use:enhance>
	{#if form?.error}
		<p>{form.error}</p>
	{/if}
	<input name="username" type="text" placeholder="Username" required />
	<input name="password" type="password" placeholder="Password" required />
	<button type="submit">Login</button>
	<a href="/register">Register</a>
	<a href={data.oauth_url}>Login with Github</a>
</form>

<style>
	form {
		display: grid;
		place-items: center;
	}
</style>
