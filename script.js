const list = document.getElementById('taskList');
const count = document.getElementById('count');
const progress = document.getElementById('progress');
const score = document.getElementById('score');
const ring = document.getElementById('scoreRing');
const insight = document.getElementById('insightText');
const form = document.getElementById('addForm');
const input = document.getElementById('newTask');

document.getElementById('today').textContent = new Intl.DateTimeFormat('en', {
  weekday: 'short', month: 'short', day: 'numeric'
}).format(new Date());

function updateDashboard() {
  const tasks = [...list.querySelectorAll('.task')];
  const completed = tasks.filter(task => task.querySelector('input').checked).length;
  const total = tasks.length;
  const percent = total ? Math.round(completed / total * 100) : 0;
  count.textContent = `${completed}/${total}`;
  progress.style.width = `${percent}%`;
  score.textContent = `${percent}%`;
  ring.style.background = `conic-gradient(var(--accent) ${percent * 3.6}deg, #293438 0deg)`;
  insight.textContent = percent === 100
    ? 'Everything is complete. Amazing work — keep your momentum going!'
    : percent >= 60
      ? 'You are making great progress. Just a little more to go.'
      : percent > 0
        ? 'Nice start. Every completed step moves you forward.'
        : 'Start with one small step. Your progress will appear here.';
  tasks.forEach(task => task.classList.toggle('done', task.querySelector('input').checked));
}

list.addEventListener('change', updateDashboard);
form.addEventListener('submit', event => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  const label = document.createElement('label');
  label.className = 'task';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  const span = document.createElement('span');
  span.textContent = value;
  label.append(checkbox, span);
  list.appendChild(label);
  input.value = '';
  updateDashboard();
});
updateDashboard();

function calculateCarbon() {
  const distance = Number(document.getElementById("distance").value) || 0;
  const electricity = Number(document.getElementById("electricity").value) || 0;
  const transport = document.getElementById("transport").value;

  const factors = {
    car: 0.12,
    bike: 0.05,
    bus: 0.03,
    walking: 0
  };

  const travelCO2 = distance * (factors[transport] ?? 0);
  const total = travelCO2 + electricity * 0.7;

  document.getElementById("carbon-result").textContent =
    "Your Carbon Footprint: " + total.toFixed(2) + " kg CO₂";

  const history = JSON.parse(
    localStorage.getItem("ecoCarbonHistory") || "{}"
  );

  const today = new Date().toISOString().slice(0, 10);
  history[today] = total;

  localStorage.setItem("ecoCarbonHistory", JSON.stringify(history));

  if (typeof updateAnalytics === "function") {
    updateAnalytics();
  }
}

let ecoPoints = Number(localStorage.getItem("ecoPoints")) || 0;
let completedChallenges =
  JSON.parse(localStorage.getItem("completedChallenges") || "[]");

function updateEcoPoints() {
  document.getElementById("eco-points").innerText =
    "Total Points: " + ecoPoints;
}

function completeChallenge(id, points, button) {
  if (completedChallenges.includes(id)) {
    return;
  }

  completedChallenges.push(id);
  ecoPoints += points;

  localStorage.setItem("ecoPoints", ecoPoints);
  localStorage.setItem(
    "completedChallenges",
    JSON.stringify(completedChallenges)
  );

  button.innerText = "Completed ✓";
  button.disabled = true;

  updateEcoPoints();
}

window.addEventListener("DOMContentLoaded", function() {
  document.querySelectorAll(".challenge-card button").forEach(button => {
    let id = button.getAttribute("onclick").match(/'([^']+)'/)[1];

    if (completedChallenges.includes(id)) {
      button.innerText = "Completed ✓";
      button.disabled = true;
    }
  });

  updateEcoPoints();
});

let wasteRecords = JSON.parse(
  localStorage.getItem("wasteRecords") || "[]"
);

const wasteTips = {
  Wet: "Compost food scraps and vegetable peels.",
  Dry: "Separate paper, cardboard and glass for recycling.",
  Plastic: "Clean plastic containers before recycling.",
  "E-Waste": "Give old electronics to authorized e-waste recyclers."
};

