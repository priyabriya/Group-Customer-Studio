const STORAGE_KEY = "bench-bolt-browser-preview-v1";
const seed = [
  {id: 1, rider: "Cedar", bike: "city", problem: "Rear brake rubs once per wheel turn.", day: "Friday", status: "Pending review", followUp: true},
  {id: 2, rider: "Maple", bike: "road", problem: "The chain skips when I climb.", day: "", status: "Accepted", followUp: false},
  {id: 3, rider: "Elm", bike: "other", problem: "The front basket rattles on bumps.", day: "", status: "Completed", followUp: false}
];
const transitions = {"Pending review": ["Accepted", "Declined"], Accepted: ["Completed"], Declined: [], Completed: []};
const nextStep = {
  "Pending review": "The shop reviews the problem before agreeing to a repair.",
  Accepted: "The shop will take the job. Timing still needs to be arranged.",
  Declined: "The shop has closed this inquiry without taking the job.",
  Completed: "The repair is complete. This inquiry is closed."
};
let tickets = loadTickets();
const queue = document.querySelector("#queue");
const count = document.querySelector("#queue-count");
const statusMessage = document.querySelector("#queue-status");
const form = document.querySelector("#intake-form");
const formError = document.querySelector("#form-error");

function loadTickets() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : structuredClone(seed);
  } catch {
    return structuredClone(seed);
  }
}

function saveTickets() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

function announce(message) {
  statusMessage.textContent = message;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function(char) {
    return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"}[char];
  });
}

function card(ticket) {
  const statusClass = ticket.status.toLowerCase().replaceAll(" ", "-");
  const choices = transitions[ticket.status].map(function(status) {
    return '<button class="mini-button" data-action="status" data-id="' + ticket.id + '" data-status="' + status + '">' + status + '</button>';
  }).join("");
  const followUp = ticket.followUp ? '<span class="flag">Needs follow-up</span>' : '<span class="ticket-meta">No follow-up flag</span>';
  const followUpButton = ticket.status === "Pending review"
    ? '<button class="mini-button" data-action="follow-up" data-id="' + ticket.id + '">' + (ticket.followUp ? "Clear flag" : "Flag follow-up") + '</button>'
    : "";
  return '<article class="ticket">' +
    '<div class="ticket-top"><span class="ticket-id">BB-' + String(ticket.id).padStart(3, "0") + ' · ' + escapeHtml(ticket.bike).toUpperCase() + '</span><span class="status status-' + statusClass + '">' + escapeHtml(ticket.status) + '</span></div>' +
    '<h3>' + escapeHtml(ticket.problem) + '</h3>' +
    '<p class="ticket-meta">Rider label · ' + escapeHtml(ticket.rider) + ' · Preferred day · ' + escapeHtml(ticket.day || "Unspecified") + ' (request only)</p>' +
    '<p class="ticket-problem">' + escapeHtml(nextStep[ticket.status]) + '</p>' +
    '<div class="ticket-footer"><div>' + followUp + '</div><div class="ticket-actions">' + followUpButton + choices + '</div></div>' +
    '</article>';
}

function render() {
  count.textContent = tickets.length;
  queue.innerHTML = tickets.length ? tickets.map(card).join("") : "<p>Your queue is clear. Add the first inquiry.</p>";
}

form.addEventListener("submit", function(event) {
  event.preventDefault();
  const data = new FormData(form);
  const rider = data.get("rider").trim();
  const bike = data.get("bike");
  const problem = data.get("problem").trim();
  const day = data.get("day").trim();
  if (!rider || !bike || !problem) {
    formError.textContent = "Add a rider label, bike type, and problem first.";
    return;
  }
  if (problem.length > 240 || day.length > 40) {
    formError.textContent = "Keep the problem under 240 characters and the day under 40.";
    return;
  }
  const id = tickets.reduce(function(highest, ticket) { return Math.max(highest, ticket.id); }, 0) + 1;
  tickets.unshift({id: id, rider: rider, bike: bike, problem: problem, day: day, status: "Pending review", followUp: false});
  saveTickets();
  form.reset();
  formError.textContent = "";
  render();
  announce("Inquiry BB-" + String(id).padStart(3, "0") + " added as Pending review.");
  document.querySelector(".queue-panel").scrollIntoView({behavior: "smooth", block: "start"});
});

queue.addEventListener("click", function(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const ticket = tickets.find(function(item) { return item.id === Number(button.dataset.id); });
  if (!ticket) return;
  if (button.dataset.action === "follow-up") {
    if (ticket.status !== "Pending review") return;
    ticket.followUp = !ticket.followUp;
    announce("Follow-up flag " + (ticket.followUp ? "set" : "cleared") + " for BB-" + String(ticket.id).padStart(3, "0") + ".");
  } else if (button.dataset.action === "status") {
    const next = button.dataset.status;
    if (!transitions[ticket.status].includes(next)) return;
    ticket.status = next;
    announce("BB-" + String(ticket.id).padStart(3, "0") + " moved to " + next + ".");
  }
  saveTickets();
  render();
});

document.querySelector("#reset-demo").addEventListener("click", function() {
  tickets = structuredClone(seed);
  saveTickets();
  render();
  announce("Sample tickets restored.");
});

render();
