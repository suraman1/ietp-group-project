let patientSetup = false;
const form = byId("loginForm");
const message = byId("message");
const password = byId("password");
password.required = true;
const confirmPassword = byId("confirmPassword");
const confirmLabel = byId("confirmLabel");
const passwordLabel = byId("passwordLabel");
const submit = byId("loginSubmit");
const create = byId("create-account");
byId("loginId").addEventListener("input", () => {
  if (!patientSetup) {
    const isPatientId = byId("loginId")
      .value.trim()
      .toUpperCase()
      .startsWith("PT-");
    byId("passwordFields").hidden = isPatientId;
    create.remove();
    password.required = !isPatientId;
  }
});

const redirectForRole = (role) => {
  location.replace(
    role === "doctor"
      ? "dashboard.html"
      : role === "kiosk_staff"
        ? "kiosk.html"
        : "patient.html",
  );
};

fetch("/me")
  .then(async (response) => {
    if (response.ok) {
      const user = await response.json();
      redirectForRole(user.role);
    }
  })
  .catch(() => {});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const loginId = byId("loginId").value.trim().toUpperCase();
  const payload = { login_id: loginId };
  if (patientSetup || password.value) payload.password = password.value;
  if (patientSetup) payload.confirm_password = confirmPassword.value;
  try {
    const response = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (
        loginId.startsWith("PT-") &&
        !patientSetup &&
        !password.value &&
        data.error === "ID or password is incorrect."
      ) {
        passwordLabel.firstChild.textContent = "Password";
        byId("passwordFields").hidden = false;
        message.textContent =
          "This patient portal is already be activated. Enter password.";
        create.remove();
        password.focus();
        return;
      }
      throw new Error(data.error || "Login failed.");
    }
    if (data.setup_required) {
      patientSetup = true;
      byId("passwordFields").hidden = false;
      passwordLabel.firstChild.textContent = "Create password";
      password.autocomplete = "new-password";
      confirmLabel.hidden = false;
      message.textContent =
        "Welcome. Create and confirm your own password to activate your patient portal.";
      submit.textContent = "Activate account";
      password.focus();
      return;
    }
    redirectForRole(data.role);
  } catch (error) {
    message.textContent = error.message;
  }
});
