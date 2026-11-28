await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password.value
});
