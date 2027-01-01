let Writing;
let patients = [];
let alerts = [];
let selectedId = null;

let isWritingNote = false;
let refreshInProgress = false;
let refreshInterval = null;

const when = (value) =>
  value ? new Date(value).toLocaleString() : "No readings yet";

const pill = (status) =>
  el(
    "span",
    "status-pill status-" + status.toLowerCase().replaceAll(" ", "-"),
    status,
  );

const initials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function renderStats() {
  byId("totalCount").textContent = patients.length;

  byId("readingCount").textContent = patients.filter(
    (p) => p.last_reading_at,
  ).length;

  byId("attentionCount").textContent = alerts.length;

  byId("urgentCount").textContent = alerts.filter(
    (a) => a.severity === "URGENT",
  ).length;
}

function renderAlerts() {
  byId("alertCount").textContent =
    alerts.length + (alerts.length === 1 ? " alert" : " alerts");

  const items = alerts.map((alert) => {
    const button = el("button", "resolve-button", "Mark reviewed");

    button.addEventListener("click", async () => {
      if (
        !confirm(t("Mark this alert for " + alert.full_name + " as reviewed?"))
      )
        return;

      button.disabled = true;

      await api("/alerts/" + alert.id + "/resolve", "PATCH");

      await refresh();
    });

    return el(
      "div",
      "alert-item" + (alert.severity === "URGENT" ? " alert-critical" : ""),
      el("span", "alert-marker", "!"),
      el(
        "div",
        "alert-copy",
        el(
          "strong",
          "",
          $`{alert.severity}: ${alert.full_name} (${alert.patient_code})`,
        ),
        el("p", "", alert.message),
        el("small", "", when(alert.created_at)),
      ),
      button,
    );
  });

  byId("alertList").replaceChildren(
    ...(items.length ? items : [el("p", "muted-message", "No open alerts.")]),
  );
}

function renderList() {
  const search = byId("searchInput").value.trim().toLowerCase();
  const status = byId("statusFilter").value;

  const shown = patients.filter(
    (p) =>
      (status === "all" || p.status === status) &&
      (p.full_name + " " + p.patient_code).toLowerCase().includes(search),
  );

  byId("recordCount").textContent =
    shown.length + (shown.length === 1 ? " patient" : " patients");

  const items = shown.map((p) => {
    const item = el(
      "button",
      "record-item" + (p.id === selectedId ? " selected" : ""),
      el("span", "avatar", initials(p.full_name)),
      el(
        "span",
        "record-meta",
        el("strong", "", p.full_name),
        el("small", "", p.patient_code + " · " + when(p.last_reading_at)),
      ),
      pill(p.status),
    );

    item.type = "button";

    item.addEventListener("click", () => {
      selectedId = p.id;
      renderList();
      renderDetail();
    });

    return item;
  });

  byId("recordList").replaceChildren(
    ...(items.length ? items : [el("p", "no-results", "No patients found.")]),
  );
}

