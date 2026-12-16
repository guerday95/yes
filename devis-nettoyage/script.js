const form = document.querySelector("#quote-form");
const homeTypeInput = document.querySelector("#home-type");
const surfaceInput = document.querySelector("#surface");
const estimatePrice = document.querySelector("#estimate-price");
const estimateNote = document.querySelector("#estimate-note");
const whatsappButton = document.querySelector("#whatsapp-button");
const formMessage = document.querySelector("#form-message");

const businessWhatsAppNumber = "";
const demoRates = {
  base: 35,
  perSquareMeter: 1.1,
  houseMultiplier: 1.15,
  frequencyMultipliers: {
    ponctuel: 1,
    mensuel: 0.95,
    hebdomadaire: 0.85,
  },
};

const extraPrices = {
  vitres: 12,
  four: 15,
  refrigerateur: 10,
};

function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getQuote() {
  const surface = Number(surfaceInput.value);
  if (!Number.isFinite(surface) || surface < 20 || surface > 300) {
    return null;
  }

  const frequency = form.querySelector('input[name="frequency"]:checked').value;
  const propertyMultiplier = homeTypeInput.value === "maison" ? demoRates.houseMultiplier : 1;
  const extrasTotal = [...form.querySelectorAll('input[name="extra"]:checked')]
    .reduce((total, option) => total + extraPrices[option.value], 0);
  const subtotal = (demoRates.base + surface * demoRates.perSquareMeter) *
    propertyMultiplier *
    demoRates.frequencyMultipliers[frequency] +
    extrasTotal;

  return {
    low: Math.round(subtotal * 0.9 / 5) * 5,
    high: Math.round(subtotal * 1.1 / 5) * 5,
    surface,
    frequency,
    extras: [...form.querySelectorAll('input[name="extra"]:checked')]
      .map((option) => option.dataset.label),
  };
}

function updateEstimate() {
  const quote = getQuote();
  formMessage.textContent = "";

  if (!quote) {
    estimatePrice.textContent = "Surface invalide";
    estimateNote.textContent = "Saisissez une surface comprise entre 20 et 300 m².";
    whatsappButton.disabled = true;
    return;
  }

  estimatePrice.textContent = `${formatPrice(quote.low)} – ${formatPrice(quote.high)}`;
  estimateNote.textContent = "Tarif final à confirmer avec le professionnel.";
  whatsappButton.disabled = false;
}

form.addEventListener("input", updateEstimate);
form.addEventListener("change", updateEstimate);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const quote = getQuote();
  if (!quote) {
    updateEstimate();
    surfaceInput.focus();
    return;
  }

  if (!businessWhatsAppNumber) {
    formMessage.textContent = "Démo prête : le numéro WhatsApp de l’entreprise reste à configurer.";
    return;
  }

  if (!/^\d{8,15}$/.test(businessWhatsAppNumber)) {
    formMessage.textContent = "Le numéro WhatsApp doit être au format international, en chiffres seulement.";
    return;
  }

  const homeType = homeTypeInput.options[homeTypeInput.selectedIndex].text;
  const frequency = form.querySelector('input[name="frequency"]:checked').parentElement.querySelector("strong").textContent;
  const message = [
    "Bonjour, je souhaite un devis de nettoyage :",
    `Logement : ${homeType}`,
    `Surface : ${quote.surface} m²`,
    `Fréquence : ${frequency}`,
    `Options : ${quote.extras.length ? quote.extras.join(", ") : "aucune"}`,
    `Estimation affichée : ${formatPrice(quote.low)} – ${formatPrice(quote.high)}`,
  ].join("\n");

  window.open(
    `https://wa.me/${businessWhatsAppNumber}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer",
  );
  formMessage.textContent = "WhatsApp s’ouvre avec votre demande. Vérifiez le message puis envoyez-le à l’entreprise.";
});

updateEstimate();
