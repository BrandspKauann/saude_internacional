const ageOptions = [
  '<option value="">Selecione a idade</option>',
  ...Array.from({ length: 101 }, (_, age) =>
    '<option value="' + age + '">' + age + (age === 1 ? ' ano' : ' anos') + '</option>'
  ),
  '<option value="100+">100+ anos</option>',
].join("");

export function createParticipantsFields(form) {
  const container = form.querySelector("[data-quote-participants]");
  const audience = form.elements.namedItem("cotacao_para");

  container.innerHTML = [
    '<fieldset class="quote-age-panel"><legend>Idade dos participantes</legend>',
    '<div class="quote-age-rows"></div>',
    '<button class="quote-age-add" type="button">+ Adicionar participante</button>',
    '<input type="hidden" name="idades_participantes"></fieldset>',
    '<label class="quote-employee-panel" hidden>Quantidade de funcionários',
    '<select name="quantidade_funcionarios" required disabled>',
    '<option value="">Selecione a faixa</option>',
    '<option value="1 a 10">1 a 10</option>',
    '<option value="10 a 50">10 a 50</option>',
    '<option value="50 a 100">50 a 100</option>',
    '<option value="100 a 200">100 a 200</option>',
    '<option value="200+">200 ou mais</option>',
    '</select></label>',
  ].join("");

  const panel = container.querySelector(".quote-age-panel");
  const rows = container.querySelector(".quote-age-rows");
  const add = container.querySelector(".quote-age-add");
  const employeePanel = container.querySelector(".quote-employee-panel");
  const employees = form.elements.namedItem("quantidade_funcionarios");
  const ages = form.elements.namedItem("idades_participantes");

  function sync() {
    const company = audience.value === "Para equipe ou empresa" || audience.value === "Para equipe/empresa";
    panel.hidden = company;
    panel.disabled = company;
    employeePanel.hidden = !company;
    employees.disabled = !company;
    ages.value = [...rows.querySelectorAll("select")].map((select) => select.value).filter(Boolean).join(", ");
  }

  function labelRows() {
    [...rows.children].forEach((row, index) => {
      const title = index ? "Participante " + (index + 1) : "Titular";
      row.querySelector("span").textContent = title;
      row.querySelector("select").setAttribute("aria-label", index ? "Idade do participante " + (index + 1) : "Idade do titular");
      row.querySelector("button")?.setAttribute("aria-label", "Remover participante " + (index + 1));
    });
  }

  function addRow({ removable = false, focus = false } = {}) {
    const row = document.createElement("div");
    row.className = "quote-age-row";
    row.innerHTML = '<span></span><select required>' + ageOptions + '</select>' +
      (removable ? '<button class="quote-age-remove" type="button">Remover</button>' : '');
    const select = row.querySelector("select");
    select.addEventListener("change", sync);
    row.querySelector("button")?.addEventListener("click", () => {
      const next = row.nextElementSibling?.querySelector("select");
      row.remove();
      labelRows();
      sync();
      (next || add).focus();
    });
    rows.append(row);
    labelRows();
    sync();
    if (focus) select.focus();
  }

  function reset() {
    rows.replaceChildren();
    addRow();
  }

  audience.addEventListener("change", sync);
  form.addEventListener("formdata", ({ formData }) => {
    sync();
    if (panel.matches(":disabled")) formData.delete("idades_participantes");
    else formData.set("idades_participantes", ages.value);
    if (employees.matches(":disabled")) formData.delete("quantidade_funcionarios");
    else formData.set("quantidade_funcionarios", employees.value);
  });
  add.addEventListener("click", () => addRow({ removable: true, focus: true }));
  reset();
  return { sync, reset };
}

export function participantSummary(data) {
  const employees = data.get("quantidade_funcionarios");
  return employees
    ? ["Quantidade de funcionários", employees]
    : ["Idades dos participantes", data.get("idades_participantes") || ""];
}
