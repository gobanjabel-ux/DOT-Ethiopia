function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  const correctUser = "dotadmin";
  const correctPass = "Ethiopia@2026";

  if (username === correctUser && password === correctPass) {
    localStorage.setItem("loggedIn", "true");
    window.location.href = "app.html";
  } else {
    document.getElementById("error").innerText = "Username ykn Password dogoggora!";
  }
}