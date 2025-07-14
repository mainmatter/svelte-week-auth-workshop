<script lang="ts">
	let { data } = $props();
</script>

<pre>{JSON.stringify(data, null, '\t')}</pre>

<h1>Welcome to our wonderful app</h1>

<a href="/login">Login</a>, <a href="/register">Register</a> or access our
<a href="/secret">secret page</a>.
