/* ==========================================================
   1. THE PLANTS  (add or edit plants here)
   ========================================================== */
const TYPES = ["Indoor", "Outdoor", "Tropical", "Succulent"];

const plants = [
  { name: "Fiddle Leaf Fig",  origin: "West Africa",      type: "Indoor",
    description: "Big glossy leaves. Loves bright, indirect light.",
    image: "images/fiddle-leaf.jpg" },
  { name: "Monstera",         origin: "Central America",  type: "Tropical",
    description: "Iconic split leaves. Easy, and happy in a terracotta pot.",
    image: "images/monstera.jpg" },
  { name: "Eucalyptus",       origin: "Australia",        type: "Outdoor",
    description: "Soft silver-green stems with a fresh, calming scent.",
    image: "images/eucalyptus.jpg" },
  { name: "Bird of Paradise", origin: "South Africa",     type: "Tropical",
    description: "Tall, bold leaves that make any room feel like a getaway.",
    image: "images/bird-of-paradise.jpg" }
];

// Shown when a plant photo is missing (a little green leaf on sand)
const FALLBACK =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>" +
  "<rect width='100' height='100' fill='%23C8BEA5'/>" +
  "<path d='M50 78C30 68 28 40 50 22c22 18 20 46 0 56Z' fill='%23517A5B'/>" +
  "<path d='M50 78V40' stroke='%23C8BEA5' stroke-width='2'/></svg>";


/* ==========================================================
   2. HANDY HELPERS
   ========================================================== */
const $ = (id) => document.getElementById(id);

// Makes an <img> that swaps to the fallback if the file is missing
function makeImage(plant) {
  const img = document.createElement("img");
  img.src = plant.image;
  img.alt = plant.name;
  img.onerror = () => { img.onerror = null; img.src = FALLBACK; };
  return img;
}

// Makes one plant card (image + name)
function makeCard(plant, onClick) {
  const card = document.createElement("button");
  card.className = "plant-card";

  const name = document.createElement("span");
  name.textContent = plant.name;

  card.append(makeImage(plant), name);
  card.addEventListener("click", onClick);
  return card;
}

// Little pop-up message at the bottom
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}


/* ==========================================================
   3. SWITCHING SCREENS
   Any element with data-go="home" (or search, add, ...) is a link.
   ========================================================== */
function showScreen(name) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.toggle("active", screen.id === "screen-" + name);
  });
  // The bottom menu is hidden on the profile and viewer screens
  $("bottom-nav").hidden = (name === "profiles" || name === "viewer");
  window.scrollTo(0, 0);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-go]");
  if (link) showScreen(link.dataset.go);
});


/* ==========================================================
   4. HOME GRID
   ========================================================== */
function renderHome() {
  const cards = plants.map((plant, index) =>
    makeCard(plant, () => openViewer(index))
  );
  $("home-grid").replaceChildren(...cards);
}


/* ==========================================================
   5. VIEWER (big image + arrows)
   ========================================================== */
let current = 0;   // which plant is showing

function openViewer(index) {
  current = index;
  renderViewer();
  showScreen("viewer");
}

function renderViewer() {
  const count = plants.length;
  const plant = plants[current];
  const prev  = plants[(current - 1 + count) % count];
  const next  = plants[(current + 1) % count];

  // Big center card
  const caption = document.createElement("figcaption");
  caption.innerHTML = "<h2></h2><p class='origin'></p><p class='about'></p>";
  caption.querySelector("h2").textContent = plant.name;
  caption.querySelector(".origin").textContent = plant.origin ? "From " + plant.origin : "";
  caption.querySelector(".about").textContent = plant.description || "";
  $("viewer-main").replaceChildren(makeImage(plant), caption);

  // Faded cards on each side
  $("viewer-prev").replaceChildren(makeImage(prev));
  $("viewer-next").replaceChildren(makeImage(next));
}

function step(direction) {          // direction is -1 (back) or 1 (forward)
  current = (current + direction + plants.length) % plants.length;
  renderViewer();
}

$("btn-prev").addEventListener("click", () => step(-1));
$("btn-next").addEventListener("click", () => step(1));