function addWaste() {
  let type = document.getElementById("waste-type").value;
  let quantity = Number(
    document.getElementById("waste-quantity").value
  );

  if (!Number.isFinite(quantity) || quantity <= 0) {
    alert("Enter a valid waste quantity!");
    return;
  }

  wasteRecords.push({ type, quantity });

  localStorage.setItem(
    "wasteRecords",
    JSON.stringify(wasteRecords)
  );

  document.getElementById("waste-quantity").value = "";

  displayWaste();
}

function displayWaste() {
  let total = wasteRecords.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  document.getElementById("waste-total").innerText =
    "Total Waste: " + total.toFixed(2) + " kg";

  document.getElementById("waste-records").innerHTML =
    wasteRecords.map(item =>
      `<li>${item.type}: ${item.quantity} kg</li>`
    ).join("");

  let type = document.getElementById("waste-type").value;

  document.getElementById("waste-tip").innerText =
    wasteTips[type];
}

window.addEventListener("DOMContentLoaded", function() {
  displayWaste();

  document.getElementById("waste-type").addEventListener(
    "change", displayWaste
  );
});

let waterRecords = JSON.parse(
  localStorage.getItem("waterRecords") || "{}"
);

function getWaterDate() {
  let d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function addWaterUsage() {
  let input = document.getElementById("water-usage");
  let amount = Number(input.value);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid water amount!");
    return;
  }

  let today = getWaterDate();

  waterRecords[today] =
    (waterRecords[today] || 0) + amount;

  localStorage.setItem(
    "waterRecords",
    JSON.stringify(waterRecords)
  );

  input.value = "";
  updateWaterTracker();
}

function updateWaterTracker() {
  let today = getWaterDate();
  let total = waterRecords[today] || 0;
  let goal = 150;

  document.getElementById("water-total").innerText =
    "Today's Usage: " + total.toFixed(2) + " L";

  let percentage = Math.min((total / goal) * 100, 100);

  document.getElementById("water-progress-fill")
    .style.width = percentage + "%";

  let remaining = Math.max(goal - total, 0);

  document.getElementById("water-status").innerText =
    total < goal
      ? remaining.toFixed(2) + " L remaining to reach the prototype goal."
      : "Daily tracking goal reached!";
}

window.addEventListener("DOMContentLoaded", updateWaterTracker);

let electricityRecords = JSON.parse(
  localStorage.getItem("electricityRecords") || "{}"
);

function getElectricityDate() {
  let d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function addElectricityUsage() {
  let input = document.getElementById("electricity-usage");
  let amount = Number(input.value);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Enter valid electricity units!");
    return;
  }

  let today = getElectricityDate();

  electricityRecords[today] =
    (electricityRecords[today] || 0) + amount;

  localStorage.setItem(
    "electricityRecords",
    JSON.stringify(electricityRecords)
  );

  input.value = "";
  updateElectricityTracker();
}

function updateElectricityTracker() {
  let today = getElectricityDate();
  let total = electricityRecords[today] || 0;

  let month = today.slice(0, 7);
  let monthly = Object.keys(electricityRecords)
    .filter(date => date.startsWith(month))
    .reduce((sum, date) => sum + electricityRecords[date], 0);

  let bill = total * 8;
  let carbon = total * 0.7;

  document.getElementById("electricity-total").innerText =
    "Today's Usage: " + total.toFixed(2) + " kWh";

  document.getElementById("electricity-bill").innerText =
    "Estimated Bill: ₹" + bill.toFixed(2);

  document.getElementById("electricity-carbon").innerText =
    "Estimated CO₂: " + carbon.toFixed(2) + " kg";

  document.getElementById("monthly-electricity").innerText =
    monthly.toFixed(2) + " kWh";
}

window.addEventListener(
  "DOMContentLoaded",
  updateElectricityTracker
);

