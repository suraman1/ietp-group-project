const getMe = async () => {
  try {
    const response = await fetch("/me");
    const data = await response.json();

    if (!response.ok || !data.success) {
      window.location.replace = "login.html";
      return;
    }
    document.getElementById("welcomeTitle").textContent =
      `Welcome, ${data.full_name}.`;
    document.getElementById("userGreeting").textContent = data.full_name || "";
    document.getElementById("year").textContent = new Date().getFullYear();
  } catch (error) {
    console.error(`Authentication failed`, error);
  }
};

getMe();

document.getElementById("logoutButton").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const data = await response.json();
    if (data.success) {
      window.location.href = "/index.html";
    } else {
        alert("Logout failed");
    }
  } catch (err) {
    errorElement.textContent = err.message;
  }
});