async function renderDetail() {
  const p = patients.find((patient) => patient.id === selectedId);

  if (!p || isWritingNote) return;

  const readings = await api("/patients/" + p.id + "/readings");

  if (p.id !== selectedId || isWritingNote) return;

  const field = (label, value) =>
    el("div", "detail-field", el("span", "", label), el("strong", "", value));

  const card = (label, value) =>
    el("div", "reading-card", el("span", "", label), el("strong", "", value));

  const row = (tag, cells) => el("tr", "", ...cells.map((c) => el(tag, "", c)));

  const latest = readings[0];

  byId("detailPanel").replaceChildren(
    el(
      "div",
      "detail-top",
      el("span", "avatar", initials(p.full_name)),
      el("div", "", el("h2", "", p.full_name), el("p", "", p.patient_code)),
    ),

    el("div", "detail-status", pill(p.status)),

    (() => {
      const section = el("div", "detail-section");
      const label = el("label", "checkbox-label");
      const toggle = el("input", "");
      toggle.type = "checkbox";
      toggle.checked = p.portal_active === true;
      toggle.addEventListener("change", async () => {
        toggle.disabled = true;
        try {
          const updated = await api("/patients/" + p.id, "PUT", {
            portal_active: toggle.checked,
          });
          p.portal_active = updated.portal_active;
          const status = el(
            "strong",
            "",
            updated.portal_active
              ? "Active — patient can claim/log in"
              : "Inactive — patient cannot claim/log in",
          );
          section.querySelector(".portal-status-text")?.replaceWith(status);
          status.className = "portal-status-text";
        } catch (error) {
          toggle.checked = !toggle.checked;
          alert(error.message);
        } finally {
          toggle.disabled = false;
        }
      });
      label.append(
        toggle,
        document.createTextNode(" Allow patient portal access"),
      );
      section.append(
        el("h3", "", "Patient account access"),
        label,
        el(
          "p",
          "portal-status-text",
          p.portal_active
            ? "Active — patient can claim/log in"
            : "Inactive — patient cannot claim/log in",
        ),
      );
      return section;
    })(),

    el(
      "div",
      "detail-section",
      el("h3", "", "Details"),
      el(
        "div",
        "detail-grid",
        field("Age", show(p.age)),
        field(
          "Pregnancy week",
          show(p.current_pregnancy_week ?? p.pregnancy_week),
        ),
        field("Phone", p.phone || "—"),
        field(
          "Emergency contact",
          p.emergency_contact_name
            ? p.emergency_contact_name +
                " · " +
                (p.emergency_contact_phone || "—")
            : "—",
        ),
        field(
          "Next in-person visit",
          p.next_clinic_visit || "Schedule monthly visit",
        ),
      ),
    ),

    el(
      "div",
      "detail-section",
      el("h3", "", "Latest reading"),

      latest
        ? el(
            "div",
            "",
            el(
              "div",
              "reading-grid",
              card("Heart rate", show(latest.heart_rate, " bpm")),
              card("SpO₂", show(latest.spo2, "%")),
              card("Temperature", show(latest.temperature, " °C")),
              card("Baby movement", show(latest.kick_count)),
            ),
            el("p", "reading-time", when(latest.recorded_at)),
            latest.feelings
              ? el("p", "feelings", "Her words: " + latest.feelings)
              : null,
          )
        : el("p", "muted-message", "No readings yet."),
    ),

    el(
      "div",
      "detail-section",
      el("h3", "", "Doctor notes & recommendations"),

      el(
        "form",
        "note-form",

        (() => {
          const type = el("select", "");
          type.id = "noteType";

          const options = [
            ["recommendation", "Recommendation"],
            ["prescription", "Prescription"],
            ["kiosk_instruction", "Kiosk instruction"],
            ["urgent_instruction", "Urgent instruction"],
          ];

          options.forEach(([value, label]) => {
            const option = el("option", "", label);
            option.value = value;
            type.add(option);
          });

          return type;
        })(),

        (() => {
          const area = el("textarea", "");
          area.id = "doctorNote";
          area.placeholder =
            "Write a recommendation, prescription or instruction for kiosk staff…";
          area.rows = 4;
          return area;
        })(),

        (() => {
          const label = el("label", "");
          const cb = el("input", "");
          cb.type = "checkbox";
          cb.id = "noteVisible";
          cb.checked = true;

          label.append(cb, document.createTextNode(" Visible to patient"));

          return label;
        })(),

        (() => {
          const button = el(
            "button",
            "button button-primary button-small",
            "Save note",
          );
          button.type = "submit";
          return button;
        })(),
      ),

      el("div", "notes-list", el("p", "muted-message", "Loading notes…")),
    ),

    el(
      "div",
      "detail-section",
      el("h3", "", "History"),
      el(
        "div",
        "history-wrap",
        el(
          "table",
          "history-table",
          el(
            "thead",
            "",
            row("th", [
              "Time",
              "HR",
              "SpO₂",
              "Temp",
              "Baby movement",
              "Feelings",
            ]),
          ),
          el(
            "tbody",
            "",
            ...readings.map((r) =>
              row("td", [
                when(r.recorded_at),
                show(r.heart_rate),
                show(r.spo2),
                show(r.temperature),
                show(r.kick_count),
                r.feelings || "—",
              ]),
            ),
          ),
        ),
      ),
    ),
  );

  const notes = await api("/patients/" + p.id + "/notes");

  if (p.id !== selectedId || isWritingNote) return;

  const noteItems = notes.map((n) =>
    el(
      "article",
      "note-item",
      el("strong", "", n.note_type.replace("_", " ") + " · " + n.doctor_name),
      el("p", "", n.note),
      el(
        "small",
        "",
        when(n.created_at) +
          (n.visible_to_patient ? " · Patient-visible" : " · Staff only"),
      ),
    ),
  );

  byId("detailPanel")
    .querySelector(".notes-list")
    .replaceChildren(
      ...(noteItems.length
        ? noteItems
        : [el("p", "muted-message", "No notes yet.")]),
    );
}

