import {
  diagnosticQuestions,
  evaluateDiagnostic,
  getShareableAnswers
} from "/assets/diagnostic-engine.js";
import { createQuoteSubmitter } from "/assets/quote-submission.js?v=ux-20261215";
import { createParticipantsFields, participantSummary } from "/assets/quote-participants.js?v=2";

const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const mobilePanel = document.querySelector("[data-mobile-panel]");
const menuIcon = document.querySelector(".menu-icon path");
const quoteModal = document.querySelector("[data-quote-modal]");
const quoteForm = document.querySelector("[data-quote-form]");
const quoteOpeners = document.querySelectorAll("[data-quote-open]");
const quoteClosers = document.querySelectorAll("[data-quote-close]");
const diagnosticMain = quoteModal.querySelector(".diagnostic-main");
const diagnosticIntro = quoteModal.querySelector("[data-diagnostic-intro]");
const diagnosticStart = quoteModal.querySelector("[data-diagnostic-start]");
const quoteProgress = quoteModal.querySelector("[data-quote-progress]");
const quoteStepLabel = quoteModal.querySelector("[data-step-label]");
const quoteStepName = quoteModal.querySelector("[data-step-name]");
const quoteProgressCount = quoteModal.querySelector("[data-progress-count]");
const stageIndicators = [...quoteModal.querySelectorAll("[data-stage-indicator]")];
const questionScreen = quoteForm.querySelector("[data-diagnostic-question]");
const questionTitle = quoteForm.querySelector("[data-question-title]");
const questionHelp = quoteForm.querySelector("[data-question-help]");
const questionOptions = quoteForm.querySelector("[data-question-options]");
const questionBack = quoteForm.querySelector("[data-question-back]");
const resultScreen = quoteForm.querySelector("[data-diagnostic-result]");
const resultTag = quoteForm.querySelector("[data-result-tag]");
const resultTitle = quoteForm.querySelector("[data-result-title]");
const resultDescription = quoteForm.querySelector("[data-result-description]");
const resultLayers = quoteForm.querySelector("[data-result-layers]");
const resultReasonsSection = quoteForm.querySelector("[data-reasons-section]");
const resultReasons = quoteForm.querySelector("[data-result-reasons]");
const resultAlerts = quoteForm.querySelector("[data-result-alerts]");
const resultRestart = quoteForm.querySelector("[data-diagnostic-restart]");
const resultCta = quoteForm.querySelector("[data-result-cta]");
const contactScreen = quoteForm.querySelector("[data-diagnostic-contact]");
const contactFields = contactScreen.querySelector("[data-diagnostic-contact-fields]");
const quoteSubmitButton = contactScreen.querySelector("button[type='submit']");
const quoteResultField = quoteForm.elements.namedItem("resultado_diagnostico");
const quoteAnswersField = quoteForm.elements.namedItem("respostas_diagnostico");
const contactBack = quoteForm.querySelector("[data-contact-back]");
const resultSummary = quoteForm.querySelector("[data-result-summary]");
const submitQuote = createQuoteSubmitter("cotacao_saude_internacional");
const quoteParticipants = createParticipantsFields(quoteForm);

const quoteReceipt = document.querySelector("[data-quote-receipt]");
const quoteWhatsApp = quoteReceipt.querySelector("[data-quote-receipt-whatsapp]");

quoteReceipt.querySelector("[data-quote-receipt-close]").addEventListener("click", () => {
  if (typeof quoteReceipt.close === "function") quoteReceipt.close();
  else quoteReceipt.removeAttribute("open");
});

const showQuoteReceipt = (message) => {
  quoteWhatsApp.href = "https://wa.me/5511938020789?text=" + encodeURIComponent(message);
  if (typeof quoteReceipt.showModal === "function") quoteReceipt.showModal();
  else quoteReceipt.setAttribute("open", "");
};

const showQuoteError = (error) => {
  const messages = {
    incomplete_diagnostic: "Confira as respostas do diagnóstico e a idade dos participantes ou a quantidade de funcionários antes de enviar.",
    invalid_contact: "Confira o e-mail e o número de WhatsApp, incluindo o DDD, e envie novamente.",
    rate_limited: "Aguarde alguns instantes antes de tentar enviar novamente.",
    temporarily_unavailable: "O formulário está indisponível no momento. Seus dados continuam preenchidos. Tente novamente em instantes."
  };
  alert(Object.hasOwn(messages, error?.cause) ? messages[error.cause] : "Não foi possível enviar sua cotação. Seus dados continuam preenchidos para tentar novamente.");
};

