import { supabase } from './Js/supabase.js';

const dateInput = document.getElementById("date");
const hourSelect = document.getElementById("hour");
const minuteSelect = document.getElementById("minute");
const periodSelect = document.getElementById("period");
const guestButtons = document.querySelectorAll(".guest-btn");
const reservationForm = document.getElementById("reservationForm");
const successModal = document.getElementById("successModal");

let selectedGuests = 2;

const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().split("T")[0];

dateInput.min = localDate;

for (let i = 1; i <= 12; i++) {
    const option = document.createElement("option");
    option.value = String(i).padStart(2, "0");
    option.textContent = String(i).padStart(2, "0");
    hourSelect.appendChild(option);
}

guestButtons.forEach(button => {
    button.addEventListener("click", () => {
        guestButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        selectedGuests = Number(button.dataset.guests);
    });
});

const toggle = document.getElementById("menuToggle");
const nav = document.getElementById("navLinks");

if (toggle && nav) {
    toggle.addEventListener("click", () => {
        nav.classList.toggle("show");
        toggle.textContent = nav.classList.contains("show") ? "✕" : "☰";
    });
}

if (nav) {
    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => nav.classList.remove("show"));
    });
}

reservationForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const date = dateInput.value;
    const hour = hourSelect.value;
    const minute = minuteSelect.value;
    const period = periodSelect.value;

    if (!name || !phone || !date || !hour || !minute) {
        return alert("Please complete all required fields.");
    }

    if (date < localDate) {
        return alert("Please select a valid reservation date.");
    }

    if (phone.replace(/\D/g, "").length < 7) {
        return alert("Please enter a valid phone number.");
    }

    const formattedDate = new Date(date + "T12:00:00").toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    const request = {
        id: `TLW-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        name,
        phone,
        date,
        time: `${hour}:${minute} ${period}`,
        guests: selectedGuests === 6 ? "6+" : String(selectedGuests),
        status: "Pending"
    };

    const submitButton = reservationForm.querySelector('[type="submit"]');

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
    }

    try {
        const { error } = await supabase
            .from("reservations")
            .insert([request]);

        if (error) throw error;

        document.getElementById("bookingSummary").innerHTML = `
            <div><strong>Request ID:</strong> ${escapeHTML(request.id)}</div>
            <div><strong>Name:</strong> ${escapeHTML(name)}</div>
            <div><strong>Phone:</strong> ${escapeHTML(phone)}</div>
            <div><strong>Date:</strong> ${escapeHTML(formattedDate)}</div>
            <div><strong>Time:</strong> ${escapeHTML(hour + ":" + minute + " " + period)}</div>
            <div><strong>Guests:</strong> ${escapeHTML(request.guests)}</div>
            <div><strong>Status:</strong>
                <span class="pending-status">Pending admin review</span>
            </div>
        `;

        successModal.classList.add("show");

    } catch (error) {
        console.error("Reservation error:", error);
        alert("Reservation could not be submitted. Please try again.");
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Reservation";
        }
    }
});

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function closeModal() {
    successModal.classList.remove("show");
    reservationForm.reset();

    selectedGuests = 2;

    guestButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.guests === "2");
    });
}

document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("doneBtn").addEventListener("click", closeModal);

successModal.addEventListener("click", event => {
    if (event.target === successModal) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});
