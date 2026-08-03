/****************** DOM ELEMENTS ********************/
const $btnTheme = document.getElementById("btn-theme");
const $listCharacters = document.getElementById("characters");
const $buttonPreview = document.querySelector(".preview");
const $buttonNext = document.querySelector(".next");
const $buttonCurrent = document.querySelector(".page");

const $searchInput = document.getElementById("search");
const $filterGender = document.getElementById("filter-gender");
const $filterAlignment = document.getElementById("filter-alignment");
const $filterPublisher = document.getElementById("filter-publisher");
const $filterSort = document.getElementById("filter-sort");
const $btnClear = document.getElementById("btn-clear");

// Modal DOM Elements
const $modal = document.getElementById("hero-modal");
const $modalContent = document.getElementById("modal-content");
const $closeModal = document.getElementById("close-modal");

/****************** GLOBAL STATE ********************/
let allCharacters = [];
let filteredHeroes = [];
let currentPage = 1;
const itemsPerPage = 20;

/****************** LOAD DATA ********************/
async function loadCharacters() {
  $listCharacters.innerHTML = `
    <div class="loader">
      <div class="loader-spinner"></div>
      <p>Generando power...</p>
    </div>
  `;

  const response = await fetch(
    "https://akabab.github.io/superhero-api/api/all.json"
  );

  allCharacters = await response.json();
  filteredHeroes = [...allCharacters];

  showPublisher();
  displayHeroes();
}

/****************** DISPLAY CARDS ********************/
function displayHeroes() {
  const totalHeroes = filteredHeroes.length;
  const totalPages = Math.ceil(totalHeroes / itemsPerPage) || 1;

  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const list = filteredHeroes.slice(start, end);

  // Manejo de visibilidad de botones
  if ($buttonPreview) {
    $buttonPreview.style.visibility = currentPage === 1 ? "hidden" : "visible";
  }
  if ($buttonNext) {
    $buttonNext.style.visibility = currentPage === totalPages ? "hidden" : "visible";
  }
  if ($buttonCurrent) {
    $buttonCurrent.textContent = `${currentPage} / ${totalPages}`;
  }

  // Sin resultados
  if (list.length === 0) {
    $listCharacters.innerHTML = `
      <div class="sin-resultados">
        <span class="sin-resultados-icon">🦸</span>
        <p>No se encontraron héroes con esos filtros.</p>
      </div>
    `;
    return;
  }

// Renderizado de tarjetas
  $listCharacters.innerHTML = list

    .map((hero) => {
      // Definimos la clase de color según la alineación
      let barColorClass = "text-emerald-400"; // Bueno (Verde)
      if (hero.biography.alignment === "bad") {
        barColorClass = "text-red-500";       // Malo (Rojo)
      } else if (hero.biography.alignment === "neutral") {
        barColorClass = "text-amber-400";     // Neutral (Amarillo)
      }

      return `
        <div class="tarjeta cursor-pointer" onclick="openHeroModal(${hero.id})">
          
          <!-- MARCO NEGRO INTERNO CON BORDE REDONDEADO -->
          <div class="bg-black/90 p-2 rounded-xl overflow-hidden shadow-lg border border-slate-800">
            
            <!-- Barra / Ícono de señal dinámica -->
            <div class="flex justify-between items-center mb-1 px-1">
              <span class="text-xs font-bold ${barColorClass} flex items-center gap-1">
                <i class="fa-solid fa-signal ${barColorClass}"></i>
              </span>
            </div>

            <!-- Imagen redondeada adentro del marco -->
            <img src="${hero.images.sm}" alt="${hero.name}" class="rounded-lg w-full object-cover" />
            <p class="mt-2 text-center text-xs font-bold text-white truncate">${hero.name}</p>
          </div>

        </div>
      `;
    })
    .join("");
}

