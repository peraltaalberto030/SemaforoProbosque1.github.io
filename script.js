let datos = [];
let marcador = null;

const delegacion = document.getElementById("delegacion");
const predio = document.getElementById("predio");
const seguridad = document.getElementById("seguridad");
const caminos = document.getElementById("caminos");
const nucleo = document.getElementById("nucleo");
const condicion = document.getElementById("condicion");
const lat = document.getElementById("lat");
const lng = document.getElementById("lng");
const coordX = document.getElementById("coordX");
const coordY = document.getElementById("coordY");
const obs = document.getElementById("obs");
const utmEste = document.getElementById("utm_este");
const utmNorte = document.getElementById("utm_norte");

// MAPA
const limitesEdomex = [
  [18.3, -100.6],
  [20.3, -98.6]
];

const map = L.map('map', {
  maxBounds: limitesEdomex,
  maxBoundsViscosity: 1.0
}).fitBounds(limitesEdomex);

// Etiquetas
map.createPane('labels');
map.getPane('labels').style.zIndex = 650; // por encima de la capa de satélite
map.getPane('labels').style.pointerEvents = 'none'; // no bloquea clics

// Capa satélite
const satelite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles © Esri, Maxar, USGS, OpenStreetMap contributors',
    maxZoom: 20
}).addTo(map);

// Capa de etiquetas
const etiquetas = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Labels © Esri, OpenStreetMap contributors',
    maxZoom: 20,
    pane: 'labels' // opcional, para poner por encima
}).addTo(map);


// Click en mapa
map.on('click', function (e) {

  if (marcador) map.removeLayer(marcador);

  const utm = latLngToUTM14N(e.latlng.lat, e.latlng.lng);

  marcador = L.marker(e.latlng).addTo(map)
    .bindPopup(
      `<strong>UTM 14N – WGS84</strong><br>
       Este: ${utm.este} m<br>
       Norte: ${utm.norte} m`
    )
    .openPopup();

  lat.value = e.latlng.lat;
  lng.value = e.latlng.lng;
  utmEste.value = utm.este;
  utmNorte.value = utm.norte;

  coordX.value = utm.este;
  coordY.value = utm.norte;
});


// Semáforo
function calcularSemaforo(valores) {
  if (valores.includes(1)) return "Rojo";
  if (valores.includes(2)) return "Amarillo";
  return "Verde";
}

// Guardar
document.getElementById("formPredio").addEventListener("submit", function(e) {
  e.preventDefault();
// 🔴 VALIDACIÓN DE COORDENADAS
  if (!lat.value || !lng.value) {
    alert("Debes seleccionar la ubicación del predio en el mapa");
    return; // ⛔ detiene el guardado
  }

  // 🔴 VALIDACIÓN DE CAMPOS BÁSICOS (opcional pero recomendable)
  if (!delegacion.value || !predio.value) {
    alert("Completa los datos del predio y la delegación");
    return;
  }

  const valores = [
    Number(seguridad.value),
    Number(caminos.value),
    Number(nucleo.value),
    Number(condicion.value)
  ];

  const semaforo = calcularSemaforo(valores);

  const registro = {
  delegacion: delegacion.value,
  predio: predio.value,
  seguridad: seguridad.value,
  caminos: caminos.value,
  nucleo: nucleo.value,
  condicion: condicion.value,
  semaforo: semaforo,

  lat: lat.value,
  lng: lng.value,

  utm_este: utmEste.value,
  utm_norte: utmNorte.value,

  observaciones: obs.value
};

  datos.push(registro);

  document.getElementById("resultado").innerHTML =
    `<div class="semaforo" style="color:${semaforo === "Rojo" ? "red" : semaforo === "Amarillo" ? "orange" : "green"}">
     Semáforo: ${semaforo}
     </div>`;

  this.reset();
  // 🧹 LIMPIAR MAPA
if (marcador) {
  map.removeLayer(marcador);
  marcador = null;
}

// 🧹 LIMPIAR COORDENADAS
lat.value = "";
lng.value = "";
});

function mostrarIndicacionSeguridad() {
  const valor = document.getElementById("seguridad").value;
  const div = document.getElementById("indicacion-seguridad");

  if (valor === "3") {
    div.textContent = "Zona segura, sin reportes recientes de incidentes.";
    div.className = "indicacion verde";
  } 
  else if (valor === "2") {
    div.textContent = "Incidentes aislados o percepción de inseguridad.";
    div.className = "indicacion amarillo";
  } 
  else if (valor === "1") {
    div.textContent = "Zona con antecedentes recientes de violencia o acceso restringido.";
    div.className = "indicacion rojo";
  } 
  else {
    div.textContent = "";
    div.className = "indicacion";
  }
}

// Exportar CSV
function exportarCSV() {
  let csv = "Delegacion,Predio,Seguridad,Caminos,Nucleo,Condicion,Semaforo,Lat,Lon,UTM_Este,UTM_Norte,Observaciones\n";

  datos.forEach(d => {
    csv += `${d.delegacion},${d.predio},${d.seguridad},${d.caminos},${d.nucleo},${d.condicion},${d.semaforo},${d.lat},${d.lng},${d.utm_este},${d.utm_norte},"${d.observaciones}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "semaforo_predios.csv";
  a.click();
}


function latLngToUTM14N(lat, lng) {
  const a = 6378137.0;            // WGS84
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const lambda0 = (-99) * Math.PI / 180; // Meridiano central zona 14

  const phi = lat * Math.PI / 180;
  const lambda = lng * Math.PI / 180;

  const e = Math.sqrt(f * (2 - f));
  const N = a / Math.sqrt(1 - Math.pow(e * Math.sin(phi), 2));
  const T = Math.pow(Math.tan(phi), 2);
  const C = Math.pow(e * Math.cos(phi), 2) / (1 - Math.pow(e, 2));
  const A = Math.cos(phi) * (lambda - lambda0);

  const M = a * (
    (1 - Math.pow(e, 2) / 4 - 3 * Math.pow(e, 4) / 64 - 5 * Math.pow(e, 6) / 256) * phi
    - (3 * Math.pow(e, 2) / 8 + 3 * Math.pow(e, 4) / 32 + 45 * Math.pow(e, 6) / 1024) * Math.sin(2 * phi)
    + (15 * Math.pow(e, 4) / 256 + 45 * Math.pow(e, 6) / 1024) * Math.sin(4 * phi)
    - (35 * Math.pow(e, 6) / 3072) * Math.sin(6 * phi)
  );

  const easting = k0 * N * (
    A + (1 - T + C) * Math.pow(A, 3) / 6 +
    (5 - 18 * T + Math.pow(T, 2) + 72 * C - 58 * Math.pow(e, 2)) * Math.pow(A, 5) / 120
  ) + 500000;

  const northing = k0 * (
    M + N * Math.tan(phi) * (
      Math.pow(A, 2) / 2 +
      (5 - T + 9 * C + 4 * Math.pow(C, 2)) * Math.pow(A, 4) / 24 +
      (61 - 58 * T + Math.pow(T, 2) + 600 * C - 330 * Math.pow(e, 2)) * Math.pow(A, 6) / 720
    )
  );

  return {
    zona: "14N",
    este: easting.toFixed(2),
    norte: northing.toFixed(2)
  };
}