let questionIndex = -1;
let answers = Array(diagnosticQuestions.length).fill(null);
let diagnosticResult = null;
let answerAdvanceTimer = null;
let quoteSubmitting = false;

const pushDataLayer = (payload) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
};

const setMenu = (open) => {
  mobilePanel.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  menuIcon.setAttribute("d", open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16");
};

menuButton.addEventListener("click", () => {
  setMenu(!mobilePanel.classList.contains("open"));
});

mobilePanel.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

const onScroll = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 16);
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("visible", entry.isIntersecting);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const scrollDiagnosticTop = () => {
  diagnosticMain.scrollTo({ top: 0, behavior: "smooth" });
};

const setStage = (activeStage) => {
  const stageOrder = ["profile", "result", "contact"];
  const activeIndex = stageOrder.indexOf(activeStage);
  stageIndicators.forEach((indicator) => {
    const indicatorIndex = stageOrder.indexOf(indicator.dataset.stageIndicator);
    indicator.classList.toggle("active", indicatorIndex === activeIndex);
    indicator.classList.toggle("completed", indicatorIndex < activeIndex);
  });
};

const setScreen = (screen) => {
  questionScreen.hidden = screen !== "question";
  resultScreen.hidden = screen !== "result";
  const contactOpen = screen === "contact";
  contactScreen.hidden = !contactOpen;
  contactFields.disabled = !contactOpen;
  quoteSubmitButton.disabled = !contactOpen || quoteSubmitting;
};

const showIntro = () => {
  window.clearTimeout(answerAdvanceTimer);
  answerAdvanceTimer = null;
  questionIndex = -1;
  answers = Array(diagnosticQuestions.length).fill(null);
  diagnosticResult = null;
  quoteForm.reset();
  quoteResultField.value = "";
  quoteAnswersField.value = "";
  quoteParticipants.reset();
  diagnosticIntro.hidden = false;
  quoteProgress.hidden = true;
  quoteForm.hidden = true;
  setScreen(null);
  setStage("profile");
  scrollDiagnosticTop();
};

const renderQuestion = () => {
  const question = diagnosticQuestions[questionIndex];
  const progress = Math.round(((questionIndex + 1) / diagnosticQuestions.length) * 100);
  diagnosticIntro.hidden = true;
  quoteForm.hidden = false;
  quoteProgress.hidden = false;
  setScreen("question");
  setStage("profile");
  quoteProgress.style.setProperty("--diagnostic-progress", `${progress}%`);
  quoteStepLabel.textContent = `Pergunta ${questionIndex + 1} de ${diagnosticQuestions.length}`;
  quoteStepName.textContent = "Seu perfil";
  quoteProgressCount.textContent = `${progress}%`;
  questionTitle.textContent = question.title;
  questionHelp.textContent = question.help;
  questionOptions.replaceChildren();

  question.options.forEach((option, optionIndex) => {
    const choice = document.createElement("button");
    const index = document.createElement("span");
    const copy = document.createElement("span");
    const label = document.createElement("strong");
    const indicator = document.createElement("span");
    choice.type = "button";
    choice.className = "diagnostic-choice";
    choice.dataset.answerIndex = String(optionIndex);
    choice.setAttribute("aria-pressed", String(answers[questionIndex] === optionIndex));
    choice.classList.toggle("selected", answers[questionIndex] === optionIndex);
    index.className = "diagnostic-choice-index";
    index.textContent = String.fromCharCode(65 + optionIndex);
    copy.className = "diagnostic-choice-copy";
    label.textContent = option.label;
    indicator.className = "diagnostic-choice-check";
    indicator.setAttribute("aria-hidden", "true");
    copy.append(label);
    choice.append(index, copy, indicator);
    choice.addEventListener("click", () => selectAnswer(optionIndex));
    questionOptions.append(choice);
  });

  scrollDiagnosticTop();
  window.setTimeout(() => questionOptions.querySelector("button")?.focus({ preventScroll: true }), 80);
};

