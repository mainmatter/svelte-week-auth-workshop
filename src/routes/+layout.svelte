<script lang="ts">
	import { enhance } from '$app/forms';
	import '@picocss/pico/css/pico.min.css';
	let { children, data } = $props();
</script>

<header>
	<nav class="container">
		<ul>
			<li><strong><a href="/">Beutiful app</a></strong></li>
		</ul>
		<ul>
			{#if data.user}
				<li>{data.user.username}</li>
				<li><form method="post" use:enhance action="/logout"><button>Logout</button></form></li>
			{:else}
				<li><a href="/login">Login</a></li>
				<li><a href="/register">Register</a></li>
			{/if}
		</ul>
	</nav>
</header>
<div class="container">
	{@render children?.()}
</div>

<style>
	div {
		padding: 1rem;
		padding-top: 3rem;
	}
</style>
