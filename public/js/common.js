const api = async (url, method = "GET", body) => {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) location.assign("/login.html");
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const when = (d) => new Date(d).toLocaleString();
const fill = (list, items, render, empty) =>
  list.replaceChildren(
    ...(items.length ? items.map(render) : [el("li", empty)]),
  );

const showReadings = (box, rows) => {
  if (!rows.length) return box.replaceChildren(el("p", "No readings yet."));
  const table = el("table", null, "history-table");
  const row = (cells, tag) => {
    const tr = el("tr");
    cells.forEach((c) => tr.append(el(tag, c)));
    return tr;
  };
  table.append(
    row(["Time", "Temp °C", "Heart bpm", "Kicks"], "th"),
    ...rows.map((r) =>
      row(
        [when(r.recorded_at), r.temperature, r.heart_rate, r.kick_count],
        "td",
      ),
    ),
  );
  box.replaceChildren(table);
};
const noteItem = (n) =>
  el(
    "li",
    `${n.kind}: ${n.details} (Dr. ${n.doctor_name}, ${when(n.created_at)})`,
  );
const alertText = (a) =>
  `${a.message} ${when(a.created_at)}. ${a.is_resolved ? `Reviewed by ${a.resolved_by_name}.` : "Waiting for doctor review."}`;
const alertItem = (a) =>
  el("li", alertText(a), a.is_resolved ? "" : "open-alert");

const fail = (err) => {
  const box = $("formMessage");
  if (box) {
    box.className = "form-message is-error";
    box.textContent = err.message;
  } else alert(err.message);
};

document.addEventListener("click", async (e) => {
  if (e.target.id !== "logout") return;
  await api("/api/auth/logout", "POST").catch(fail);
  location.assign("/index.html");
});