const selectAnswer = (optionIndex) => {
  window.clearTimeout(answerAdvanceTimer);
  globalThis.dispatchEvent?.(new Event('hirayama:step'));
  answers[questionIndex] = optionIndex;
  questionOptions.querySelectorAll(".diagnostic-choice").forEach((choice) => {
    const selected = Number(choice.dataset.answerIndex) === optionIndex;
    choice.classList.toggle("selected", selected);
    choice.setAttribute("aria-pressed", String(selected));
  });

  pushDataLayer({
    event: "diagnostic_step_complete",
    form_id: "cotacao_saude_internacional",
    step_index: questionIndex + 1,
    total_steps: diagnosticQuestions.length,
    service: "saude_internacional"
  });

  answerAdvanceTimer = window.setTimeout(() => {
    if (questionIndex === diagnosticQuestions.length - 1) {
      showResult();
      return;
    }
    questionIndex += 1;
    renderQuestion();
  }, 220);
};

const renderLayers = (layers) => {
  resultLayers.replaceChildren();
  resultLayers.hidden = layers.length === 0;
  layers.forEach((layer) => {
    const item = document.createElement("div");
    const title = document.createElement("strong");
    const text = document.createElement("span");
    item.className = "diagnostic-layer";
    title.textContent = layer.title;
    text.textContent = layer.text;
    item.append(title, text);
    resultLayers.append(item);
  });
};

const renderReasons = (reasons) => {
  resultReasons.replaceChildren();
  resultReasonsSection.hidden = reasons.length === 0;
  reasons.forEach((reason) => {
    const item = document.createElement("li");
    item.textContent = reason;
    resultReasons.append(item);
  });
};

const renderAlerts = (alerts) => {
  resultAlerts.replaceChildren();
  alerts.forEach((alert) => {
    const item = document.createElement("div");
    const title = document.createElement("strong");
    const text = document.createElement("span");
    item.className = "diagnostic-alert";
    title.textContent = alert.title;
    text.textContent = alert.text;
    item.append(title, text);
    resultAlerts.append(item);
  });
};

const showResult = ({ track = true } = {}) => {
  if (!diagnosticResult) diagnosticResult = evaluateDiagnostic(answers);
  resultTag.textContent = diagnosticResult.tag;
  resultTitle.textContent = diagnosticResult.title;
  resultDescription.textContent = diagnosticResult.description;
  resultSummary.textContent = diagnosticResult.tag;
  resultCta.textContent = diagnosticResult.cta;
  renderLayers(diagnosticResult.layers);
  renderReasons(diagnosticResult.reasons);
  renderAlerts(diagnosticResult.alerts);
  diagnosticIntro.hidden = true;
  quoteForm.hidden = false;
  quoteProgress.hidden = false;
  setScreen("result");
  setStage("result");
  quoteProgress.style.setProperty("--diagnostic-progress", "100%");
  quoteStepLabel.textContent = "Seu resultado";
  quoteStepName.textContent = "Leitura do perfil";
  quoteProgressCount.textContent = "100%";
  scrollDiagnosticTop();

  if (track) {
    pushDataLayer({
      event: "diagnostic_result",
      form_id: "cotacao_saude_internacional",
      diagnostic_profile: diagnosticResult.key,
      service: "saude_internacional"
    });
  }
};

const prepareDiagnosticContact = () => {
  if (!diagnosticResult || answers.some((answer, index) => !diagnosticQuestions[index].options[answer])) {
    showQuoteError({ cause: "incomplete_diagnostic" });
    return false;
  }
  quoteResultField.value = diagnosticResult.key;
  quoteAnswersField.value = getShareableAnswers(answers)
    .map(({ question, answer }) => question + ": " + answer).join("\n");
  return true;
};

const showContact = () => {
  if (!prepareDiagnosticContact()) return;
  setScreen("contact");
  quoteParticipants.sync();
  setStage("contact");
  quoteProgress.style.setProperty("--diagnostic-progress", "100%");
  quoteStepLabel.textContent = "Etapa final";
  quoteStepName.textContent = "Dados para cotação";
  quoteProgressCount.textContent = "100%";
  scrollDiagnosticTop();
  window.setTimeout(() => contactScreen.querySelector("input")?.focus({ preventScroll: true }), 80);
};

