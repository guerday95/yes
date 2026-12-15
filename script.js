const serviceOptions = [...document.querySelectorAll(".service-option")];
const dateList = document.querySelector("#date-list");
const timeList = document.querySelector("#time-list");
const dateLabel = document.querySelector("#selected-date-label");
const summaryService = document.querySelector("#summary-service");
const summaryPrice = document.querySelector("#summary-price");
const bookingForm = document.querySelector("#booking-form");
const formMessage = document.querySelector("#form-message");
const clearDemoBookingButton = document.querySelector("#clear-demo-booking");

const availableTimes = ["09:30", "10:00", "10:30", "11:30", "14:00", "14:30", "15:30", "16:00", "17:00", "18:00"];
const demoBookingStorageKey = "atelier-n7-demo-booking";
const salonWhatsAppNumber = "33699478925";
let demoBooking = JSON.parse(localStorage.getItem(demoBookingStorageKey) || "null");
let selectedService = serviceOptions[0];
let selectedDate = null;
let selectedTime = null;

function formatPrice(price) {
  return `${price} €`;
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateFromKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function getAvailableTimes(date) {
  const weekday = date.getDay();
  if (weekday === 0 || weekday === 1) return [];

  const now = new Date();
  return availableTimes.filter((time) => {
    if (demoBooking && demoBooking.date === getDateKey(date) && demoBooking.time === time) return false;
    const [hours, minutes] = time.split(":").map(Number);
    const slot = new Date(date);
    slot.setHours(hours, minutes, 0, 0);
    return slot > now;
  });
}

function renderDates() {
  dateList.replaceChildren();
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  let renderedDates = 0;
  for (let offset = 0; offset < 14 && renderedDates < 6; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    if (getAvailableTimes(date).length === 0) continue;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "date-option";
    button.setAttribute("aria-pressed", "false");
    button.dataset.date = date.toISOString();

    const weekday = document.createElement("span");
    weekday.textContent = new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(date).replace(".", "");
    const day = document.createElement("span");
    day.textContent = new Intl.DateTimeFormat("fr-FR", { day: "numeric" }).format(date);
    button.append(weekday, day);
    button.addEventListener("click", () => selectDate(date, button));
    dateList.append(button);

    if (renderedDates === 0) selectDate(date, button);
    renderedDates += 1;
  }
}

function selectDate(date, button) {
  selectedDate = date;
  selectedTime = null;
  dateList.querySelectorAll(".date-option").forEach((option) => {
    const isSelected = option === button;
    option.classList.toggle("is-selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  });
  dateLabel.textContent = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  renderTimes();
}

function renderTimes() {
  timeList.replaceChildren();
  selectedTime = null;
  const times = getAvailableTimes(selectedDate);
  if (times.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-times";
    message.textContent = "Aucun créneau disponible. Choisissez un autre jour.";
    timeList.append(message);
    return;
  }

  times.forEach((time) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "time-option";
    button.textContent = time;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      selectedTime = time;
      timeList.querySelectorAll(".time-option").forEach((option) => {
        const isSelected = option === button;
        option.classList.toggle("is-selected", isSelected);
        option.setAttribute("aria-pressed", String(isSelected));
      });
      formMessage.textContent = "";
    });
    timeList.append(button);
  });
}

serviceOptions.forEach((option) => {
  option.addEventListener("click", () => {
    selectedService = option;
    serviceOptions.forEach((service) => {
      const isSelected = service === option;
      service.classList.toggle("is-selected", isSelected);
      service.setAttribute("aria-pressed", String(isSelected));
    });
    summaryService.textContent = option.dataset.service;
    summaryPrice.textContent = formatPrice(option.dataset.price);
    formMessage.textContent = "";
  });
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  if (!selectedDate || !selectedTime) {
    formMessage.textContent = "Choisissez une date et un horaire avant de continuer.";
    return;
  }

  const formData = new FormData(bookingForm);
  const name = formData.get("name").trim();
  const phone = formData.get("phone").trim();
  const date = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(selectedDate);

  if (salonWhatsAppNumber && !/^\d{8,15}$/.test(salonWhatsAppNumber)) {
    formMessage.textContent = "Le numéro WhatsApp doit contenir 8 à 15 chiffres, avec l’indicatif pays et sans + ni espaces.";
    return;
  }

  demoBooking = {
    service: selectedService.dataset.service,
    date: getDateKey(selectedDate),
    time: selectedTime,
  };
  localStorage.setItem(demoBookingStorageKey, JSON.stringify(demoBooking));
  if (salonWhatsAppNumber) {
    const message = [
      "Bonjour, je souhaite demander un rendez-vous :",
      `Prestation : ${demoBooking.service}`,
      `Date : ${date}`,
      `Heure : ${selectedTime}`,
      `Nom : ${name}`,
      `Téléphone : ${phone}`,
    ].join("\n");
    const whatsappUrl = `https://wa.me/${salonWhatsAppNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    formMessage.textContent = "WhatsApp s’ouvre avec votre demande. Vérifiez le récapitulatif puis envoyez-le pour contacter le salon.";
  } else {
    formMessage.textContent = `Merci ${name} ! Réservation de test enregistrée dans ce navigateur pour ${demoBooking.service}, le ${date} à ${selectedTime}. Aucun salon n’a reçu la demande.`;
  }
  clearDemoBookingButton.hidden = false;
  renderTimes();
});

clearDemoBookingButton.addEventListener("click", () => {
  localStorage.removeItem(demoBookingStorageKey);
  demoBooking = null;
  formMessage.textContent = "La réservation de test a été effacée.";
  clearDemoBookingButton.hidden = true;
  renderDates();
});

renderDates();

if (demoBooking) {
  const date = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(getDateFromKey(demoBooking.date));
  formMessage.textContent = `Réservation de test conservée dans ce navigateur : ${demoBooking.service}, le ${date} à ${demoBooking.time}. Aucun salon n’a reçu la demande.`;
  clearDemoBookingButton.hidden = false;
}

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Impossible d’activer le mode hors ligne :", error);
  });
}
