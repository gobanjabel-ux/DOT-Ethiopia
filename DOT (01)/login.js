function loginUser() {
  var username = document.getElementById("username").value;
  var password = document.getElementById("password").value;

  if (username === "dotadmin" && password === "1234") {
    window.location.href = "index.html";
  } else {
    alert("Username or password dogoggora!");
  }
}