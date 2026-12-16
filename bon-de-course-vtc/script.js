const form = document.querySelector("#ride-form");
const pickupInput = document.querySelector("#pickup");
const destinationInput = document.querySelector("#destination");
const dateInput = document.querySelector("#ride-date");
const timeInput = document.querySelector("#ride-time");
const distanceInput = document.querySelector("#distance");
const passengersInput = document.querySelector("#passengers");
const estimatePrice = document.querySelector("#estimate-price");
const estimateNote = document.querySelector("#estimate-note");
const whatsappButton = document.querySelector("#whatsapp-button");
const printButton = document.querySelector("#print-button");
const formMessage = document.querySelector("#form-message");

const businessWhatsAppNumber = "33699478925";
const demoRates = {
  base: 18,
  perKilometer: 2.05,
  vehicleMultipliers: {
    berline: 1,
    van: 1.28,
    premium: 1.45,
  },
};

const extraPrices = {
  attente: 12,
  bagages: 8,
  aeroport: 15,
};

function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getRide() {
  const distance = Number(distanceInput.value);
  if (!Number.isFinite(distance) || distance < 1 || distance > 500) return null;

  const vehicle = form.querySelector('input[name="vehicle"]:checked').value;
  const extrasTotal = [...form.querySelectorAll('input[name="extra"]:checked')]
    .reduce((total, option) => total + extraPrices[option.value], 0);
  const subtotal = (demoRates.base + distance * demoRates.perKilometer) *
    demoRates.vehicleMultipliers[vehicle] +
    extrasTotal;

  return {
    low: Math.round(subtotal * 0.95 / 5) * 5,
    high: Math.round(subtotal * 1.05 / 5) * 5,
    distance,
    vehicle,
    extras: [...form.querySelectorAll('input[name="extra"]:checked')]
      .map((option) => option.dataset.label),
  };
}

function updateEstimate() {
  const ride = getRide();
  formMessage.textContent = "";

  if (!ride) {
    estimatePrice.textContent = "Distance invalide";
    estimateNote.textContent = "Saisissez une distance comprise entre 1 et 500 km.";
    whatsappButton.disabled = true;
    return;
  }

  estimatePrice.textContent = `${formatPrice(ride.low)} – ${formatPrice(ride.high)}`;
  estimateNote.textContent = "Prix indicatif à confirmer selon le trajet réel.";
  whatsappButton.disabled = false;
}

function setMinimumDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  dateInput.min = `${year}-${month}-${day}`;
  if (!dateInput.value) dateInput.value = dateInput.min;
  if (!timeInput.value) timeInput.value = "09:00";
}

form.addEventListener("input", updateEstimate);
form.addEventListener("change", updateEstimate);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const ride = getRide();
  if (!ride) {
    updateEstimate();
    distanceInput.focus();
    return;
  }

  if (!pickupInput.value.trim() || !destinationInput.value.trim() || !dateInput.value || !timeInput.value) {
    formMessage.textContent = "Complétez les lieux, la date et l’heure avant d’envoyer la demande.";
    return;
  }

  if (!businessWhatsAppNumber) {
    formMessage.textContent = "Démo prête : configurez le numéro WhatsApp de la société pour activer l’envoi.";
    return;
  }

  if (!/^\d{8,15}$/.test(businessWhatsAppNumber)) {
    formMessage.textContent = "Le numéro WhatsApp doit être au format international, en chiffres seulement.";
    return;
  }

  const vehicleLabel = form.querySelector('input[name="vehicle"]:checked').parentElement.querySelector("strong").textContent;
  const dateLabel = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${dateInput.value}T12:00:00`));
  const message = [
    "Bonjour, je souhaite réserver une course VTC :",
    `Prise en charge : ${pickupInput.value.trim()}`,
    `Destination : ${destinationInput.value.trim()}`,
    `Date : ${dateLabel}`,
    `Heure : ${timeInput.value}`,
    `Distance estimée : ${ride.distance} km`,
    `Passagers : ${passengersInput.value}`,
    `Véhicule : ${vehicleLabel}`,
    `Options : ${ride.extras.length ? ride.extras.join(", ") : "aucune"}`,
    `Estimation : ${formatPrice(ride.low)} – ${formatPrice(ride.high)}`,
  ].join("\n");

  window.open(
    `https://wa.me/${businessWhatsAppNumber}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer",
  );
  formMessage.textContent = "WhatsApp s’ouvre avec votre demande. Vérifiez le récapitulatif puis envoyez-le.";
});

printButton.addEventListener("click", () => window.print());

setMinimumDate();
updateEstimate();
