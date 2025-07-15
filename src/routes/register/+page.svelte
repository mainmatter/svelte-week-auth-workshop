<script lang="ts">
	import { enhance } from '$app/forms';
</script>

<form method="POST" action="?/register" use:enhance>
	<input name="username" type="text" placeholder="Username" required />
	<input name="password" type="password" placeholder="Password" required />
	<button type="submit">Register</button>
	<a href="/login">Login</a>
</form>

<style>
	form {
		display: grid;
		place-items: center;
	}
</style>
