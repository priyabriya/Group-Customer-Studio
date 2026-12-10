const STORAGE_KEY = "bench-bolt-browser-preview-v1";
const SESSION_KEY = "bench-bolt-session-v1";
const ACCOUNTS_KEY = "bench-bolt-customer-accounts-v1";
const seed = [
  {id: 1, rider: "Cedar", bike: "city", problem: "Rear brake rubs once per wheel turn.", day: "Friday", status: "Pending review", followUp: true, owner: "sample"},
  {id: 2, rider: "Maple", bike: "road", problem: "The chain skips when I climb.", day: "", status: "Accepted", followUp: false, owner: "sample"},
  {id: 3, rider: "Elm", bike: "other", problem: "The front basket rattles on bumps.", day: "", status: "Completed", followUp: false, owner: "sample"}
];
const transitions = {"Pending review": ["Accepted", "Declined"], Accepted: ["Completed"], Declined: [], Completed: []};
const nextStep = {"Pending review": "The shop is reviewing this request.", Accepted: "The shop accepted this request. Timing still needs to be arranged.", Declined: "The shop closed this inquiry without taking the job.", Completed: "The repair is complete. This inquiry is closed."};
const view = document.querySelector("main")?.dataset.view || "customer";
let tickets = loadTickets();
let accounts = loadAccounts();
let currentUser = loadSession();
const queue = document.querySelector("#queue");
const count = document.querySelector("#queue-count");
const statusMessage = document.querySelector("#queue-status");
const authForm = document.querySelector("#auth-form");
const authError = document.querySelector("#auth-error");
const registerForm = document.querySelector("#register-form");
const registerError = document.querySelector("#register-error");
const intakeForm = document.querySelector("#intake-form");
const ticketFields = document.querySelector("#ticket-fields");
const formError = document.querySelector("#form-error");

function loadTickets() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(saved) ? saved : structuredClone(seed); }
  catch { return structuredClone(seed); }
}
function loadSession() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null; } catch { return null; } }
function loadAccounts() { try { const saved = JSON.parse(localStorage.getItem(ACCOUNTS_KEY)); return Array.isArray(saved) ? saved : []; } catch { return []; } }
function saveTickets() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets)); }
function saveAccounts() { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); }
function announce(message) { if (statusMessage) statusMessage.textContent = message; }
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"}[char])); }
function visibleTickets() { return view === "admin" ? (currentUser?.role === "admin" ? tickets : []) : tickets.filter(ticket => currentUser && currentUser.role === "customer" && ticket.owner === currentUser.username); }
function card(ticket) {
  const statusClass = ticket.status.toLowerCase().replaceAll(" ", "-");
  const choices = view === "admin" ? transitions[ticket.status].map(status => `<button class="mini-button" data-action="status" data-id="${ticket.id}" data-status="${status}">${status}</button>`).join("") : "";
  const followUp = ticket.followUp ? '<span class="flag">Needs follow-up</span>' : '<span class="ticket-meta">No follow-up flag</span>';
  const followUpButton = view === "admin" && ticket.status === "Pending review" ? `<button class="mini-button" data-action="follow-up" data-id="${ticket.id}">${ticket.followUp ? "Clear flag" : "Flag follow-up"}</button>` : "";
  return `<article class="ticket"><div class="ticket-top"><span class="ticket-id">BB-${String(ticket.id).padStart(3, "0")} · ${escapeHtml(ticket.bike).toUpperCase()}</span><span class="status status-${statusClass}">${escapeHtml(ticket.status)}</span></div><h3>${escapeHtml(ticket.problem)}</h3><p class="ticket-meta">Rider label · ${escapeHtml(ticket.rider)} · Preferred day · ${escapeHtml(ticket.day || "Unspecified")} (request only)</p><p class="ticket-problem">${escapeHtml(nextStep[ticket.status])}</p><div class="ticket-footer"><div>${followUp}</div><div class="ticket-actions">${followUpButton}${choices}</div></div></article>`;
}
function render() {
  const list = visibleTickets();
  if (count) count.textContent = list.length;
  if (queue) queue.innerHTML = list.length ? list.map(card).join("") : `<p>${view === "admin" ? (currentUser?.role === "admin" ? "No tickets yet." : "Log in as the coordinator to see tickets.") : currentUser ? "You have not sent a request yet." : "Log in to see your requests."}</p>`;
}
function updateAccountUI() {
  const accountBar = document.querySelector("#account-bar");
  const accountName = document.querySelector("#account-name");
  const register = document.querySelector("#register-form");
  if (!authForm) return;
  const loggedIn = view === "admin" ? currentUser?.role === "admin" : currentUser?.role === "customer";
  authForm.hidden = Boolean(loggedIn);
  if (register) register.hidden = Boolean(loggedIn);
  if (ticketFields) ticketFields.disabled = !loggedIn;
  if (accountBar) accountBar.hidden = !loggedIn;
  if (accountName) accountName.textContent = loggedIn ? currentUser.username : "";
  render();
}

