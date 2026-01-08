// tired student js. works though.

const EVENTS = [
  { id: "e1", title: "Manar: Public Art Night", date: "2026-01-18", time: "7:00 PM", location: "Abu Dhabi", price: 35, tag: "Art", image: "images/manar.jpg" },
  { id: "e2", title: "Formula 1 Abu Dhabi", date: "2026-02-02", time: "5:30 PM", location: "Yas Island", price: 50, tag: "Music", image: "images/formula1.jpg" },
  { id: "e3", title: "Adipec", date: "2026-02-10", time: "6:00 PM", location: "NYUAD", price: 0, tag: "Tech", image: "images/adipec.jpg" },
  { id: "e4", title: "Food Fest Weekend", date: "2026-02-20", time: "4:00 PM", location: "Corniche", price: 25, tag: "Food", image: "images/foodfest.jpg" },
  { id: "e5", title: "Qasr Al Hosn", date: "2026-03-01", time: "3:00 PM", location: "Al Maryah", price: 15, tag: "Pop-up", image: "images/qasralhosn.jpg" },
  { id: "e6", title: "Saadiyat Nights", date: "2026-03-07", time: "8:00 PM", location: "Warehouse 421", price: 40, tag: "Film", image: "images/saadiyatnights.jpg" }
];


function money(aed){
  return (aed === 0) ? "Free" : `AED ${aed}`;
}

function qs(sel){ return document.querySelector(sel); }
function qsa(sel){ return document.querySelectorAll(sel); }

function setActiveNav(){
  const path = location.pathname.split("/").pop();
  qsa(".nav-links a").forEach(a => {
    if(a.getAttribute("href") === path) a.style.background = "rgba(255,255,255,.7)";
  });
}

function setupHamburger(){
  const btn = qs("#hamburgerBtn");
  const menu = qs("#mobileMenu");
  if(!btn || !menu) return;

  btn.addEventListener("click", () => {
    const open = menu.style.display === "block";
    menu.style.display = open ? "none" : "block";
  });
}

function renderEvents(containerId){
  const wrap = qs(containerId);
  if(!wrap) return;

  wrap.innerHTML = EVENTS.map(ev => `
  <article class="card event-card">
    <img class="event-img" src="${ev.image}" alt="${ev.title}">
    
    <div class="row" style="margin-top:12px;">
      <span class="tag">${ev.tag}</span>
      <span class="tag">${money(ev.price)}</span>
    </div>

    <h3>${ev.title}</h3>
    <p class="meta">${ev.date} • ${ev.time} • ${ev.location}</p>

    <div class="row">
      <a class="pill" href="details.html?id=${ev.id}">View details</a>
      <a class="pill" href="tickets.html?id=${ev.id}">Book</a>
    </div>
  </article>
`).join("");

}

function getEventFromUrl(){
  const url = new URL(location.href);
  const id = url.searchParams.get("id");
  return EVENTS.find(e => e.id === id) || EVENTS[0];
}

function fillDetailsPage(){
  const title = qs("#eventTitle");
  if(!title) return;

  const ev = getEventFromUrl();
  qs("#eventTitle").textContent = ev.title;
  qs("#eventMeta").textContent = `${ev.date} • ${ev.time} • ${ev.location}`;
  qs("#eventPrice").textContent = money(ev.price);
  qs("#eventTag").textContent = ev.tag;

  const toTickets = qs("#toTickets");
  if(toTickets) toTickets.href = `tickets.html?id=${ev.id}`;
}

function fillTicketsPage(){
  const heading = qs("#ticketsHeading");
  if(!heading) return;

  const ev = getEventFromUrl();
  heading.textContent = `Tickets — ${ev.title}`;

  const base = ev.price;

  const typeSel = qs("#ticketType");
  const qtySel  = qs("#ticketQty");
  const totalEl = qs("#totalPrice");

  function calc(){
    let mul = 1;
    const type = typeSel.value;
    if(type === "vip") mul = 1.6;
    if(type === "student") mul = 0.7;

    const qty = parseInt(qtySel.value, 10);
    const total = Math.max(0, Math.round((base * mul) * qty));
    totalEl.textContent = (base === 0) ? "Free" : `AED ${total}`;
  }

  typeSel.addEventListener("change", calc);
  qtySel.addEventListener("change", calc);
  calc();
}

function fillBookingsEventHiddenFields(){
  // if bookings page exists, set eventId + eventName from the URL id (if present)
  const form = qs("#bookingForm");
  if(!form) return;

  const url = new URL(location.href);
  const id = url.searchParams.get("id");
  if(!id) return;

  const ev = EVENTS.find(e => e.id === id);
  if(!ev) return;

  const eventIdEl = qs("#eventId");
  const eventNameEl = qs("#eventName");
  if(eventIdEl) eventIdEl.value = ev.id;
  if(eventNameEl) eventNameEl.value = ev.title;
}

function saveBooking(form){
  const data = Object.fromEntries(new FormData(form).entries());

  const bookings = JSON.parse(localStorage.getItem("bookings") || "[]");
  bookings.unshift({
    id: "b" + Date.now(),
    eventId: data.eventId,
    eventName: data.eventName,
    name: data.name,
    email: data.email,
    ticketType: data.ticketType,
    qty: data.ticketQty,
    createdAt: new Date().toLocaleString()
  });

  localStorage.setItem("bookings", JSON.stringify(bookings));
}

function setupBookingForm(){
  const form = qs("#bookingForm");
  if(!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = qs("#name").value.trim();
    const email = qs("#email").value.trim();
    if(!name || !email || !email.includes("@")){
      alert("pls put a real name + email. i beg.");
      return;
    }

    saveBooking(form);
    window.location.href = "bookings.html?new=1";
  });
}

function renderBookings(){
  const list = qs("#bookingsList");
  if(!list) return;

  const bookings = JSON.parse(localStorage.getItem("bookings") || "[]");

  if(bookings.length === 0){
    list.innerHTML = `<div class="notice">No bookings yet. Go to Events and book something.</div>`;
    return;
  }

  list.innerHTML = bookings.map(b => `
    <div class="card">
      <div class="row">
        <span class="tag">${b.ticketType.toUpperCase()}</span>
        <span class="tag">x${b.qty}</span>
      </div>
      <h3>${b.eventName}</h3>
      <p class="meta">${b.name} • ${b.email}</p>
      <p class="meta">Booked: ${b.createdAt}</p>
    </div>
  `).join("");
}

function showNewBookingToast(){
  const url = new URL(location.href);
  if(url.searchParams.get("new") !== "1") return;
  const toast = qs("#newBookingToast");
  if(!toast) return;
  toast.style.display = "block";
}

document.addEventListener("DOMContentLoaded", () => {
  setActiveNav();
  setupHamburger();

  renderEvents("#eventsGrid");
  renderEvents("#featuredGrid");

  fillDetailsPage();
  fillTicketsPage();

  fillBookingsEventHiddenFields();
  setupBookingForm();
  renderBookings();
  showNewBookingToast();
});