let wishlist = JSON.parse(
  localStorage.getItem("ecoWishlist") || "[]"
);

function addWishlist(product) {
  if (wishlist.includes(product)) {
    alert("Already in your wishlist!");
    return;
  }

  wishlist.push(product);

  localStorage.setItem(
    "ecoWishlist",
    JSON.stringify(wishlist)
  );

  displayWishlist();
}

function displayWishlist() {
  let list = document.getElementById("wishlist-items");

  list.innerHTML = "";

  wishlist.forEach((product, index) => {
    let item = document.createElement("li");
    item.textContent = product + " ";

    let remove = document.createElement("button");
    remove.textContent = "Remove";

    remove.onclick = function() {
      wishlist.splice(index, 1);

      localStorage.setItem(
        "ecoWishlist",
        JSON.stringify(wishlist)
      );

      displayWishlist();
    };

    item.appendChild(remove);
    list.appendChild(item);
  });
}

window.addEventListener("DOMContentLoaded", displayWishlist);

function askEco(question) {
  document.getElementById("chat-input").value = question;
  sendEcoMessage();
}

function sendEcoMessage() {
  let input = document.getElementById("chat-input");
  let message = input.value.trim();

  if (!message) return;

  let chat = document.getElementById("chat-messages");

  function addMessage(text, className) {
    let div = document.createElement("div");
    div.className = className;
    div.textContent = text;
    chat.appendChild(div);
  }

  addMessage(message, "user-message");
  input.value = "";

  let msg = message.toLowerCase();
  let reply = "Try reducing waste, saving energy and choosing reusable products. Small actions make a big difference! 🌱";

  if (msg.includes("water")) {
    reply = "Save water by fixing leaks, turning off taps while brushing and using buckets instead of long showers. 💧";
  } else if (msg.includes("plastic")) {
    reply = "Use cloth bags, reusable bottles and avoid single-use plastic. ♻️";
  } else if (msg.includes("electricity")) {
    reply = "Switch off unused appliances, use LED bulbs and choose energy-efficient devices. ⚡";
  } else if (msg.includes("carbon") || msg.includes("footprint")) {
    reply = "Walk, cycle, use public transport and reduce unnecessary energy consumption to lower your carbon footprint. 🌍";
  } else if (msg.includes("recycl")) {
    reply = "Separate wet, dry and recyclable waste. Clean recyclable containers and use authorized recycling facilities.";
  } else if (msg.includes("hello") || msg.includes("hi")) {
    reply = "Hello! 🌱 I'm EcoBot. How can I help you live more sustainably?";
  } else if (msg.includes("food")) {
    reply = "Avoid food waste, plan meals and try composting vegetable scraps. 🥗";
  }

  setTimeout(function() {
    addMessage(reply, "bot-message");
    chat.scrollTop = chat.scrollHeight;
  }, 400);

  chat.scrollTop = chat.scrollHeight;
}
function signup() {
  const name = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    document.getElementById("login-message").textContent =
      "Please fill all fields!";
    return;
  }

  localStorage.setItem("ecoUser", JSON.stringify({
    name, email, password
  }));

  document.getElementById("login-message").textContent =
    "Account created successfully!";
}

function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const user = JSON.parse(localStorage.getItem("ecoUser") || "null");

  if (user && user.email === email && user.password === password) {
    localStorage.setItem("loggedInUser", user.name);
    showUser();
  } else {
    document.getElementById("login-message").textContent =
      "Invalid email or password!";
  }
}

function showUser() {
  const name = localStorage.getItem("loggedInUser");
  document.getElementById("user-profile").textContent =
    name ? "Welcome, " + name + " 💚" : "";
  document.getElementById("login-message").textContent =
    name ? "Login successful!" : "";
}

function logout() {
  localStorage.removeItem("loggedInUser");
  showUser();
  document.getElementById("login-message").textContent =
    "Logged out successfully!";
}