const startDiagnostic = () => {
  questionIndex = 0;
  renderQuestion();
  pushDataLayer({
    event: "begin_diagnostic",
    form_id: "cotacao_saude_internacional",
    total_steps: diagnosticQuestions.length,
    service: "saude_internacional"
  });
};

const setQuoteModal = (open) => {
  quoteModal.classList.toggle("open", open);
  quoteModal.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("quote-open", open);
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    showIntro();
    window.setTimeout(() => diagnosticStart.focus({ preventScroll: true }), 80);
  } else {
    window.clearTimeout(answerAdvanceTimer);
    answerAdvanceTimer = null;
  }
};

diagnosticStart.addEventListener("click", startDiagnostic);

questionBack.addEventListener("click", () => {
  window.clearTimeout(answerAdvanceTimer);
  if (questionIndex <= 0) {
    showIntro();
    return;
  }
  questionIndex -= 1;
  renderQuestion();
});

resultRestart.addEventListener("click", showIntro);
resultCta.addEventListener("click", showContact);
contactBack.addEventListener("click", () => showResult({ track: false }));

quoteOpeners.forEach((opener) => {
  opener.addEventListener("click", (event) => {
    event.preventDefault();
    setMenu(false);
    setQuoteModal(true);
  });
});

quoteClosers.forEach((closer) => {
  closer.addEventListener("click", () => setQuoteModal(false));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && quoteModal.classList.contains("open")) {
    setQuoteModal(false);
    return;
  }
  if (event.key === "Escape" && document.querySelector("[data-direct-quote-modal]")?.classList.contains("open")) {
    setDirectQuoteModal(false);
  }
});

quoteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (quoteSubmitButton.disabled || contactScreen.hidden) return;
  quoteParticipants.sync();
  if (!quoteForm.reportValidity() || !prepareDiagnosticContact()) return;

  const contactData = new FormData(quoteForm);
  const answerSummary = contactData.get("respostas_diagnostico").split("\n");

  const message = [
    "Olá, concluí o diagnóstico e gostaria de solicitar uma cotação.",
    "",
    `Perfil indicado: ${diagnosticResult?.tag || "Não identificado"}`,
    `Leitura: ${diagnosticResult?.title || ""}`,
    diagnosticResult?.reasons.length ? `Por que chegamos aqui: ${diagnosticResult.reasons.join(" | ")}` : "",
    "",
    "Respostas do diagnóstico:",
    ...answerSummary,
    "",
    `Nome: ${contactData.get("nome") || ""}`,
    `E-mail: ${contactData.get("email") || ""}`,
    `WhatsApp: ${contactData.get("whatsapp") || ""}`,
    `Cidade: ${contactData.get("cidade") || ""}`,
    `Cotação para: ${contactData.get("cotacao_para") || ""}`,
    participantSummary(contactData).join(": "),
    `Plano ou seguro atual: ${contactData.get("plano_atual") || ""}`
  ].filter(Boolean).join("\n");

  quoteSubmitting = true;
  quoteSubmitButton.disabled = true;
  quoteSubmitButton.textContent = "Enviando...";

  try {
    await submitQuote(contactData);
  } catch (error) {
    showQuoteError(error);
    return;
  } finally {
    quoteSubmitting = false;
    quoteSubmitButton.disabled = contactScreen.hidden;
    quoteSubmitButton.textContent = "Solicitar cotação";
  }

  setQuoteModal(false);
  showQuoteReceipt(message);
  pushDataLayer({
    event: "generate_lead",
    form_id: "cotacao_saude_internacional",
    form_name: "Cotação Saúde Internacional",
    diagnostic_profile: diagnosticResult?.key || "nao_identificado",
    service: "saude_internacional"
  });
});