/************ POPULATE PUBLISHERS SELECT **************/
function showPublisher() {
  if (!$filterPublisher) return;

  $filterPublisher.innerHTML = '<option value="">All Publishers</option>';

  const publishers = [
    ...new Set(
      allCharacters
        .map((hero) => hero.biography.publisher)
        .filter((publisher) => publisher && publisher !== "-")
    ),
  ].sort();

  publishers.forEach((publisher) => {
    const option = document.createElement("option");
    option.value = publisher;
    option.textContent = publisher;
    $filterPublisher.appendChild(option);
  });
}

/****************** FILTER FUNCTION ********************/
function filterHeroes() {
  const searchTerm = $searchInput ? $searchInput.value.toLowerCase().trim() : "";
  const gender = $filterGender ? $filterGender.value : "";
  const alignment = $filterAlignment ? $filterAlignment.value : "";
  const publisher = $filterPublisher ? $filterPublisher.value : "";
  const sortOrder = document.getElementById("filter-sort")?.value || "a-z";

  filteredHeroes = allCharacters.filter((hero) => {
    const matchesSearch = hero.name.toLowerCase().includes(searchTerm);
    const matchesGender = gender === "" || hero.appearance.gender === gender;
    const matchesAlignment =
      alignment === "" || hero.biography.alignment === alignment;
    const matchesPublisher =
      publisher === "" || hero.biography.publisher === publisher;

    return (
      matchesSearch &&
      matchesGender &&
      matchesAlignment &&
      matchesPublisher
    );
  });
  const hasActiveFilters =
    searchTerm !== "" ||
    gender !== "" ||
    alignment !== "" ||
    publisher !== "";

  // Mostramos u ocultamos el botón según corresponda
  if ($btnClear) {
    $btnClear.style.display = hasActiveFilters ? "inline-block" : "none";
  }

  filteredHeroes.sort((a, b) => {
  if (sortOrder === "a-z") return a.name.localeCompare(b.name);
  if (sortOrder === "z-a") return b.name.localeCompare(a.name);
  return 0;
  }); 

  currentPage = 1;
  displayHeroes();
}

/*********** CLEAR FILTERS *************/
function clearFilters() {
  if ($searchInput) $searchInput.value = "";
  if ($filterGender) $filterGender.value = "";
  if ($filterAlignment) $filterAlignment.value = "";
  if ($filterPublisher) $filterPublisher.value = "";

  filteredHeroes = [...allCharacters];
  
  if ($btnClear) {
    $btnClear.style.display = "none";
  }

  currentPage = 1;
  displayHeroes();
}

/****************** MODAL FUNCTIONS ********************/
function openHeroModal(heroId) {
  const hero = allCharacters.find((item) => item.id === heroId);
  if (!hero) return;

  $modalContent.innerHTML = `
    <div class="flex flex-col items-center text-center gap-4">
      <img src="${hero.images.md}" alt="${hero.name}" class="w-40 h-40 object-cover rounded-full border-4 border-[var(--color-accent)] shadow-lg" />
      <h2 class="text-2xl font-bold style="color: [var(--color-accent)]">${hero.name}</h2>
      
      <div class="w-full text-left bg-slate-800 p-4 rounded-xl space-y-2 text-sm text-slate-200">
        <p><strong>Full Name:</strong> ${hero.biography.fullName || "Unknown"}</p>
        <p><strong>Publisher:</strong> ${hero.biography.publisher || "N/A"}</p>
        <p><strong>Alignment:</strong> ${hero.biography.alignment}</p>
        <p><strong>Place of Birth:</strong> ${hero.biography.placeOfBirth || "Unknown"}</p>
        <p><strong>Occupation:</strong> ${hero.work.occupation || "N/A"}</p>
        <p><strong>Height:</strong> ${hero.appearance.height ? hero.appearance.height.join(" / ") : "N/A"}</p>
        <p><strong>Weight:</strong> ${hero.appearance.weight ? hero.appearance.weight.join(" / ") : "N/A"}</p>
        <p><strong>Affiliations:</strong> ${hero.connections.groupAffiliation || "N/A"}</p>
      </div>

      <!-- Powerstats -->
      <div class="w-full bg-slate-800 p-4 rounded-xl text-left">
        <h3 class="font-bold mb-2 text-[var(--color-accent)]">Powerstats</h3>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <p>🧠 Intelligence: ${hero.powerstats.intelligence}</p>
          <p>🏋️ Strength: ${hero.powerstats.strength}</p>
          <p>⚡ Speed: ${hero.powerstats.speed}</p>
          <p>🛡️ Durability: ${hero.powerstats.durability}</p>
          <p>💥 Power: ${hero.powerstats.power}</p>
          <p>⚔️ Combat: ${hero.powerstats.combat}</p>
        </div>
      </div>
    </div>
  `;

  if ($modal) $modal.classList.remove("hidden");
}