document.addEventListener("DOMContentLoaded", showUser);
function updateLeaderboard() {
  const name = localStorage.getItem("loggedInUser") || "Guest";
  const points = Number(localStorage.getItem("ecoPoints")) || 0;

  document.getElementById("leader-name").textContent = name;
  document.getElementById("leader-points").textContent = points;

  let players = [
    { name: "Green Hero", points: 250 },
    { name: "Nature Lover", points: 180 },
    { name: "Eco Star", points: 120 },
    { name: name, points: points }
  ];

  players.sort((a, b) => b.points - a.points);

  document.getElementById("leaderboard-list").innerHTML =
    players.map((p, i) =>
      `<p>${i + 1}. ${p.name} — ${p.points} points</p>`
    ).join("");

  const rank = players.findIndex(p => p.name === name);
  document.getElementById("leader-rank").textContent =
    "#" + (rank + 1);

  const rewards = [
    { points: 50, name: "🌱 Eco Beginner Badge" },
    { points: 100, name: "🌿 Green Warrior Badge" },
    { points: 200, name: "🌳 Planet Protector Badge" },
    { points: 500, name: "🏆 Earth Champion Badge" }
  ];

  document.getElementById("rewards-list").innerHTML =
    rewards.map(r =>
      `<p>${r.name} — ${points >= r.points ? "✅ Unlocked" : "🔒 " + r.points + " points needed"}</p>`
    ).join("");
}

document.addEventListener("DOMContentLoaded", updateLeaderboard);
function saveProfile() {
  const name = document.getElementById("profile-name").value.trim();
  const email = document.getElementById("profile-email").value.trim();

  if (!name || !email) {
    document.getElementById("profile-message").textContent =
      "Please fill all fields!";
    return;
  }

  localStorage.setItem("profileName", name);
  localStorage.setItem("profileEmail", email);
  document.getElementById("profile-message").textContent =
    "Profile saved successfully! 💚";
}

function loadProfile() {
  document.getElementById("profile-name").value =
    localStorage.getItem("profileName") || "";

  document.getElementById("profile-email").value =
    localStorage.getItem("profileEmail") || "";

  document.getElementById("profile-points").textContent =
    (localStorage.getItem("ecoPoints") || 0) + " Points";

  document.getElementById("theme-choice").value =
    localStorage.getItem("ecoTheme") || "green";

  changeTheme();
}

function changeTheme() {
  const theme = document.getElementById("theme-choice").value;
  document.body.classList.remove("light-theme", "dark-theme");

  if (theme === "light") {
    document.body.classList.add("light-theme");
  } else if (theme === "dark") {
    document.body.classList.add("dark-theme");
  }

  localStorage.setItem("ecoTheme", theme);
}

document.addEventListener("DOMContentLoaded", loadProfile);
function downloadEcoReport() {
  const report = `
ECOTRACK ACTIVITY REPORT
-------------------------
Name: ${localStorage.getItem("profileName") || "Guest"}
EcoPoints: ${localStorage.getItem("ecoPoints") || 0}
Water Records: ${localStorage.getItem("waterRecords") || "[]"}
Electricity Records: ${localStorage.getItem("electricityRecords") || "[]"}
Waste Records: ${localStorage.getItem("wasteRecords") || "[]"}
Wishlist: ${localStorage.getItem("ecoWishlist") || "[]"}
Carbon History: ${localStorage.getItem("ecoCarbonHistory") || "{}"}
`;

  const file = new Blob([report], {type: "text/plain"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "EcoTrack-Report.txt";
  link.click();
  URL.revokeObjectURL(link.href);
}

function resetEcoData() {
  if (confirm("Are you sure you want to clear all EcoTrack data?")) {
    const keys = [
      "ecoPoints",
      "completedChallenges",
      "ecoCarbonHistory",
      "wasteRecords",
      "waterRecords",
      "electricityRecords",
      "ecoWishlist",
      "ecoUser",
      "loggedInUser",
      "profileName",
      "profileEmail",
      "ecoTheme"
    ];

    keys.forEach(key => localStorage.removeItem(key));
    alert("EcoTrack data cleared!");
    location.reload();
  }
}