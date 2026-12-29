const load = async () => {
  const data = await api("/api/patient/me");
  $("who").textContent = data.account.full_name;
  $("account").textContent =
    `${data.account.full_name}. Patient ID: ${data.account.code}`;
  fill($("notes"), data.notes, noteItem, "Nothing from your doctor yet.");
  fill($("alerts"), data.alerts, alertItem, "No alerts.");
  showReadings($("readings"), data.readings);
};

$("readingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  try {
    const { alerts } = await api(
      "/api/patient/readings",
      "POST",
      Object.fromEntries(new FormData(form)),
    );
    form.reset();
    $("formMessage").className =
      `form-message ${alerts.length ? "is-error" : "is-success"}`;
    $("formMessage").textContent = alerts.length
      ? `Saved. ${alerts.join(" ")} Contact your health worker now.`
      : "Reading saved.";
    await load();
  } catch (err) {
    fail(err);
  }
});

load().catch(fail);
