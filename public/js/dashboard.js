const getMe = async () => {
    try {
        const response = await fetch("/me");
        const data = response.json();

        if (!data.success) {
            window.location.href = "login.html";
            return;
        }
        document.getElementById("welcomeTitle").textContent =
          `Welcome, ${data.full_name}.`;
        document.getElementById("userGreeting").textContent = data.full_name || "";
        document.getElementById("year").textContent = new Date().getFullYear();

    } catch (error) {
        console.error(error);
    }
}

getMe();

document.getElementById("logoutButton").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const data = await response.json();
    if (data.success) {
      sessionStorage.removeItem("user");
      window.location.href = "/index.html";
    } else {
      alert("Logout failed");
    }
  } catch (err) {
    errEl.textContent = err.message;
  }
});
