<script lang="ts">
	import '@picocss/pico/css/pico.min.css';
	let { children } = $props();
</script>

<header>
	<nav class="container">
		<ul>
			<li><strong><a href="/">Beutiful app</a></strong></li>
		</ul>
		<ul>
			<li><a href="/login">Login</a></li>
			<li><a href="/register">Register</a></li>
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