const directQuoteModal = document.querySelector("[data-direct-quote-modal]");
const directQuoteForm = directQuoteModal.querySelector("[data-direct-quote-form]");
const submitDirectQuote = createQuoteSubmitter("cotacao_direta_saude_internacional");
const directParticipants = createParticipantsFields(directQuoteForm);
const directQuoteOpeners = document.querySelectorAll("[data-direct-quote-open]");
const directQuoteClosers = directQuoteModal.querySelectorAll("[data-direct-quote-close]");
const directQuoteSteps = [...directQuoteModal.querySelectorAll("[data-direct-quote-step]")];
const directStageIndicators = [...directQuoteModal.querySelectorAll("[data-direct-stage-indicator]")];
const directStepLabel = directQuoteModal.querySelector("[data-direct-step-label]");
const directStepName = directQuoteModal.querySelector("[data-direct-step-name]");
const directProgressCount = directQuoteModal.querySelector("[data-direct-progress-count]");
const directProgressTrack = directQuoteModal.querySelector(".quote-progress");
const directAudienceField = directQuoteModal.querySelector("[data-direct-audience-field]");
const directAudienceOptions = [...directQuoteModal.querySelectorAll("[data-direct-choice]")];
const directSummary = directQuoteModal.querySelector("[data-direct-quote-summary]");
const directNextButtons = [...directQuoteModal.querySelectorAll("[data-direct-next]")];
const directBackButtons = [...directQuoteModal.querySelectorAll("[data-direct-back]")];

let directQuoteStep = 0;
let directAdvanceTimer = null;

const directStepMeta = [
  { label: "Etapa 1 de 4", name: "Composição", stage: "profile" },
  { label: "Etapa 2 de 4", name: "Participantes", stage: "profile" },
  { label: "Etapa 3 de 4", name: "Uso da cobertura", stage: "use" },
  { label: "Etapa 4 de 4", name: "Seus dados", stage: "contact" }
];

const setDirectStage = (stage) => {
  const order = ["profile", "use", "contact"];
  const activeIndex = order.indexOf(stage);
  directStageIndicators.forEach((indicator) => {
    const indicatorIndex = order.indexOf(indicator.dataset.directStageIndicator);
    indicator.classList.toggle("active", indicatorIndex === activeIndex);
    indicator.classList.toggle("completed", indicatorIndex < activeIndex);
  });
};

const directFields = (step) => [...step.querySelectorAll("input, select, textarea")]
  .filter((field) => field.willValidate);

const validateDirectStep = () =>
  directFields(directQuoteSteps[directQuoteStep]).every((field) => field.reportValidity());

const renderDirectSummary = () => {
  directParticipants.sync();
  const data = new FormData(directQuoteForm);
  const items = [
    ["Cotação para", data.get("cotacao_para")],
    participantSummary(data),
    ["Uso principal", data.get("uso_cobertura")]
  ];
  directSummary.replaceChildren();
  items.forEach(([label, value]) => {
    const item = document.createElement("div");
    const title = document.createElement("strong");
    const text = document.createElement("span");
    title.textContent = label;
    text.textContent = value || "Não informado";
    item.append(title, text);
    directSummary.append(item);
  });
};

const showDirectQuoteStep = (step, { track = false, focus = true } = {}) => {
  directQuoteStep = Math.max(0, Math.min(step, directQuoteSteps.length - 1));
  directQuoteSteps.forEach((screen, index) => { screen.hidden = index !== directQuoteStep; });
  const meta = directStepMeta[directQuoteStep];
  const progress = Math.round(((directQuoteStep + 1) / directQuoteSteps.length) * 100);
  directStepLabel.textContent = meta.label;
  directStepName.textContent = meta.name;
  directProgressCount.textContent = `${progress}%`;
  directProgressTrack.style.setProperty("--diagnostic-progress", `${progress}%`);
  setDirectStage(meta.stage);
  if (directQuoteStep === directQuoteSteps.length - 1) renderDirectSummary();
  directQuoteModal.querySelector(".direct-quote-main").scrollTo({ top: 0, behavior: "smooth" });
  if (focus) {
    window.setTimeout(() => directQuoteSteps[directQuoteStep].querySelector("button, input, select, textarea")?.focus({ preventScroll: true }), 80);
  }

  if (track) {
    pushDataLayer({
      event: "direct_quote_step_complete",
      form_id: "cotacao_direta_saude_internacional",
      step_index: directQuoteStep,
      total_steps: directQuoteSteps.length,
      service: "saude_internacional"
    });
  }
};

