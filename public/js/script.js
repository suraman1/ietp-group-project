const signup = document.getElementById("signupForm");
const login = document.getElementById("loginForm");
const date = document.getElementById("year");

if (date) {
  date.textContent = new Date().getFullYear();
}

if (signup) {
  signup.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorElement = document.getElementById("formMessage");
    errorElement.textContent = "";
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: document.getElementById("full_name").value,
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value,
        }),
      });
      const data = await response.json();

      if (data.success) {
        await showToast("Account created!");
        setTimeout(() => {
          window.location.href = "/login.html";
        }, 2000);
      } else {
        errorElement.textContent = data.message;
      }
    } catch (err) {
      errorElement.textContent = err.message;
    }
  });
}

if (login) {
  login.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorElement = document.getElementById("formMessage");
    errorElement.textContent = "";
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value,
        }),
      });
      const data = await response.json();

      if (data.success) {
        await showToast("Login successful!");
        setTimeout(() => {
          window.location.href = "/welcome.html";
        }, 2000);
      } else {
        errorElement.textContent = data.message;
      }
    } catch (err) {
      errorElement.textContent = err.message;
    }
  });
}

const showToast = async (message, type = "success") => {
  const oldOne = document.querySelector(".toast");
  if (oldOne) oldOne.remove();
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  }, 10000);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }, 5000);
};
