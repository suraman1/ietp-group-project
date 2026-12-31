async function api(url, method = "GET", body) {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && url !== "/login") {
    location.href = "login.html?next=" + encodeURIComponent(location.pathname.slice(1));
  }
  if (!response.ok) throw new Error(data.error || "Request failed (" + response.status + ")");
  return data;
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((child) => child !== null && child !== undefined));
  return node;
}

const byId = (id) => document.getElementById(id);
const show = (value, unit = "") => (value === null || value === undefined ? "—" : Number(value) + unit);
document.querySelectorAll("[data-year]").forEach((node) => (node.textContent = new Date().getFullYear()));
