// "Logbog": kompetencekort med progressionsniveauer, godkendelse af kompetencer og refleksion (Logbog for psykologers praksisuddannelse).
import { COMPETENCES, LEVELS, approveCompetence, clearLevel, logbookStatus, setLevel } from "../competences.js";
import { html, mount, fmtDate, today } from "../html.js";
import * as store from "../store.js";
import { confirmDialog, formDialog, options, readForm, toast } from "../ui.js";

const val = (x) => x ?? "";

function supervisorFields(sups, entry = {}) {
  return html`<div class="grid2">
    <label>Supervisor<select name="supId" required>${options(sups, entry.supId, (x) => `${x.name}${x.authId ? ` (${x.authId})` : " – Autorisations-ID mangler"}${x.qualified === false ? " – ikke kvalificeret" : ""}`)}</select></label>
    <label>Dato<input type="date" name="date" value="${val(entry.date || today())}" max="${today()}" required></label></div>`;
}

const save = (a, patch) => store.save("agreement", { ...a, ...patch });

function levelDialog(a, comp, goal, level) {
  const sups = store.all("supervisor");
  const goalText = COMPETENCES.find((c) => c.n === comp).goals[goal];
  if (!sups.length) { toast("Opret først en supervisor under Forløb.", "error"); return Promise.resolve(false); }
  return formDialog(`Niveau ${level} – kompetence ${comp}`, html`
    <p class="small">${goalText}</p><p class="muted small">${LEVELS[level - 1].text}</p>${supervisorFields(sups, a.progress?.[`${comp}.${goal}`]?.[level])}`, {
    submitLabel: "Registrér",
    onSubmit: (form) => {
      const d = readForm(form);
      const sup = store.get(d.supId);
      return save(a, setLevel(a, comp, goal, level, { by: sup.name, authId: sup.authId, supId: sup.id, date: d.date }, today()));
    },
  });
}

export function logbookView(root, ctx) {
  const a = ctx.args[0] && store.get(ctx.args[0]);
  if (a?.kind !== "agreement") { location.hash = "#/aftaler"; return; }
  const st = logbookStatus(a);
  const sups = store.all("supervisor");
  document.title = `Logbog – ${a.title} – Supervisionsregnskab`;
  mount(root, html`
    <p class="no-print"><a href="#/aftaler/${a.id}">← ${a.title}</a></p>
    <div class="page-head"><h1>Logbog</h1>
      <span class="row wrap"><a class="btn ghost" href="#/rapport/logbog/${a.id}">Logbog til udskrift/STPS</a></span></div>
    <section class="card intro">
      <p>For hvert delmål registreres, hvornår supervisor har vurderet dig på niveau 1, 2 og 3. Når alle delmål i en kompetence er på <strong>niveau 3</strong>,
        godkender supervisor hele kompetencen. Logbogen udfyldes løbende i samarbejde med supervisor, og underskrifter påføres i hånden på den udskrevne logbog.</p>
      <ul class="small">${LEVELS.map((l) => html`<li><strong>${l.label}:</strong> ${l.text}</li>`)}</ul>
      <p><strong>${st.goalsAt3}</strong> af ${st.goalsTotal} delmål på niveau 3 · <strong>${st.approvedCount}</strong> af 12 kompetencer godkendt.</p>
      ${sups.some((x) => !x.authId) ? html`<p class="muted small">Supervisorer uden Autorisations-ID kan ikke godkende kompetencer. Tilføj det under <a href="#/forloeb">Forløb</a>.</p>` : ""}
    </section>
    ${st.items.map((c) => html`<section class="card" id="c${c.n}">
      <div class="card-head"><h2>${c.n}. ${c.name}</h2>
        ${c.approved ? html`<span class="pill ok">Godkendt ${fmtDate(c.approved.date)} af ${c.approved.by}</span>`
          : c.complete ? html`<button class="btn primary small" data-approve="${c.n}">Godkend kompetence</button>`
          : html`<span class="pill">${c.atLevel3} / ${c.goals.length} delmål på niveau 3</span>`}</div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Delmål</th>${LEVELS.map((l) => html`<th>${l.label}</th>`)}</tr></thead>
        <tbody>${c.goals.map((g) => html`<tr><td>${g.text}</td>${LEVELS.map((l) => {
          const e = g.p[l.n];
          return html`<td>${e ? html`<small>${e.by}<br>${fmtDate(e.date)}</small><br><button class="btn ghost small" data-clear="${c.n}.${g.i}.${l.n}" aria-label="Fjern niveau ${l.n}">Fjern</button>`
            : html`<button class="btn ghost small" data-set="${c.n}.${g.i}.${l.n}" ${l.n > 1 && !g.p[l.n - 1] ? html`disabled` : ""}>Registrér</button>`}</td>`;
        })}</tr>`)}</tbody></table></div>
      <div class="grid2">
        <label>Refleksion over egen progression, læringsbehov og relevante læringsaktiviteter<textarea rows="3" data-reflect="${c.n}.reflection">${val(a.reflect?.[c.n]?.reflection)}</textarea></label>
        <label>Udviklingsområder til understøttelse af progression<textarea rows="3" data-reflect="${c.n}.development">${val(a.reflect?.[c.n]?.development)}</textarea></label>
      </div>
    </section>`)}`);

  const redo = () => ctx.rerender();
  const fresh = () => store.get(a.id);
  root.querySelectorAll("[data-set]").forEach((b) => (b.onclick = () => {
    const [comp, goal, level] = b.dataset.set.split(".").map(Number);
    levelDialog(fresh(), comp, goal, level).then((ok) => ok && redo());
  }));
  root.querySelectorAll("[data-clear]").forEach((b) => (b.onclick = async () => {
    const [comp, goal, level] = b.dataset.clear.split(".").map(Number);
    const cur = fresh();
    const hasHigher = [1, 2, 3].some((l) => l > level && cur.progress?.[`${comp}.${goal}`]?.[l]);
    const msg = `Fjern niveau ${level}${hasHigher ? " og højere niveauer" : ""} for delmålet?${cur.approved?.[comp] ? " Godkendelsen af kompetencen bortfalder." : ""}`;
    if (await confirmDialog(msg, { ok: "Fjern" })) { await save(cur, clearLevel(cur, comp, goal, level)); redo(); }
  }));
  root.querySelectorAll("[data-approve]").forEach((b) => (b.onclick = () => {
    const comp = +b.dataset.approve;
    if (!sups.length) return toast("Opret først en supervisor under Forløb.", "error");
    formDialog(`Godkend kompetence ${comp}`, html`<p class="small">Supervisor bekræfter at opfylde kvalifikationskravene i § 12, stk. 2: anerkendt som psykolog med praksisuddannelse og mindst tre års erhvervserfaring efter kandidatgraden.</p>${supervisorFields(sups)}`, {
      submitLabel: "Godkend",
      onSubmit: (form) => {
        const d = readForm(form);
        const cur = fresh();
        return save(cur, { approved: approveCompetence(cur, comp, store.get(d.supId), d.date, today()) });
      },
    }).then((ok) => ok && redo());
  }));
  root.querySelectorAll("[data-reflect]").forEach((t) => (t.onchange = async () => {
    const [comp, field] = t.dataset.reflect.split(".");
    const cur = fresh();
    await save(cur, { reflect: { ...(cur.reflect || {}), [comp]: { ...(cur.reflect?.[comp] || {}), [field]: t.value } } });
    toast("Gemt");
  }));
}