registerForm?.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(registerForm);
  const username = String(data.get("username") || "").trim();
  const password = String(data.get("password") || "");
  if (!username) { registerError.textContent = "Choose a username first."; return; }
  if (password.length < 12) { registerError.textContent = "Your password must be at least 12 characters."; return; }
  if (accounts.some(account => account.username.toLowerCase() === username.toLowerCase())) { registerError.textContent = "That account already exists. Log in below instead."; return; }
  accounts.push({username, password});
  saveAccounts(); registerForm.reset(); registerError.textContent = "Account created. You can log in below.";
});

authForm?.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(authForm);
  const username = String(data.get("username") || "").trim();
  const password = String(data.get("password") || "");
  if (!username || !password) { authError.textContent = "Enter both a username and password."; return; }
  if (view === "admin" && (username !== "admin" || password !== "admin")) { authError.textContent = "Coordinator login is admin / admin for this prototype."; return; }
  if (view === "customer") {
    const account = accounts.find(item => item.username.toLowerCase() === username.toLowerCase());
    if (!account) { authError.textContent = "Create a customer account first, then log in."; return; }
    if (account.password !== password) { authError.textContent = "That password does not match this account."; return; }
  }
  currentUser = {username, role: view === "admin" ? "admin" : "customer"};
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
  authForm.reset(); authError.textContent = ""; updateAccountUI();
  announce(view === "admin" ? "Coordinator view unlocked." : "You are signed in. Your ticket form is ready.");
});
document.querySelector("#logout")?.addEventListener("click", () => { currentUser = null; sessionStorage.removeItem(SESSION_KEY); updateAccountUI(); announce("You are logged out. Sign in to submit a ticket."); });

intakeForm?.addEventListener("submit", event => {
  event.preventDefault();
  if (!currentUser) { formError.textContent = "Log in before submitting a ticket."; return; }
  const data = new FormData(intakeForm);
  const rider = String(data.get("rider") || "").trim(), bike = data.get("bike"), problem = String(data.get("problem") || "").trim(), day = String(data.get("day") || "").trim();
  if (!rider || !bike || !problem) { formError.textContent = "Add a rider label, bike type, and problem first."; return; }
  if (problem.length > 240 || day.length > 40) { formError.textContent = "Keep the problem under 240 characters and the day under 40."; return; }
  const id = tickets.reduce((highest, ticket) => Math.max(highest, ticket.id), 0) + 1;
  tickets.unshift({id, rider, bike, problem, day, status: "Pending review", followUp: false, owner: currentUser.username});
  saveTickets(); intakeForm.reset(); formError.textContent = ""; render(); announce(`Inquiry BB-${String(id).padStart(3, "0")} added as Pending review.`);
  document.querySelector(".queue-panel")?.scrollIntoView({behavior: "smooth", block: "start"});
});

queue?.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button || view !== "admin") return;
  const ticket = tickets.find(item => item.id === Number(button.dataset.id));
  if (!ticket) return;
  if (button.dataset.action === "follow-up" && ticket.status === "Pending review") ticket.followUp = !ticket.followUp;
  if (button.dataset.action === "status" && transitions[ticket.status].includes(button.dataset.status)) ticket.status = button.dataset.status;
  saveTickets(); render(); announce(`BB-${String(ticket.id).padStart(3, "0")} updated.`);
});

updateAccountUI();
if (view === "admin" && !currentUser) render();

