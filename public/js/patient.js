const fmt = (v) => (v ? new Date(v).toLocaleString() : "—");
const safe = (tag, cls, txt) => el(tag, cls, txt == null ? "—" : String(txt));
async function loadPatient() {
  const data = await api("/patient/me"),
    p = data.patient;
  byId("welcome").textContent = "Hello, " + p.first_name;
  byId("patientCodeLabel").textContent = p.patient_code;
  byId("doctorName").textContent = p.doctor_name || "Clinic team";
  byId("pregnancyWeek").textContent =
    p.pregnancy_week == null ? "—" : p.pregnancy_week + " weeks";
  byId("nextVisit").textContent = p.next_clinic_visit
    ? new Date(p.next_clinic_visit).toLocaleDateString()
    : "Confirm with clinic";
  const notes = data.notes.map((n) =>
    el(
      "article",
      "note-item",
      el(
        "strong",
        "",
        n.note_type.replaceAll("_", " ") + " · " + n.doctor_name,
      ),
      el("p", "", n.note),
      el("small", "", fmt(n.created_at)),
    ),
  );
  byId("patientNotes").replaceChildren(
    ...(notes.length
      ? notes
      : [
          safe(
            "p",
            "muted-message",
            "Your doctor has not shared any recommendations yet.",
          ),
        ]),
  );
  const rows = data.readings.map((r) =>
    el(
      "tr",
      "",
      safe("td", "", fmt(r.recorded_at)),
      safe("td", "", r.heart_rate + " bpm"),
      safe("td", "", r.spo2 + "%"),
      safe("td", "", r.temperature == null ? "—" : r.temperature + " °C"),
      safe("td", "", r.kick_count == null ? "—" : r.kick_count),
      safe("td", "", r.feelings || "—"),
    ),
  );
  const table = el(
    "table",
    "history-table",
    el(
      "thead",
      "",
      el(
        "tr",
        "",
        ...[
          "Recorded",
          "Heart rate",
          "SpO₂",
          "Temperature",
          "Baby kicks",
          "How you felt",
        ].map((x) => el("th", "", x)),
      ),
    ),
    el("tbody", "", ...rows),
  );
  byId("patientReadings").replaceChildren(
    ...(rows.length
      ? [table]
      : [
          safe(
            "p",
            "muted-message",
            "No kiosk readings have been recorded yet.",
          ),
        ]),
  );
}
byId("patientLogout").addEventListener("click", async () => {
  await api("/logout", "POST");
  location.href = "index.html";
});
byId("closeAccount").addEventListener("click", async () => {
  if (
    !confirm(
      "Close your patient portal access? You will no longer be able to sign in. Your clinical records will remain with your care team.",
    )
  )
    return;
  try {
    const result = await api("/patient/account", "DELETE");
    alert(result.message);
    location.href = "login.html";
  } catch (err) {
    byId("accountMessage").textContent = err.message;
  }
});
loadPatient().catch((err) => {
  byId("accountMessage").textContent = err.message;
});
