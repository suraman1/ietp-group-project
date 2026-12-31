let setupMode = false;
const form = byId("patientLoginForm");
const message = byId("patientLoginMessage");
const passwordFields = byId("passwordFields");
const passwordInput = byId("patientPassword");
const confirmInput = byId("confirmPassword");
const confirmLabel = byId("confirmLabel");
const submit = byId("loginSubmit");

if (!new URLSearchParams(location.search).has("fresh")) {
  fetch("/patient/me").then((r) => {
    if (r.ok) location.replace("patient.html");
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const payload = { patient_code: byId("patientCode").value.trim() };
  if (passwordFields.hidden) {
    try {
      const response = await fetch("/patient/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.error || "Could not find this patient account.");
      if (data.setup_required) {
        setupMode = true;
        passwordFields.hidden = false;
        confirmLabel.hidden = false;
        byId("passwordLabel").firstChild.textContent = "Create password";
        passwordInput.autocomplete = "new-password";
        byId("loginIntro").textContent =
          "Create a password and confirm it. You will use your Patient ID and this password next time.";
        submit.textContent = "Create password and open account";
        passwordInput.focus();
      } else {
        location.href = "patient.html";
      }
    } catch (error) {
      message.textContent = error.message;
    }
    return;
  }
  payload.password = passwordInput.value;
  if (setupMode) payload.confirm_password = confirmInput.value;
  try {
    const response = await fetch("/patient/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Sign in failed.");
    location.href = "patient.html";
  } catch (error) {
    message.textContent = error.message;
  }
});
