byId("registerForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = byId("registerMessage");
  message.textContent = "Creating account…";
  try {
    const result = await api("/register", "POST", {
      role: byId("accountRole").value,
      full_name: byId("fullName").value.trim(),
      authorization_code: byId("authorizationCode").value.trim(),
      password: byId("password").value,
      confirm_password: byId("confirmPassword").value,
    });
    message.textContent = `Account created. Your ${result.role === "doctor" ? "Doctor" : "Staff"} ID is ${result.login_id}. Please save it. You must now log in using this ID and your password.`;
    event.target.reset();
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "button button-outline button-small";
    copy.textContent = "Copy ID";
    copy.addEventListener("click", () =>
      navigator.clipboard?.writeText(result.login_id),
    );
    message.append(" ", copy);
    const login = document.createElement("a");
    login.href = "login.html";
    login.textContent = "Go to login";
    message.append(" ", login);
  } catch (error) {
    message.textContent = error.message;
  }
});
