let patients = [];
let selected = null;

const statusOf = (p) =>
  p.open_alerts
    ? "Needs attention"
    : p.recorded_at
      ? "No open alerts"
      : "No readings";
const pillClass = {
  "Needs attention": "status-needs-attention",
  "No open alerts": "status-normal",
  "No readings": "status-no-readings",
};
const initials = (name) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

const button = (label, onClick, cls) => {
  const b = el("button", label, cls);
  b.type = "button";
  b.addEventListener("click", () => Promise.resolve(onClick()).catch(fail));
  return b;
};

// Built once per selected patient, so a refresh never wipes a half-written note.
const buildDetail = (patient) => {
  const panel = $("detailPanel");
  panel.innerHTML = `
    <div class="detail-top"><div class="avatar"></div><div><h2></h2><p></p></div></div>
    <div class="detail-section"><h3>Add a note</h3>
      <form class="auth-form note-form" id="noteForm">
        <select name="kind" aria-label="Note type">
          <option value="instruction">Instruction</option>
          <option value="prescription">Prescription</option>
          <option value="approval">Approval</option>
        </select>
        <textarea name="details" maxlength="1000" required aria-label="Note"></textarea>
        <button class="button button-primary button-full" type="submit">Save note</button>
      </form>
    </div>
    <div class="detail-section"><h3>Reading history</h3><div class="history-wrap" id="readings"></div></div>
    <div class="detail-section"><h3>Notes</h3><ul class="plain-list" id="notes"></ul></div>
    <div class="detail-section"><h3>Alert history</h3><ul class="plain-list" id="patientAlerts"></ul></div>`;
  panel.querySelector(".avatar").textContent = initials(patient.full_name);
  panel.querySelector("h2").textContent = patient.full_name;
  panel.querySelector("p").textContent = patient.patient_code;
  panel.dataset.id = patient.id;

  $("noteForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const submit = form.querySelector("button");
    submit.disabled = true;
    try {
      await api(
        `/api/doctor/patients/${patient.id}/notes`,
        "POST",
        Object.fromEntries(new FormData(form)),
      );
      form.reset();
      $("formMessage").textContent = "";
      await openPatient(patient.id);
    } catch (err) {
      fail(err);
    }
    submit.disabled = false;
  });
};

const openPatient = async (id) => {
  selected = id;
  renderPatients();
  const data = await api(`/api/doctor/patients/${id}`);
  if (selected !== id) return;
  if ($("detailPanel").dataset.id !== id) buildDetail(data.patient);
  showReadings($("readings"), data.readings);
  fill($("notes"), data.notes, noteItem, "No notes yet.");
  fill($("patientAlerts"), data.alerts, alertItem, "No alerts.");
};

const renderPatients = () => {
  const q = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;
  const shown = patients.filter(
    (p) =>
      `${p.full_name} ${p.patient_code}`.toLowerCase().includes(q) &&
      (status === "all" || statusOf(p) === status),
  );
  $("recordCount").textContent = plural(shown.length, "patient");
  const rows = shown.map((p) => {
    const item = button(
      "",
      () => openPatient(p.id),
      `record-item${p.id === selected ? " selected" : ""}`,
    );
    const meta = el("span", null, "record-meta");
    const latest = p.recorded_at
      ? `${p.temperature} °C · ${p.heart_rate} bpm · ${p.kick_count} kicks · ${when(p.recorded_at)}`
      : "No readings";
    meta.append(
      el("strong", `${p.full_name} (${p.patient_code})`),
      el("small", latest),
    );
    item.append(
      el("span", initials(p.full_name), "avatar"),
      meta,
      el("span", statusOf(p), `status-pill ${pillClass[statusOf(p)]}`),
    );
    return item;
  });
  $("recordList").replaceChildren(
    ...(rows.length ? rows : [el("p", "No patients found.", "no-results")]),
  );
};

const renderAlerts = (alerts) => {
  const open = alerts.filter((a) => !a.is_resolved);
  const rows = open.map((a) => {
    const item = el("div", null, "alert-item");
    const copy = el("div", null, "alert-copy");
    copy.append(
      el("strong", `${a.full_name} (${a.patient_code})`),
      el("p", a.message),
      el("small", when(a.created_at)),
    );
    item.append(
      el("span", "!", "alert-marker"),
      copy,
      button(
        "Mark reviewed",
        async () => {
          await api(`/api/doctor/alerts/${a.id}/resolve`, "PATCH");
          await load();
        },
        "resolve-button",
      ),
    );
    return item;
  });
  $("alertList").replaceChildren(
    ...(rows.length ? rows : [el("p", "No active alerts.", "muted-message")]),
  );
};

const load = async () => {
  const [list, alerts] = await Promise.all([
    api("/api/doctor/patients"),
    api("/api/doctor/alerts"),
  ]);
  patients = list.patients;
  $("who").textContent = `Dr. ${list.doctor}`;
  const openCount = patients.reduce((sum, p) => sum + p.open_alerts, 0);
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  $("totalCount").textContent = patients.length;
  $("readingCount").textContent = patients.filter(
    (p) => new Date(p.recorded_at || 0) > dayAgo,
  ).length;
  $("attentionCount").textContent = openCount;
  $("emptyCount").textContent = patients.filter((p) => !p.recorded_at).length;
  $("alertCount").textContent = plural(openCount, "alert");
  renderPatients();
  renderAlerts(alerts);
  if (selected) await openPatient(selected);
};

$("searchInput").addEventListener("input", renderPatients);
$("statusFilter").addEventListener("change", renderPatients);

load().catch(fail);
setInterval(() => load().catch(console.error), 30000);
