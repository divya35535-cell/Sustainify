document.getElementById("loginForm")
  .addEventListener("submit", function(event) {

    event.preventDefault();

    sessionStorage.setItem("sustainifyLoggedIn", "true");

    window.location.href = "index.html";
  });
