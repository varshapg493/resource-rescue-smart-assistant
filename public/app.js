const $ = (id) => document.getElementById(id);

const modal = $("loginModal");
$("openLogin").addEventListener("click", () => { modal.hidden = false; });
$("closeLogin").addEventListener("click", () => { modal.hidden = true; });
modal.addEventListener("click", (event) => { if (event.target === modal) modal.hidden = true; });

function updateProfile() {
  const user = JSON.parse(localStorage.getItem("rr_demo_user") || "null");
  $("profileName").textContent = user ? user.name : "Guest user";
  $("profileEmail").textContent = user ? user.email : "Welcome";
  $("openLogin").textContent = user ? "Signed in" : "Sign in";
  $("signOutBtn").hidden = !user;
}
updateProfile();

$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = $("email").value.trim();
  const name = email.split("@")[0] || "Community member";
  localStorage.setItem("rr_demo_user", JSON.stringify({ name, email }));
  $("loginMessage").textContent = "Demo sign-in successful on this device.";
  updateProfile();
  setTimeout(() => { modal.hidden = true; $("loginMessage").textContent = ""; }, 900);
});

$("signOutBtn").addEventListener("click", () => {
  localStorage.removeItem("rr_demo_user");
  updateProfile();
});

function updateRequestCount() {
  const requests = JSON.parse(localStorage.getItem("rr_demo_requests") || "[]");
  $("requestCount").textContent = String(requests.length).padStart(2, "0");
}
updateRequestCount();

document.querySelectorAll("[data-category]").forEach((link) => {
  link.addEventListener("click", () => {
    $("category").value = link.dataset.category;
  });
});

$("requestForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const requests = JSON.parse(localStorage.getItem("rr_demo_requests") || "[]");
  requests.push({
    category: $("category").value,
    details: $("details").value.trim(),
    createdAt: new Date().toISOString()
  });
  localStorage.setItem("rr_demo_requests", JSON.stringify(requests));
  if (typeof renderMatches === "function") renderMatches($("category").value, $("details").value);
  $("requestForm").reset();
  $("formMessage").textContent = "Your demo request was saved in this browser.";
  updateRequestCount();
});


// ResourceRescue Smart Assistant: local, rule-based features (no external API).
const categoryRules = [
  { category: "Food support", terms: ["food", "hungry", "hunger", "meal", "groceries", "ration", "rice", "vegetable", "nutrition", "cook"] },
  { category: "Health & care", terms: ["health", "doctor", "medicine", "medical", "hospital", "care", "first aid", "sick", "injury", "clinic"] },
  { category: "Learning", terms: ["learn", "learning", "school", "book", "books", "education", "tuition", "study", "class", "laptop", "course"] },
  { category: "Community help", terms: ["shelter", "housing", "transport", "travel", "volunteer", "community", "elderly", "clean", "clothes", "support"] }
];
const sampleResources = [
  { title: "Community meal & grocery guidance", category: "Food support", description: "Example listing for meal support, ration kits and community kitchens.", tags: ["meal", "groceries", "ration", "food"] },
  { title: "Basic health and care information", category: "Health & care", description: "Example listing for basic care guidance and finding appropriate local services.", tags: ["medical", "doctor", "medicine", "health", "care"] },
  { title: "Learning materials and study support", category: "Learning", description: "Example listing for books, study resources, tutoring and digital learning.", tags: ["books", "school", "study", "tuition", "laptop", "learning"] },
  { title: "Neighbourhood volunteer network", category: "Community help", description: "Example listing for community assistance, essential supplies and volunteer coordination.", tags: ["volunteer", "transport", "shelter", "clothes", "community"] },
  { title: "Essential supplies coordination", category: "Community help", description: "Example listing for connecting people with general household essentials.", tags: ["supplies", "essentials", "support", "help"] }
];

function classifyRequest(text) {
  const normalized = String(text || "").toLowerCase();
  const scored = categoryRules.map(rule => ({
    category: rule.category,
    score: rule.terms.reduce((score, term) => score + (normalized.includes(term) ? 1 : 0), 0)
  })).sort((a, b) => b.score - a.score);
  const category = scored[0].score > 0 ? scored[0].category : "Community help";
  const urgentTerms = ["urgent", "emergency", "immediately", "today", "right now", "critical", "unsafe", "no food", "can't breathe", "bleeding"];
  const highTerms = ["soon", "this week", "asap", "running out", "evicted", "homeless"];
  const urgency = urgentTerms.some(term => normalized.includes(term)) ? "High — review immediately" : highTerms.some(term => normalized.includes(term)) ? "Medium — review soon" : "Standard — normal review";
  return { category, urgency, summary: normalized.length > 180 ? text.trim().slice(0, 177).trim() + "..." : text.trim() };
}