// Keyboard arrows + Escape while the viewer is open
document.addEventListener("keydown", (event) => {
  if (!$("screen-viewer").classList.contains("active")) return;
  if (event.key === "ArrowLeft")  step(-1);
  if (event.key === "ArrowRight") step(1);
  if (event.key === "Escape")     showScreen("home");
});


/* ==========================================================
   6. SEARCH
   ========================================================== */
let activeType = "All";

function renderChips() {
  const chips = ["All", ...TYPES].map((type) => {
    const chip = document.createElement("button");
    chip.className = "chip" + (type === activeType ? " active" : "");
    chip.textContent = type;
    chip.addEventListener("click", () => {
      activeType = type;
      renderChips();
      renderSearch();
    });
    return chip;
  });
  $("chips").replaceChildren(...chips);
}

function renderSearch() {
  const text = $("search-input").value.trim().toLowerCase();

  const matches = plants.filter((plant) => {
    const typeOk = activeType === "All" || plant.type === activeType;
    const textOk = (plant.name + " " + plant.origin).toLowerCase().includes(text);
    return typeOk && textOk;
  });

  if (matches.length === 0) {
    const message = document.createElement("p");
    message.className = "empty";
    message.textContent = "No plants found.";
    $("search-grid").replaceChildren(message);
    return;
  }

  const cards = matches.map((plant) =>
    makeCard(plant, () => openViewer(plants.indexOf(plant)))
  );
  $("search-grid").replaceChildren(...cards);
}

$("search-input").addEventListener("input", renderSearch);


/* ==========================================================
   7. ADD A PLANT
   ========================================================== */
let photoURL = "";   // the chosen photo, if any

// Fill the "plant type" dropdown
TYPES.forEach((type) => $("plant-type").add(new Option(type)));

// Show a preview of the chosen photo inside the circle
$("plant-photo").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  photoURL = URL.createObjectURL(file);
  $("upload-preview").src = photoURL;
  $("upload-preview").hidden = false;
  $("upload-icon").style.display = "none";
});

// "remove" button = clear the form
$("add-form").addEventListener("reset", () => {
  photoURL = "";
  $("upload-preview").hidden = true;
  $("upload-icon").style.display = "";
});

// "add" button = save the plant in Supabase
let user = null;

$("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!user) return;
  const button = event.submitter;
  button.disabled = true;

  let image = null;
  const file = $("plant-photo").files[0];
  if (file) {
    const path = user.id + "/" + crypto.randomUUID();
    const { error } = await db.storage.from("plant-photos").upload(path, file);
    if (error) { button.disabled = false; return showToast("Photo upload failed"); }
    image = db.storage.from("plant-photos").getPublicUrl(path).data.publicUrl;
  }

  const row = {
    name:        $("plant-name").value.trim(),
    origin:      $("plant-origin").value.trim(),
    type:        $("plant-type").value,
    description: $("plant-desc").value.trim(),
    image
  };
  const { error } = await db.from("plants").insert(row);
  button.disabled = false;
  if (error) return showToast("Could not save the plant");

  plants.unshift({ ...row, image: image || FALLBACK });
  $("add-form").reset();
  renderHome();
  renderSearch();
  showToast("Plant added!");
  showScreen("home");
});


/* ==========================================================
   8. START: check login, then load this user's plants
   ========================================================== */
$("logout").addEventListener("click", async (event) => {
  event.preventDefault();
  await db.auth.signOut();
  location.replace("login.html");
});

async function start() {
  const { data } = await db.auth.getSession();
  if (!data.session) return location.replace("login.html");
  user = data.session.user;

  const firstName = (user.user_metadata.full_name || "").split(" ")[0];
  $("welcome").textContent = "Welcome" + (firstName ? ", " + firstName : "");

  const { data: rows, error } = await db.from("plants")
    .select("*").order("created_at", { ascending: false });
  if (error) showToast("Could not load your plants");
  else plants.unshift(...rows.map((p) => ({ ...p, image: p.image || FALLBACK })));

  renderHome();
  renderChips();
  renderSearch();
  showScreen("profiles");
}
start();