async function refresh() {
  if (isWritingNote || refreshInProgress) return;

  refreshInProgress = true;

  try {
    const [newPatients, newAlerts] = await Promise.all([
      api("/patients"),
      api("/alerts"),
    ]);

    if (isWritingNote) return;

    patients = newPatients;
    alerts = newAlerts;

    renderStats();
    renderAlerts();
    renderList();

    if (!isWritingNote) {
      await renderDetail();
    }

    byId("liveState").textContent =
      "Updated " + new Date().toLocaleTimeString();
  } catch (error) {
    byId("liveState").textContent = "Not updating: " + error.message;
  } finally {
    refreshInProgress = false;
  }
}

byId("detailPanel").addEventListener("focusin", (event) => {
  if (event.target.closest(".note-form")) {
    isWritingNote = true;
  }
});

byId("detailPanel").addEventListener("focusout", () => {
  setTimeout(() => {
    const active = document.activeElement;

    isWritingNote = !!(active && active.closest?.(".note-form"));
  }, 0);
});

byId("detailPanel").addEventListener("submit", async (event) => {
  if (!event.target.matches(".note-form")) return;

  event.preventDefault();

  const p = patients.find((patient) => patient.id === selectedId);

  if (!p) return;

  const type = byId("noteType").value;
  const note = byId("doctorNote").value;
  const visible = byId("noteVisible").checked;

  const button = event.target.querySelector('button[type="submit"]');

  button.disabled = true;

  try {
    await api("/patients/" + p.id + "/notes", "POST", {
      note: note,
      note_type: type,
      visible_to_patient: visible,
    });

    isWritingNote = false;

    await renderDetail();
  } catch (error) {
    alert(error.message);
  } finally {
    button.disabled = false;
  }
});

byId("patientCreateForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(event.target));

  data.full_name = data.first_name + " " + data.last_name;
  data.portal_active = data.portal_active === "true";

  if (data.portal_active && !String(data.phone || "").trim()) {
    byId("patientCreateMessage").textContent =
      "Enter the patient's phone number before enabling portal account claiming. Phone number remains optional when the account is inactive.";
    return;
  }

  try {
    const patient = await api("/patients", "POST", data);

    byId("patientCreateMessage").textContent =
      "Patient registered. Patient ID: " +
      patient.patient_code +
      (patient.portal_active
        ? " — patient can now claim the account."
        : " — account is inactive; patient cannot claim it until you enable access.");

    const copy = el(
      "button",
      "button button-outline button-small",
      "Copy Patient ID",
    );

    copy.type = "button";

    copy.addEventListener("click", () =>
      navigator.clipboard?.writeText(patient.patient_code),
    );

    byId("patientCreateMessage").append(" ", copy);

    event.target.reset();

    await refresh();
  } catch (error) {
    byId("patientCreateMessage").textContent = error.message;
  }
});

byId("searchInput").addEventListener("input", renderList);
byId("statusFilter").addEventListener("change", renderList);

byId("logoutButton").addEventListener("click", async () => {
  await api("/logout", "POST");
  location.href = "index.html";
});

api("/me")
  .then((user) => {
    if (user.role !== "doctor") {
      location.replace(
        user.role === "patient"
          ? "patient.html"
          : user.role === "kiosk_staff"
            ? "kiosk.html"
            : "login.html",
      );
      return;
    }

    refresh();

    refreshInterval = setInterval(() => {
      if (!isWritingNote) {
        refresh();
      }
    }, 10000);
  })
  .catch(() => {
    location.replace("login.html");
  });