const resetDirectQuote = () => {
  window.clearTimeout(directAdvanceTimer);
  directAdvanceTimer = null;
  directQuoteForm.reset();
  directAudienceField.value = "";
  directParticipants.reset();
  directAudienceOptions.forEach((option) => option.classList.remove("selected"));
  showDirectQuoteStep(0);
};

const setDirectQuoteModal = (open) => {
  if (open) setQuoteModal(false);
  directQuoteModal.classList.toggle("open", open);
  directQuoteModal.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("quote-open", open);
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    resetDirectQuote();
    pushDataLayer({
      event: "begin_direct_quote",
      form_id: "cotacao_direta_saude_internacional",
      total_steps: directQuoteSteps.length,
      service: "saude_internacional"
    });
  } else {
    window.clearTimeout(directAdvanceTimer);
    directAdvanceTimer = null;
  }
};

directAudienceOptions.forEach((option) => {
  option.addEventListener("click", () => {
    directAudienceField.value = option.dataset.directChoice;
    directParticipants.sync();
    directAudienceOptions.forEach((item) => item.classList.toggle("selected", item === option));
    window.clearTimeout(directAdvanceTimer);
    directAdvanceTimer = window.setTimeout(() => showDirectQuoteStep(1, { track: true }), 220);
  });
});

const advanceDirectQuote = () => {
  if (!directAudienceField.value || !validateDirectStep()) return;
  showDirectQuoteStep(directQuoteStep + 1, { track: true });
};

directNextButtons.forEach((button) => button.addEventListener("click", advanceDirectQuote));

directBackButtons.forEach((button) => {
  button.addEventListener("click", () => showDirectQuoteStep(directQuoteStep - 1));
});

directQuoteOpeners.forEach((opener) => {
  opener.addEventListener("click", (event) => {
    event.preventDefault();
    setMenu(false);
    setDirectQuoteModal(true);
  });
});

directQuoteClosers.forEach((closer) => {
  closer.addEventListener("click", () => setDirectQuoteModal(false));
});

directQuoteForm.noValidate = true;
directQuoteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = directQuoteForm.querySelector("button[type='submit']");
  if (submitButton.disabled) return;
  if (directQuoteStep < directQuoteSteps.length - 1) {
    advanceDirectQuote();
    return;
  }
  if (!directAudienceField.value) {
    showDirectQuoteStep(0);
    return;
  }
  directParticipants.sync();
  const invalidStep = directQuoteSteps.findIndex((step) =>
    directFields(step).some((field) => !field.validity.valid)
  );
  if (invalidStep !== -1) {
    if (invalidStep !== directQuoteStep) showDirectQuoteStep(invalidStep, { focus: false });
    validateDirectStep();
    return;
  }

  const data = new FormData(directQuoteForm);
  const message = [
    "Olá, gostaria de solicitar uma cotação de saúde internacional.",
    "",
    `Cotação para: ${data.get("cotacao_para") || ""}`,
    participantSummary(data).join(": "),
    `Possui plano atual: ${data.get("possui_plano_atual") || ""}`,
    `Plano ou operadora atual: ${data.get("plano_atual") || ""}`,
    `Uso pretendido: ${data.get("uso_cobertura") || ""}`,
    `Frequência de viagens: ${data.get("frequencia_viagens") || ""}`,
    `Prioridade principal: ${data.get("prioridade_principal") || ""}`,
    "",
    `Nome: ${data.get("nome") || ""}`,
    `WhatsApp: ${data.get("whatsapp") || ""}`,
    `E-mail: ${data.get("email") || ""}`
  ].join("\n");
  submitButton.disabled = true;
  submitButton.textContent = "Enviando...";

  try {
    await submitDirectQuote(new FormData(directQuoteForm));
  } catch (error) {
    showQuoteError(error);
    return;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Solicitar minha cotação";
  }

  setDirectQuoteModal(false);
  showQuoteReceipt(message);
  pushDataLayer({
    event: "generate_lead",
    form_id: "cotacao_direta_saude_internacional",
    form_name: "Cotação Direta Saúde Internacional",
    service: "saude_internacional"
  });
});

const openQuoteFromHash = () => {
  if (window.location.hash === "#cotacao") setQuoteModal(true);
  if (window.location.hash === "#solicitar-cotacao") setDirectQuoteModal(true);
};

window.addEventListener("hashchange", openQuoteFromHash);
openQuoteFromHash();
