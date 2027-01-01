let patient = null;
let timer = null;
let values = null;
let isSaving = false;
let pendingSubmissionKey = null;

const message = (text, kind = "") => {
  const box = byId("message");
  box.textContent = text;
  box.className = "kiosk-message " + kind;
};

async function poll() {
  try {
    ({ values } = await api("/kiosk/live"));
  } catch (error) {
    values = null;
    message(error.message);
  }
  if (!patient) return;
  byId("hr").textContent = show(values?.heart_rate, " bpm");
  byId("spo2").textContent = show(values?.spo2, "%");
  byId("temp").textContent = show(values?.temperature, " °C");
  if (!isSaving) {
    byId("save").disabled = !(
      values &&
      values.heart_rate !== null &&
      values.spo2 !== null
    );
  }
}

function reset() {
  clearInterval(timer);
  patient = null;
  isSaving = false;
  pendingSubmissionKey = null;
  byId("startForm").reset();
  byId("checkForm").reset();
  byId("startForm").hidden = false;
  byId("checkForm").hidden = true;
  message("");
}

byId("startForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    patient = await api(
      "/kiosk/identify",
      "POST",
      Object.fromEntries(new FormData(event.target)),
    );
    await api("/kiosk/start", "POST");
    byId("who").textContent = patient.full_name + " · " + patient.patient_code;
    const instructions = patient.instructions || [];
    byId("doctorInstructions").hidden = instructions.length === 0;
    byId("instructionList").replaceChildren(
      ...instructions.map((instruction) => {
        return el(
          "article",
          instruction.note_type === "urgent_instruction"
            ? "alert-item alert-critical"
            : "alert-item",
          el(
            "strong",
            "",
            instruction.note_type === "urgent_instruction"
              ? "URGENT — do not delay referral"
              : "Kiosk instruction",
          ),
          el("p", "", instruction.note),
          el("small", "", new Date(instruction.created_at).toLocaleString()),
        );
      }),
    );
    byId("startForm").hidden = true;
    byId("checkForm").hidden = false;
    byId("save").disabled = true;
    ["hr", "spo2", "temp"].forEach((id) => (byId(id).textContent = "—"));
    message(
      "Rest a finger on the sensor, place the probe in the armpit and keep still.",
    );
    clearInterval(timer);
    timer = setInterval(poll, 2000);
  } catch (error) {
    message(error.message, "urgent");
  }
});

byId("checkForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isSaving || !patient) return;
  isSaving = true;
  byId("save").disabled = true;
  pendingSubmissionKey ||= crypto.randomUUID();
  try {
    const { alerts } = await api("/kiosk/save", "POST", {
      patient_id: patient.id,
      kick_count: byId("kicks").value,
      reduced_movement: byId("reduced").checked,
      feelings: byId("feelings").value,
      submission_key: pendingSubmissionKey,
    });
    pendingSubmissionKey = null;
    clearInterval(timer);
    if (alerts.some((a) => a.severity === "URGENT")) {
      message("Saved. Please see a nurse or midwife NOW.", "urgent");
    } else if (alerts.length) {
      message(
        "Saved. Please ask a nurse or midwife to check you today.",
        "review",
      );
    } else {
      message("Saved. If you feel unwell or worried, see a nurse or midwife.");
    }
  } catch (error) {
    message(error.message + " You can try Save Reading again.", "urgent");
    byId("save").disabled = false;
  } finally {
    isSaving = false;
  }
});

byId("finish").addEventListener("click", reset);
api("/me")
  .then((user) => {
    if (user.role !== "kiosk_staff")
      location.replace(
        user.role === "doctor" ? "dashboard.html" : "login.html",
      );
  })
  .catch(() => {
    location.href = "login.html";
  });
byId("staffLogout").addEventListener("click", async () => {
  await api("/logout", "POST");
  location.replace("index.html");
});
