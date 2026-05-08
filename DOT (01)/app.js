import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "dot-ethiopia.firebaseapp.com",
  projectId: "dot-ethiopia",
  storageBucket: "dot-ethiopia.appspot.com",
  messagingSenderId: "380704474656",
  appId: "PASTE_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let drivers = [];
let loads = [];

async function loadDrivers() {
  drivers = [];

  const list = document.getElementById("driversList");
  list.innerHTML = "";

  const querySnapshot = await getDocs(collection(db, "drivers"));

  querySnapshot.forEach((docSnap) => {
    const d = docSnap.data();

    drivers.push({
      id: docSnap.id,
      ...d
    });

    const li = document.createElement("li");

    li.innerHTML = `
      <strong>${d.name}</strong> – Truck ${d.truck}
      <br>
      Status: ${d.status || "🟢 Free"}

      <button onclick="editDriver('${docSnap.id}', '${d.name}', '${d.truck}')">✏️</button>
      <button onclick="deleteDriver('${docSnap.id}')">❌</button>
    `;

    list.appendChild(li);
  });

  updateDriverDropdown();
  updateStats();
}

window.addDriver = async function () {
  const name = document.getElementById("driverName").value.trim();
  const truck = document.getElementById("truckNumber").value.trim();

  if (!name || !truck) {
    alert("Driver name fi truck number guuti");
    return;
  }

  await addDoc(collection(db, "drivers"), {
    name: name,
    truck: truck,
    status: "🟢 Free"
  });

  document.getElementById("driverName").value = "";
  document.getElementById("truckNumber").value = "";

  await loadDrivers();
};

window.deleteDriver = async function (id) {
  if (confirm("Driver kana haquu barbaaddaa?")) {
    await deleteDoc(doc(db, "drivers", id));
    await loadDrivers();
  }
};

window.editDriver = async function (id, currentName, currentTruck) {
  const newName = prompt("Maqaa driver haaraa:", currentName);
  const newTruck = prompt("Truck number haaraa:", currentTruck);

  if (!newName || !newTruck) return;

  await updateDoc(doc(db, "drivers", id), {
    name: newName,
    truck: newTruck
  });

  await loadDrivers();
};

function updateDriverDropdown() {
  const select = document.getElementById("driverSelect");
  select.innerHTML = "";

  drivers.forEach((d) => {
    const option = document.createElement("option");
    option.value = d.id;
    option.textContent = `${d.name} – ${d.status || "🟢 Free"}`;
    select.appendChild(option);
  });
}

async function loadLoads() {
  loads = [];

  const list = document.getElementById("loadsList");
  list.innerHTML = "";

  const querySnapshot = await getDocs(collection(db, "loads"));

  querySnapshot.forEach((docSnap) => {
    const l = docSnap.data();

    loads.push({
      id: docSnap.id,
      ...l
    });

    const li = document.createElement("li");

    li.innerHTML = `
      ${l.driver} → ${l.route}
      <button onclick="deleteLoad('${docSnap.id}', '${l.driverId}')">❌</button>
    `;

    list.appendChild(li);
  });

  updateStats();
}

window.assignLoad = async function () {
  const driverId = document.getElementById("driverSelect").value;
  const route = document.getElementById("routeSelect").value;

  const selectedDriver = drivers.find(d => d.id === driverId);

  if (!selectedDriver) {
    alert("Driver filadhu");
    return;
  }

  if (selectedDriver.status === "🔴 Busy") {
    alert("Driver kun Busy dha! Load biraa itti kennuu hin dandeessu.");
    return;
  }

  await addDoc(collection(db, "loads"), {
    driverId: selectedDriver.id,
    driver: selectedDriver.name,
    route: route
  });

  await updateDoc(doc(db, "drivers", selectedDriver.id), {
    status: "🔴 Busy"
  });

  await loadDrivers();
  await loadLoads();
};

window.deleteLoad = async function (loadId, driverId) {
  if (confirm("Load kana haquu barbaaddaa?")) {
    await deleteDoc(doc(db, "loads", loadId));

    if (driverId && driverId !== "undefined") {
      await updateDoc(doc(db, "drivers", driverId), {
        status: "🟢 Free"
      });
    }

    await loadDrivers();
    await loadLoads();
  }
};

function updateStats() {
  document.getElementById("totalDrivers").textContent = drivers.length;
  document.getElementById("totalLoads").textContent = loads.length;
  document.getElementById("assignedLoads").textContent = loads.length;
}

document.getElementById("searchInput").addEventListener("keyup", () => {
  const value = document.getElementById("searchInput").value.toLowerCase();
  const items = document.querySelectorAll("#driversList li");

  items.forEach((item) => {
    const text = item.innerText.toLowerCase();
    item.style.display = text.includes(value) ? "block" : "none";
  });
});

window.onload = async function () {
  await loadDrivers();
  await loadLoads();
};