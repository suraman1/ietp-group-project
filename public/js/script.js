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
        window.location.href = "/login.html";
      } else {
        alert("Registraion failed");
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
        window.location.href = "/welcome.html";
      } else {
        alert("Login failed");
      }
    } catch (err) {
      errorElement.textContent = err.message;
    }
  });
}
