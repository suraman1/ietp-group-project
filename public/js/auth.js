const form = document.querySelector(".auth-form");
const message = document.getElementById("formMessage");
const staff = document.getElementById("staffField");

const syncRole = () => {
  if (staff) staff.hidden = form.role.value !== "doctor";
};
if (new URLSearchParams(location.search).get("role") === "doctor")
  form.role.value = "doctor";
form.addEventListener("change", syncRole);
syncRole();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  message.className = "form-message";
  message.textContent = "";
  const signup = form.id === "signupForm";
  if (signup && form.password.value !== form.confirm_password.value) {
    message.classList.add("is-error");
    message.textContent = "The passwords do not match.";
    return;
  }
  const submit = form.querySelector("button[type=submit]");
  submit.disabled = true;
  try {
    const res = await fetch(`/api/auth/${signup ? "register" : "login"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (!signup) return location.assign(data.redirect);
    document.getElementById("generatedId").textContent = data.code;
    document.getElementById("registrationSuccess").hidden = false;
    form.hidden = true;
  } catch (err) {
    message.classList.add("is-error");
    message.textContent = err.message;
    submit.disabled = false;
  }
});