function renderMatches(category, details) {
  const terms = String(details || "").toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 3);
  const matches = sampleResources.map(resource => {
    let score = resource.category === category ? 3 : 0;
    score += resource.tags.reduce((n, tag) => n + (terms.includes(tag) ? 2 : 0), 0);
    return { ...resource, score };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
  const container = $("matchResults");
  container.innerHTML = "";
  matches.forEach(resource => {
    const card = document.createElement("article");
    card.className = "match-card";
    const icon = document.createElement("div"); icon.className = "match-icon"; icon.textContent = "✦";
    const title = document.createElement("strong"); title.textContent = resource.title;
    const desc = document.createElement("p"); desc.textContent = resource.description;
    const tag = document.createElement("span"); tag.className = "match-tag"; tag.textContent = "Suggested • " + resource.category;
    card.append(icon, title, desc, tag); container.appendChild(card);
  });
}

$("analyzeRequest").addEventListener("click", () => {
  const details = $("details").value.trim();
  if (!details) {
    $("analysisResult").hidden = false;
    $("analysisResult").textContent = "Please describe what support you need first. Then I can suggest a category and urgency.";
    return;
  }
  const result = classifyRequest(details);
  $("category").value = result.category;
  const box = $("analysisResult"); box.hidden = false; box.textContent = "";
  const heading = document.createElement("strong"); heading.textContent = "Smart analysis result";
  const categoryLine = document.createElement("div"); categoryLine.textContent = "Suggested category: " + result.category;
  const urgencyLine = document.createElement("div"); urgencyLine.textContent = "Suggested urgency: " + result.urgency;
  const note = document.createElement("div"); note.className = "analysis-actions"; note.textContent = "The category has been selected for you. Please review the suggestion before submitting. Urgency is a keyword-based suggestion, not an emergency assessment.";
  box.append(heading, categoryLine, urgencyLine, note);
  renderMatches(result.category, details);
});

const chatPanel = $("chatPanel");
$("chatLauncher").addEventListener("click", () => { chatPanel.hidden = !chatPanel.hidden; if (!chatPanel.hidden) $("chatInput").focus(); });
$("closeChat").addEventListener("click", () => { chatPanel.hidden = true; });
function addChatMessage(text, who) {
  const bubble = document.createElement("div"); bubble.className = "chat-bubble " + who; bubble.textContent = text;
  $("chatMessages").appendChild(bubble); $("chatMessages").scrollTop = $("chatMessages").scrollHeight;
}
function rescueBotReply(message) {
  const text = message.toLowerCase();
  if (/hello|hi\b|hey|good morning/.test(text)) return "Hello! I'm here to help. Tell me what kind of support you are looking for — food, health and care, learning, or community help.";
  if (/food|meal|hungry|ration|grocery/.test(text)) return "For food support, choose “Food support” in the request form. Mention the type of food or essentials needed, approximate quantity, and when you need them. I can also suggest a food-support category match.";
  if (/health|doctor|medicine|medical|hospital|sick/.test(text)) return "For health-related support, choose “Health & care” and describe the non-sensitive assistance you need. For a medical emergency, contact your local emergency number or go to the nearest emergency department — this demo cannot provide medical care.";
  if (/book|learn|school|study|tuition|education|laptop/.test(text)) return "For books, tutoring, school supplies or digital learning, choose “Learning”. Include the subject, age/grade if relevant, and the type of material needed.";
  if (/shelter|house|transport|volunteer|clothes|community/.test(text)) return "For shelter, transport, clothing or general neighbourhood assistance, choose “Community help”. Explain your location at a broad area level and the type of support needed. Avoid posting private information.";
  if (/urgent|emergency|danger|unsafe|immediately/.test(text)) return "If someone is in immediate danger or needs urgent medical help, contact local emergency services now. ResourceRescue is a demo and does not monitor requests in real time. You can still submit a request for non-emergency community support.";
  if (/request|submit|how do i|how to/.test(text)) return "To make a request, go to “Make a request”, describe what you need, and select “Analyze my request”. Review the suggested category and urgency, then submit. Demo requests are saved only in this browser.";
  if (/match|matching|donat/.test(text)) return "The Smart Matching section suggests example resource categories based on the request you describe. These are sample listings, not verified live donor offers. Real donor matching would need shared server-side data.";
  return "I can help with food support, health and care, learning, community help, submitting requests, and understanding suggested matches. Try describing what you need in a few words.";
}
$("chatForm").addEventListener("submit", (event) => {
  event.preventDefault(); const input = $("chatInput"); const message = input.value.trim(); if (!message) return;
  addChatMessage(message, "user"); input.value = "";
  window.setTimeout(() => addChatMessage(rescueBotReply(message), "bot"), 180);
});