function closeModal() {
  if ($modal) $modal.classList.add("hidden");
}

/****************** THEME TOGGLE ********************/
function toggleTheme() {
  document.body.classList.toggle("light-theme");

  const isLight = document.body.classList.contains("light-theme");
  const $themeIcon = document.getElementById("theme-icon");

  // Animar el switch deslizable y cambiar el ícono
  if ($themeIcon) {
    if (isLight) {
      $themeIcon.style.transform = "translateX(32px)"; // Desplaza el círculo a la derecha
      $themeIcon.textContent = "☀️";                  // Cambia el ícono a Sol
    } else {
      $themeIcon.style.transform = "translateX(0px)";  // Vuelve a la izquierda
      $themeIcon.textContent = "🌙";                  // Cambia el ícono a Luna
    }
  }

  // Actualizar el color de Vanta
  if (vantaEffect) {
    vantaEffect.setOptions({
      color: isLight ? 0xffffff : 0x450d79
    });
  }

  // Guardar preferencia
  localStorage.setItem("theme", isLight ? "light" : "dark");
}

// Cargar preferencia guardada al iniciar
function loadSavedTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    
    const $themeIcon = document.getElementById("theme-icon");
    if ($themeIcon) {
      $themeIcon.style.transform = "translateX(32px)";
      $themeIcon.textContent = "☀️";
    }

    if (vantaEffect) {
      vantaEffect.setOptions({ color: 0xffffff });
    }
  }
}



// Cargar preferencia guardada al iniciar
function loadSavedTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    if ($btnTheme) $btnTheme.textContent = "🌙 Noche";
  }
}


/****************** EVENT LISTENERS ********************/

// Pagination Events
if ($buttonNext) {
  $buttonNext.addEventListener("click", () => {
    currentPage++;
    displayHeroes();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if ($buttonPreview) {
  $buttonPreview.addEventListener("click", () => {
    currentPage--;
    displayHeroes();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Search Event (Debounce)
let debounceTimer;
if ($searchInput) {
  $searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(filterHeroes, 500);
  });
}

// Filter Events
if ($filterGender) $filterGender.addEventListener("change", filterHeroes);
if ($filterAlignment) $filterAlignment.addEventListener("change", filterHeroes);
if ($filterPublisher) $filterPublisher.addEventListener("change", filterHeroes);
if ($filterSort) $filterSort.addEventListener("change", filterHeroes);

// Clear Filters Event
if ($btnClear) {
  $btnClear.addEventListener("click", clearFilters);
}

// Modal Close Events
if ($closeModal) {
  $closeModal.addEventListener("click", closeModal);
}

if ($modal) {
  $modal.addEventListener("click", (event) => {
    if (event.target === $modal) closeModal();
  });
}

/****************** INITIALIZATION ********************/
if ($btnTheme) {
  $btnTheme.addEventListener("click", toggleTheme);
}


/****************** VANTA BACKGROUND ********************/
function initVantaBackground() {
  if (window.VANTA && document.getElementById("vanta-background")) {
    window.VANTA.NET({
      el: "#vanta-background", 
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: 1.0,
      scaleMobile: 1.0,
      color: 0x450d79,        // Puntos/líneas en violeta 
      backgroundColor: 0x0,   // Transparente / 0 para que no tape el fondo del body
      points: 12.0,
      maxDistance: 22.0,
      spacing: 16.0
    });
  }
}


// Asegúrate de llamarla abajo de todo:
initVantaBackground();

// Llamar al cargar la página
loadSavedTheme();

loadCharacters();