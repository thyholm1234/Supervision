// Printable reports for signature. Generated entirely in the browser from decrypted data.
import { html, mount, fmtDate, fmtNum, today } from "../html.js";
import { COMPETENCES, LEVELS, logbookStatus } from "../competences.js";
import { ACTIVITIES, TARGETS, agreementStatus, confrontation, convertedHours, evaluate, inRange, learningBreakdown, PPU, RULES, supervision, therapy, workDuration } from "../rules.js";
import * as store from "../store.js";
import { sectionsFor, TEMPLATES } from "../templates.js";
import { agreementPeriod, SCHEMES } from "./agreements.js";
import { fmtBytes } from "./attachments.js";
import { courseLabel } from "./setup.js";

// ------------------------------------------------------------------ chooser

export function reportsView(root) {
  const s = store.snapshot();
  const p = s.profile;
  const missing = ["name", "birthdate", "address"].filter((k) => !p[k]);
  const therapists = [...new Set(s.therapy.map((x) => x.therapist))];
  mount(root, html`
    <h1>Rapporter</h1>
    ${missing.length ? html`<div class="card notice">Dine personoplysninger (navn, fødselsdato, adresse) mangler – de skal fremgå af dokumentationen.
      <a href="#/profil">Udfyld under Profil</a>.</div>` : ""}
    <form class="card stack" id="f-rep">
      <h2>Lav rapport</h2>
      <div class="grid3">
        <label class="span2">Rapport<select name="type" required>
          <option value="samlet">Samlet opgørelse (alle krav)</option>
          ${s.agreement.length ? html`<optgroup label="Uddannelsesaftaler – til underskrift">
            ${s.agreement.map((a) => html`<option value="aftale/${a.id}">Aftale: ${a.title}</option>
              ${a.scheme === "ppu" ? html`<option value="uddannelsesprogram/${a.id}">Uddannelsesprogram: ${a.title}</option>
                <option value="logbog/${a.id}">Logbog til STPS: ${a.title}</option>` : ""}
              <option value="uddannelsesforloeb/${a.id}">Forløbsrapport: ${a.title}</option>`)}</optgroup>` : ""}
          <optgroup label="Supervisionsforløb – til underskrift af supervisor">
            ${s.course.map((c) => html`<option value="forloeb/${c.id}">${courseLabel(c)}</option>`)}</optgroup>
          <optgroup label="Arbejdsforhold – til underskrift af arbejdsgiver">
            ${s.workplace.map((w) => html`<option value="arbejde/${w.id}">${w.name}</option>`)}</optgroup>
          ${therapists.length ? html`<optgroup label="Egenterapi – til underskrift af terapeut">
            ${therapists.map((t) => html`<option value="egenterapi/${encodeURIComponent(t)}">${t}</option>`)}</optgroup>` : ""}
        </select></label>
        <label class="check self-end"><input type="checkbox" name="detail" checked> Medtag liste over enkeltregistreringer</label>
        <label>Fra dato <small class="muted">(valgfri)</small><input type="date" name="from"></label>
        <label>Til dato <small class="muted">(valgfri)</small><input type="date" name="to"></label>
        <label class="check self-end"><input type="checkbox" name="topics"> Medtag emner/noter</label>
      </div>
      <div><button class="btn primary">Vis rapport</button></div>
      <p class="muted small">Rapporten åbnes som en printvenlig side. Vælg <em>Udskriv → Gem som PDF</em> for at gemme eller sende den.
        Rapporterne dannes lokalt i din browser – intet sendes til serveren.</p>
    </form>
    <section class="card"><h2>Om dokumentationen</h2>
      <p>Ved ansøgning efter overgangsordningen anvendes Sundhedsstyrelsens standardiserede uddannelsesskema (bilag 2, pkt. 6).
      Rapporterne her samler de tal, skemaet efterspørger, så de nemt kan overføres og underskrives:</p>
      <ul>
        <li><strong>Uddannelsesaftale:</strong> selve aftalen (start, forventet slut, uddannelsesansvarlig, praksissted, plan for supervision og
          læringsaktiviteter) til underskrift af psykolog, uddannelsesansvarlig og arbejdsgiver (BEK 247/2026, § 4).</li>
        <li><strong>Uddannelsesprogram og logbog</strong> (ny praksisuddannelse): programmet efter skabelonens pkt. 1–3 og logbogen med STPS-blanketter pr. praksissted,
          oversigt over godkendte kompetencer, registrering af læringsaktiviteter og kompetencekort.</li>
        <li><strong>Forløbsrapport:</strong> opgørelse over et uddannelsesforløb – arbejdstid, konfrontation, supervision, statussamtaler,
          læringsaktiviteter og bilagsfortegnelse – til underskrift af den uddannelsesansvarlige (§ 6, stk. 4 og § 11, stk. 3).</li>
        <li><strong>Supervisionsforløb:</strong> supervisors navn, uddannelsesniveau, arbejdserfaring og arbejdsplads, tilknyttet arbejdsforhold,
          intern/ekstern, timer fordelt på individuel og gruppe (faktisk og omregnet) og dateret underskrift fra supervisor (pkt. 6.3).</li>
        <li><strong>Arbejdsforhold:</strong> arbejdssted og adresse, perioder, timer pr. uge, fravær over 8 uger, konfrontationstimer fordelt på
          udredning/intervention og individer/grupper/organisationer samt dateret underskrift fra arbejdsgiver (pkt. 6.2).</li>
        <li><strong>Egenterapi:</strong> terapeutens navn og autorisation, timer fordelt på individuel og gruppe samt terapeutens underskrift (pkt. 6.4).</li>
      </ul></section>`);
  const form = root.querySelector("#f-rep");
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = new FormData(form);
    const q = new URLSearchParams();
    for (const k of ["from", "to"]) if (f.get(k)) q.set(k, f.get(k));
    if (f.get("topics")) q.set("topics", "1");
    if (!f.get("detail")) q.set("detail", "0");
    location.hash = `#/rapport/${f.get("type")}${q.toString() ? `?${q}` : ""}`;
  });
}

// ------------------------------------------------------------------ building blocks

function applicant(p) {
  return html`<table class="kv"><tbody>
    <tr><th>Navn</th><td>${p.name || "—"}</td><th>Fødselsdato</th><td>${fmtDate(p.birthdate) || "—"}</td></tr>
    <tr><th>Adresse</th><td>${p.address || "—"}</td><th>Kontakt</th><td>${[p.email, p.phone].filter(Boolean).join(" · ") || "—"}</td></tr>
    ${p.authId || p.authorizedDate ? html`<tr><th>Autorisations-ID</th><td>${p.authId || "—"}</td><th>Autoriseret</th><td>${fmtDate(p.authorizedDate) || "—"}</td></tr>` : ""}
  </tbody></table>`;
}

const signature = (role, name) => html`<div class="sig">
  <div class="sig-line"><span>Dato</span></div>
  <div class="sig-line wide"><span>Underskrift – ${role}${name ? `: ${name}` : ""}</span></div></div>`;

function periodText(from, to) {
  if (!from && !to) return "Hele perioden";
  return `${from ? fmtDate(from) : "start"} – ${to ? fmtDate(to) : fmtDate(today())}`;
}

function konfMatrix(c, counted = false) {
  const m = counted ? c.matrix : c.rawMatrix;
  const sumA = (a) => Object.values(m[a]).reduce((x, y) => x + y, 0);
  return html`<table class="table matrix"><thead><tr><th></th>${Object.values(TARGETS).map((t) => html`<th class="num">${t}</th>`)}<th class="num">I alt</th></tr></thead>
    <tbody>${Object.entries(ACTIVITIES).map(([a, l]) => html`<tr><th>${l}</th>${Object.keys(TARGETS).map((t) => html`<td class="num">${fmtNum(m[a][t])}</td>`)}
      <td class="num"><strong>${fmtNum(sumA(a))}</strong></td></tr>`)}</tbody>
    <tfoot><tr><th>I alt</th>${Object.keys(TARGETS).map((t) => html`<td class="num">${fmtNum(m.udredning[t] + m.intervention[t])}</td>`)}
      <td class="num"><strong>${fmtNum(sumA("udredning") + sumA("intervention"))}</strong></td></tr></tfoot></table>`;
}

function supervisorBlock(sup) {
  return html`<table class="kv"><tbody>
    <tr><th>Supervisor</th><td>${sup?.name || "—"}</td><th>Uddannelsesniveau</th><td>${sup?.education || "—"}</td></tr>
    <tr><th>Arbejdserfaring</th><td>${sup?.experience || "—"}</td><th>Arbejdsplads</th><td>${sup?.workplace || "—"}</td></tr>
    ${sup?.email || sup?.phone ? html`<tr><th>Kontakt</th><td colspan="3">${[sup.email, sup.phone].filter(Boolean).join(" · ")}</td></tr>` : ""}
  </tbody></table>`;
}

// ------------------------------------------------------------------ report types

function courseReport(s, c, o) {
  const sup = store.get(c.supervisorId);
  const wp = store.get(c.workplaceId);
  const full = supervision(s).perCourse[c.id];
  const pc = supervision(s, o).perCourse[c.id];
  const sessions = s.session.filter((x) => x.courseId === c.id && inRange(x.date, o.from, o.to)).sort((a, b) => a.date.localeCompare(b.date));
  return html`
    <h1>Dokumentation for supervision</h1>
    <p class="doc-sub">Psykologers praksisuddannelse – overgangsordning (BEK nr. 247 af 5. februar 2026, bilag 2, pkt. 3 og 6.3)</p>
    <h2>Ansøger</h2>${applicant(s.profile)}
    <h2>Supervisor</h2>${supervisorBlock(sup)}
    <h2>Forløb</h2>
    <table class="kv"><tbody>
      <tr><th>Arbejdsforhold</th><td>${wp?.name || "—"}${wp?.address ? `, ${wp.address}` : ""}</td><th>Type</th><td><strong>${c.external ? "Ekstern" : "Intern"} supervision</strong></td></tr>
      <tr><th>Periode</th><td>${pc.first ? `${fmtDate(pc.first)} – ${fmtDate(pc.last)}` : "—"}</td><th>Opgørelsesperiode</th><td>${periodText(o.from, o.to)}</td></tr>
      ${c.groupComposition ? html`<tr><th>Gruppens sammensætning</th><td colspan="3">${c.groupComposition}</td></tr>` : ""}
      ${c.external && (sup?.sameAddress || c.externalDocumentation) ? html`<tr><th>Ekstern – bemærkning</th><td colspan="3">
        ${sup?.sameAddress ? "Supervisor har samme arbejdsadresse som ansøger. " : ""}${c.externalDocumentation || ""}</td></tr>` : ""}
    </tbody></table>
    <h2>Timer</h2>
    <table class="table"><thead><tr><th class="num">Individuel</th><th class="num">Gruppe – faktisk</th><th class="num">Gruppe – omregnet</th>
      <th class="num">Heraf via video</th><th class="num">I alt (omregnet)</th></tr></thead>
      <tbody><tr><td class="num">${fmtNum(pc.individual, 2)}</td><td class="num">${fmtNum(pc.groupActual, 2)}</td><td class="num">${fmtNum(pc.groupConverted, 2)}</td>
        <td class="num">${fmtNum(pc.video, 2)}</td><td class="num"><strong>${fmtNum(pc.converted, 2)}</strong></td></tr></tbody></table>
    <p class="small muted">Gruppesupervision omregnes efter pkt. 3.4: 2 supervisander = fuldt, 3–5 = 2/3, 6–12 = 1/2, 13+ medregnes ikke.
      ${!full.eligible ? html`<strong> Bemærk: forløbet har under ${RULES.minCourseHours} omregnede timer i alt og kan ikke medregnes (pkt. 3.5).</strong>` : ""}</p>
    ${o.detail ? html`<h2>Sessioner (${sessions.length})</h2>
      <table class="table"><thead><tr><th>Dato</th><th>Form</th><th class="num">Faktisk</th><th class="num">Omregnet</th>${o.topics ? html`<th>Emne</th>` : ""}</tr></thead>
      <tbody>${sessions.map((x) => html`<tr><td>${fmtDate(x.date)}</td><td>${x.format === "group" ? `Gruppe (${x.groupSize} supervisander)` : "Individuel"}${x.video ? " · video" : ""}</td>
        <td class="num">${fmtNum(x.hours, 2)}</td><td class="num">${fmtNum(convertedHours(x), 2)}</td>${o.topics ? html`<td>${x.topic || ""}</td>` : ""}</tr>`)}</tbody></table>` : ""}
    <h2>Underskrift</h2>
    <p>Undertegnede supervisor bekræfter, at ovenstående supervision er givet som angivet, og at supervisor selv har gennemgået
      praksisuddannelsen og har arbejdet som psykolog i mindst 3 år efter kandidateksamen.</p>
    ${signature("supervisor", sup?.name)}
    ${signature("ansøger", s.profile.name)}`;
}

function workplaceReport(s, wp, o) {
  const c = confrontation(s, { ...o, workplaceId: wp.id });
  const work = workDuration(s, today()).perWorkplace[wp.id] || { years: 0 };
  const entries = c.entries.slice().sort((a, b) => a.date.localeCompare(b.date));
  const courses = s.course.filter((x) => x.workplaceId === wp.id);
  const perCourse = supervision(s, o).perCourse;
  const byMonth = new Map();
  for (const k of entries) {
    const m = k.date.slice(0, 7);
    const r = byMonth.get(m) || { udredning: 0, intervention: 0 };
    r[k.activity] += +k.hours;
    byMonth.set(m, r);
  }
  return html`
    <h1>Dokumentation for arbejdsforhold og konfrontationstimer</h1>
    <p class="doc-sub">Psykologers praksisuddannelse – overgangsordning (BEK nr. 247 af 5. februar 2026, bilag 2, pkt. 1, 2 og 6.2)</p>
    <h2>Ansøger</h2>${applicant(s.profile)}
    <h2>Arbejdsforhold</h2>
    <table class="kv"><tbody>
      <tr><th>Arbejdssted</th><td>${wp.name}</td><th>Adresse</th><td>${wp.address || "—"}</td></tr>
      <tr><th>Stilling</th><td>${wp.position || "—"}</td><th>Arbejdsgiver</th><td>${wp.employer || "—"}</td></tr>
      <tr><th>Opgørelsesperiode</th><td>${periodText(o.from, o.to)}</td><th>Svarer til</th><td>${fmtNum(work.years, 2)} fuldtidsår</td></tr>
    </tbody></table>
    ${wp.selfEmployed ? html`<p><strong>Selvstændig praksis.</strong> Arbejdstiden opgøres ud fra konfrontationstimer (1 time = 2 arbejdstimer, pkt. 1.4).
      Der skal vedlægges revisorerklæring.</p>`
    : html`<h3>Ansættelsesperioder og ugentlig arbejdstid</h3>
      <table class="table"><thead><tr><th>Fra</th><th>Til</th><th class="num">Timer pr. uge</th></tr></thead>
      <tbody>${(wp.periods || []).map((p) => html`<tr><td>${fmtDate(p.from)}</td><td>${p.to ? fmtDate(p.to) : "Igangværende"}</td><td class="num">${fmtNum(p.hoursPerWeek)}</td></tr>`)}</tbody></table>
      <h3>Fravær over 8 sammenhængende uger</h3>
      ${(wp.absences || []).length ? html`<table class="table"><thead><tr><th>Fra</th><th>Til</th><th>Årsag</th></tr></thead>
        <tbody>${wp.absences.map((a) => html`<tr><td>${fmtDate(a.from)}</td><td>${fmtDate(a.to)}</td><td>${a.note || ""}</td></tr>`)}</tbody></table>`
      : html`<p>Intet.</p>`}`}
    <h2>Konfrontationstimer (faktiske)</h2>
    ${konfMatrix(c)}
    <p class="small muted">Heraf indirekte (supervision af andres arbejde): ${fmtNum(c.raw.indirect)} t · via video: ${fmtNum(c.raw.video.udredning)} t udredning, ${fmtNum(c.raw.video.intervention)} t intervention.</p>
    ${o.detail && byMonth.size ? html`<h3>Fordeling pr. måned</h3><table class="table"><thead><tr><th>Måned</th><th class="num">Udredning</th><th class="num">Intervention</th></tr></thead>
      <tbody>${[...byMonth].map(([m, r]) => html`<tr><td>${m}</td><td class="num">${fmtNum(r.udredning)}</td><td class="num">${fmtNum(r.intervention)}</td></tr>`)}</tbody></table>` : ""}
    ${courses.length ? html`<h2>Supervision knyttet til arbejdsforholdet</h2>
      <table class="table"><thead><tr><th>Supervisor</th><th>Type</th><th class="num">Individuel</th><th class="num">Gruppe (omregnet)</th></tr></thead>
      <tbody>${courses.map((x) => html`<tr><td>${store.get(x.supervisorId)?.name || "?"}</td><td>${x.external ? "Ekstern" : "Intern"}</td>
        <td class="num">${fmtNum(perCourse[x.id].individual)}</td><td class="num">${fmtNum(perCourse[x.id].groupConverted)}</td></tr>`)}</tbody></table>` : ""}
    <h2>Underskrift</h2>
    <p>Undertegnede arbejdsgiver bekræfter oplysningerne om ansættelsesperioder, arbejdstid, fravær og konfrontationstimer.</p>
    ${signature("arbejdsgiver", wp.employer)}
    ${signature("ansøger", s.profile.name)}`;
}

function therapyReport(s, therapist, o) {
  const t = therapy({ therapy: s.therapy.filter((x) => x.therapist === therapist) }, o);
  const auth = t.items.find((x) => x.therapistAuth)?.therapistAuth;
  return html`
    <h1>Dokumentation for egenterapi</h1>
    <p class="doc-sub">Psykologers praksisuddannelse – overgangsordning (BEK nr. 247 af 5. februar 2026, bilag 2, pkt. 4 og 6.4)</p>
    <h2>Ansøger</h2>${applicant(s.profile)}
    <h2>Terapeut</h2>
    <table class="kv"><tbody><tr><th>Navn</th><td>${therapist}</td><th>Autorisation</th><td>${auth || "—"}</td></tr>
      <tr><th>Opgørelsesperiode</th><td colspan="3">${periodText(o.from, o.to)}</td></tr></tbody></table>
    <table class="table"><thead><tr><th class="num">Individuel</th><th class="num">Gruppe</th><th class="num">I alt</th></tr></thead>
      <tbody><tr><td class="num">${fmtNum(t.individual, 2)}</td><td class="num">${fmtNum(t.group, 2)}</td><td class="num"><strong>${fmtNum(t.total, 2)}</strong></td></tr></tbody></table>
    ${o.detail ? html`<h3>Sessioner</h3><table class="table"><thead><tr><th>Dato</th><th>Form</th><th class="num">Timer</th></tr></thead>
      <tbody>${t.items.sort((a, b) => a.date.localeCompare(b.date)).map((x) => html`<tr><td>${fmtDate(x.date)}</td><td>${x.format === "group" ? "Gruppe" : "Individuel"}</td><td class="num">${fmtNum(x.hours, 2)}</td></tr>`)}</tbody></table>` : ""}
    <h2>Underskrift</h2>
    ${signature("terapeut", therapist)}
    ${signature("ansøger", s.profile.name)}`;
}

function totalReport(s, o) {
  const scoped = {
    ...s,
    session: s.session.filter((x) => inRange(x.date, o.from, o.to)),
    konf: s.konf.filter((x) => inRange(x.date, o.from, o.to)),
    therapy: s.therapy.filter((x) => inRange(x.date, o.from, o.to)),
  };
  const ev = evaluate(scoped, today());
  const supMap = new Map(s.supervisor.map((x) => [x.id, x]));
  const wpMap = new Map(s.workplace.map((x) => [x.id, x]));
  const unit = (r) => (r.unit === "" ? "" : ` ${r.unit ?? "t"}`);
  const reqVal = (r) => `${fmtNum(r.value, r.decimals ?? 1)}${unit(r)}`;
  return html`
    <h1>Samlet opgørelse – praksisuddannelse</h1>
    <p class="doc-sub">Overgangsordning efter BEK nr. 247 af 5. februar 2026, bilag 2 · Udskrevet ${fmtDate(today())} · ${periodText(o.from, o.to)}</p>
    <h2>Ansøger</h2>${applicant(s.profile)}
    <h2>Status for krav</h2>
    <table class="table"><thead><tr><th>Krav</th><th class="num">Opnået</th><th class="num">Krav</th><th>Status</th><th>Regel</th></tr></thead>
      <tbody>${ev.requirements.map((r) => html`<tr><td>${r.label}${r.note ? html`<br><small>${r.note}</small>` : ""}</td><td class="num">${reqVal(r)}</td>
        <td class="num">${fmtNum(r.target, r.decimals ?? 0)}${unit(r)}</td><td>${r.ok ? "✓ Opfyldt" : "Ikke opfyldt"}</td><td><small>${r.rule}</small></td></tr>`)}</tbody></table>
    ${ev.warnings.length ? html`<h3>Bemærkninger</h3><ul class="small">${ev.warnings.map((w) => html`<li>${w.text}</li>`)}</ul>` : ""}

    <h2>Arbejdsforhold</h2>
    <table class="table"><thead><tr><th>Arbejdssted</th><th>Perioder (timer/uge)</th><th class="num">Fuldtidsår</th>
      <th class="num">Udredning</th><th class="num">Intervention</th></tr></thead>
      <tbody>${s.workplace.map((w) => {
        const c = confrontation(scoped, { workplaceId: w.id });
        return html`<tr><td>${w.name}<br><small>${w.address || ""}</small></td>
          <td><small>${w.selfEmployed ? "Selvstændig praksis" : (w.periods || []).map((p) => `${fmtDate(p.from)}–${p.to ? fmtDate(p.to) : "nu"} (${fmtNum(p.hoursPerWeek)})`).join("; ")}</small></td>
          <td class="num">${fmtNum(ev.work.perWorkplace[w.id]?.years || 0, 2)}</td>
          <td class="num">${fmtNum(c.counted.udredning)}</td><td class="num">${fmtNum(c.counted.intervention)}</td></tr>`;
      })}</tbody></table>
    <h3>Konfrontationstimer i alt (medregnede)</h3>
    ${konfMatrix(ev.konf, true)}

    <h2>Supervision</h2>
    <table class="table"><thead><tr><th>Supervisor</th><th>Arbejdsforhold</th><th>Type</th><th class="num">Individuel</th>
      <th class="num">Gruppe faktisk</th><th class="num">Gruppe omregnet</th><th class="num">Video</th><th>Tæller</th></tr></thead>
      <tbody>${s.course.map((c) => {
        const pc = ev.sup.perCourse[c.id];
        if (!pc.sessions) return "";
        const sup = supMap.get(c.supervisorId);
        return html`<tr><td>${sup?.name || "?"}<br><small>${sup?.education || ""}</small></td><td><small>${wpMap.get(c.workplaceId)?.name || ""}</small></td>
          <td>${c.external ? "Ekstern" : "Intern"}</td><td class="num">${fmtNum(pc.individual)}</td><td class="num">${fmtNum(pc.groupActual)}</td>
          <td class="num">${fmtNum(pc.groupConverted)}</td><td class="num">${fmtNum(pc.video)}</td><td>${pc.eligible ? "Ja" : "Nej"}</td></tr>`;
      })}</tbody>
      <tfoot><tr><th colspan="3">Medregnet i alt</th><td class="num">${fmtNum(ev.sup.totals.individual)}</td><td class="num">${fmtNum(ev.sup.totals.groupActual)}</td>
        <td class="num">${fmtNum(ev.sup.totals.group)}</td><td class="num">${fmtNum(ev.sup.totals.video)}</td><td>${fmtNum(ev.sup.totals.total)} t</td></tr></tfoot></table>
    <p class="small">Egenterapi: ${fmtNum(ev.therapy.total)} t registreret, heraf ${fmtNum(ev.therapy.counted)} t medregnet (maks. ${RULES.therapyMax}).</p>

    <h2>Erklæring på tro og love</h2>
    <p>Undertegnede erklærer på tro og love, at de afgivne oplysninger er korrekte.</p>
    ${signature("ansøger", s.profile.name)}`;
}

// ------------------------------------------------------------------ uddannelsesaftaler

const box = (on) => (on ? "☒" : "☐");

function responsibleBlock(a) {
  return html`<table class="kv"><tbody>
    <tr><th>Navn</th><td>${a.respName || "—"}</td><th>Stilling/titel</th><td>${a.respTitle || "—"}</td></tr>
    <tr><th>Arbejdssted</th><td>${a.respOrg || "—"}</td><th>Autorisations-ID</th><td>${a.respAuthId || "—"}</td></tr>
    ${a.respEmail || a.respPhone ? html`<tr><th>Kontakt</th><td colspan="3">${[a.respEmail, a.respPhone].filter(Boolean).join(" · ")}</td></tr>` : ""}
  </tbody></table>
  <p class="small">${box(a.respQualified)} Opfylder kravene til supervisor (§ 12, stk. 2)<br>${box(a.respInstruction)} Har instruktionsbeføjelse/tilsvarende fagligt ansvar (§ 11, stk. 2)<br>
    ${box(a.respExternal)} Ekstern uddannelsesansvarlig (§ 4, stk. 5)</p>`;
}

function agreementSignatures(a, wps, selfEmployed) {
  const employer = !selfEmployed && a.employerSigner && a.employerSigner.trim().toLowerCase() !== (a.respName || "").trim().toLowerCase();
  return html`${signature("uddannelsessøgende psykolog", store.profile().name)}
    ${signature(a.respExternal ? "ekstern uddannelsesansvarlig" : "uddannelsesansvarlig", a.respName)}
    ${employer ? signature(`arbejdsgiver${wps.length === 1 ? ` (${wps[0].name})` : ""}`, a.employerSigner) : ""}`;
}

function agreementReport(s, a) {
  if (a.scheme === "ppu") return agreementReportPpu(s, a);
  const wps = s.workplace.filter((w) => (a.workplaceIds || []).includes(w.id));
  const selfEmployed = wps.some((w) => w.selfEmployed);
  const courses = s.course.filter((c) => (a.courseIds || []).includes(c.id));
  const t = TEMPLATES[a.template];
  const sections = sectionsFor(a.scheme).filter((sec) => a.sections?.[sec.key]);
  let n = 4;
  return html`
    <h1>Uddannelsesaftale</h1>
    <p class="doc-sub">Psykologers praksisuddannelse – BEK nr. 247 af 5. februar 2026, § 4 · ${SCHEMES[a.scheme] || SCHEMES.overgang}${t ? ` · ${t.long}` : ""}</p>
    <h2>1. Uddannelsessøgende psykolog</h2>${applicant(s.profile)}
    <h2>2. Praksissted${wps.length > 1 ? "er" : ""}</h2>
    <table class="table"><thead><tr><th>Praksissted</th><th>Adresse</th><th>Arbejdsgiver/kontakt</th></tr></thead>
      <tbody>${wps.map((w) => html`<tr><td>${w.name}${w.selfEmployed ? " (selvstændig praksis)" : ""}</td><td>${w.address || "—"}</td><td>${w.employer || "—"}</td></tr>`)}</tbody></table>
    <h2>3. Uddannelsesansvarlig</h2>${responsibleBlock(a)}
    <h2>4. Periode og omfang</h2>
    <table class="kv"><tbody>
      <tr><th>Startdato</th><td>${fmtDate(a.start) || "—"}</td><th>Forventet slutdato</th><td>${fmtDate(a.expectedEnd) || "—"}</td></tr>
      <tr><th>Ugentlig arbejdstid</th><td colspan="3">${selfEmployed ? "Selvstændig praksis – opgøres ud fra konfrontationstimer" : a.hoursPerWeek ? `${fmtNum(a.hoursPerWeek)} timer` : "—"}</td></tr>
    </tbody></table>
    ${sections.map((sec) => html`<h2>${++n}. ${sec.label}</h2><p class="pre">${a.sections[sec.key]}</p>`)}
    ${courses.length ? html`<h2>${++n}. Supervisionsforløb</h2>
      <table class="table"><thead><tr><th>Supervisor</th><th>Uddannelse</th><th>Type</th><th>Form</th></tr></thead>
      <tbody>${courses.map((c) => { const sup = store.get(c.supervisorId); return html`<tr><td>${sup?.name || "?"}</td><td><small>${sup?.education || ""}</small></td>
        <td>${c.external ? "Ekstern" : "Intern"}</td><td>${c.defaultFormat === "group" ? `Gruppe (${c.defaultGroupSize || "?"} supervisander)` : "Individuel"}</td></tr>`; })}</tbody></table>` : ""}
    ${a.note ? html`<h2>${++n}. Øvrige aftaler</h2><p class="pre">${a.note}</p>` : ""}
    <h2>Underskrifter</h2>
    <p>Parterne har indgået denne uddannelsesaftale forud for den periode, aftalen omfatter. Aftalen ændrer ikke i sig selv ansættelsesforholdet.</p>
    ${agreementSignatures(a, wps, selfEmployed)}`;
}

// Skabelon for uddannelsesaftale (bilag 2, høringsversion 2027): felterne og de faste tekster følger skabelonen.
function agreementReportPpu(s, a) {
  const wps = s.workplace.filter((w) => (a.workplaceIds || []).includes(w.id));
  const selfEmployed = wps.some((w) => w.selfEmployed);
  const hours = selfEmployed ? "Selvstændig praksis – opgøres ud fra konfrontationstimer" : a.hoursPerWeek ? `${fmtNum(a.hoursPerWeek)} timer ugentligt` : "";
  const p = s.profile;
  return html`
    <h1>Uddannelsesaftale med ${a.respExternal ? "ekstern" : "intern"} uddannelsesansvarlig</h1>
    <p class="doc-sub">Skriftlig aftale mellem den uddannelsessøgende psykolog og praksissted efter bekendtgørelse om psykologers praksisuddannelse § 4.
      Aftalen indgås forud for perioden, som uddannelsesaftalen omfatter.</p>
    <h2>Uddannelsessøgende psykolog</h2>
    <table class="kv"><tbody><tr><th>Fulde navn</th><td>${p.name || "—"}</td><th>Autorisations-ID</th><td>${p.authId || "—"}</td></tr></tbody></table>
    <h2>Praksissted(er)</h2>
    <table class="table"><thead><tr><th>Praksissted</th><th>Afdeling/Enhed</th></tr></thead>
      <tbody>${wps.map((w) => html`<tr><td>${w.name}${w.selfEmployed ? " (selvstændig praksis)" : ""}</td><td>${w.department || "—"}</td></tr>`)}</tbody></table>
    <h2>Uddannelsesansvarlig</h2>
    <table class="kv"><tbody><tr><th>Navn</th><td>${a.respName || "—"}</td><th>Stilling/funktion</th><td>${a.respTitle || "—"}</td></tr>
      <tr><th>Praksissted</th><td colspan="3">${a.respOrg || wps.map((w) => w.name).join(", ") || "—"}</td></tr></tbody></table>
    <h2>Aftaleperiode og beskæftigelsesgrad</h2>
    <table class="kv"><tbody>
      <tr><th>Uddannelsesaftalens startdato</th><td>${fmtDate(a.start) || "—"}</td><th>Uddannelsesaftalens slutdato</th><td>${fmtDate(a.endDate || a.expectedEnd) || "—"}</td></tr>
      <tr><th>Beskæftigelsesgrad</th><td colspan="3">${hours || "—"}</td></tr></tbody></table>
    <p>Ved ændringer af betydning for aftalens periode og beskæftigelsesgrad, skal det tilføjes til uddannelsesaftalen. Uddannelsesaftalen bortfalder automatisk, hvis en eller flere af
      ansættelserne ophører. I forbindelse med uddannelsesaftalens ophør dokumenteres gennemførte læringsaktiviteter i logbogen.</p>
    <p>Som beskrevet i bekendtgørelsen omfatter praksisuddannelsen psykologfagligt arbejde svarende til mindst to års fuldtidsbeskæftigelse (37 timer ugentligt).
      Den enkelte uddannelsesaftale skal omfatte en sammenhængende periode svarende til mindst tre måneders fuldtidsbeskæftigelse for at kunne medregnes i praksisuddannelsen.
      Ved deltidsbeskæftigelse skal arbejdstiden udgøre mindst 15 timer ugentligt for hvert praksissted.</p>
    ${(a.absences || []).length ? html`<h3>Planlagt fravær (ud over ferie)</h3><ul class="small">${a.absences.map((x) => html`<li>${fmtDate(x.from)} – ${fmtDate(x.to)}${x.note ? `: ${x.note}` : ""}</li>`)}</ul>` : ""}
    <h2>Uddannelsesaftalens indhold</h2>
    <p>Uddannelsesaftalen vedrører gennemførelse af praksisuddannelsen på ovenstående praksissted(er).</p>
    <p>Aftalen omfatter de elementer i praksisuddannelsen, som er beskrevet i det gældende uddannelsesprogram for praksisstedet/praksisstederne. Uddannelsesprogrammet beskriver de psykologfaglige opgaver,
      læringsaktiviteter og rammer for kompetenceudvikling og kompetencevurdering, som den uddannelsessøgende forventes at indgå i under aftaleperioden. Uddannelsesprogrammet udgør således det faglige
      grundlag for gennemførelsen af uddannelsesforløbet på praksisstedet/praksisstederne.</p>
    <p>${box((a.scope || "full") === "full")} Uddannelsesaftalen dækker hele praksisuddannelsesforløbet<br>
      ${box(a.scope === "partial")} Uddannelsesaftalen dækker dele af praksisuddannelsesforløbet jf. uddannelsesprogrammet</p>
    ${a.note ? html`<h3>Øvrige aftaler</h3><p class="pre">${a.note}</p>` : ""}
    <h2>Aftalens parter</h2>
    <p>Uddannelsesaftalen indgås mellem den uddannelsessøgende psykolog og uddannelsesansvarlig.</p>
    <p>Ved underskrift bekræfter parterne, at de er bekendt med rammerne for uddannelsesforløbet og det tilhørende uddannelsesprogram.</p>
    ${signature("uddannelsessøgende psykolog", p.name)}
    ${signature(a.respExternal ? "ekstern uddannelsesansvarlig" : "uddannelsesansvarlig", a.respName)}`;
}

// Skabelon for uddannelsesprogram (bilag 1, høringsversion 2027).
function programReport(s, a) {
  const wps = s.workplace.filter((w) => (a.workplaceIds || []).includes(w.id));
  const t = TEMPLATES[a.template];
  const sec = (k, fallback = "—") => a.sections?.[k] || fallback;
  const comps = COMPETENCES.map((c) => ({ c, text: a.sections?.[`comp${c.n}`] }));
  return html`
    <h1>Uddannelsesprogram for psykologers praksisuddannelse</h1>
    <p class="doc-sub">${wps.map((w) => `${w.name}${w.department ? `, ${w.department}` : ""}`).join(" · ") || "Praksissted"}${t ? ` · ${t.long}` : ""}</p>
    <h2>1. Praksisstedet</h2>
    <h3>1.1. Praksisstedets organisatoriske rammer</h3><p class="pre">${sec("org")}</p>
    <h3>1.2. Faglig profil og opgavevaretagelse</h3><p class="pre">${sec("foundation")}</p>
    <h3>1.3. Målgrupper</h3><p class="pre">${sec("targetGroups")}</p>
    <h3>1.4. Psykologfaglige arbejdsopgaver</h3><p class="pre">${sec("tasks")}</p>
    <h3>1.5. Tværfagligt og tværsektorielt samarbejde</h3><p class="pre">${sec("collab")}</p>
    <h2>2. Organisering af praksisuddannelsen på praksisstedet</h2>
    <h3>2.1. Rolle- og ansvarsfordeling</h3><p class="pre">${sec("roles")}</p>
    <h2>3. Læringsaktiviteter og kompetencevurdering på praksisstedet</h2>
    <p>Praksisuddannelsen er kompetencebaseret jf. de 12 generelle psykologfaglige kompetencer beskrevet i den gældende målbeskrivelse. I logbogen dokumenteres læringsaktiviteter,
      kompetencevurderinger og godkendelse af opnåede kompetencer.</p>
    <h3>3.1. Læringsaktiviteter</h3>
    <p>Læringsaktiviteter skal minimum udgøre ${PPU.learningHours} timer. Supervision udgør den primære læringsaktivitet.</p>
    ${a.sections?.learning ? html`<p class="pre">${a.sections.learning}</p>` : ""}
    <table class="table"><thead><tr><th>Læringsaktivitet</th><th>Beskrivelse</th></tr></thead><tbody>
      <tr><td>Individuel supervision<br><small>(minimum ${PPU.individualHours} timer)</small><br>Gruppesupervision med højest fem supervisander<br><small>(minimum ${PPU.groupHours} timer)</small></td><td class="pre">${sec("supervision")}</td></tr>
      <tr><td>Ekstern supervision</td><td class="pre">${sec("external")}</td></tr>
      <tr><td>Kurser godkendt af uddannelsesrådet <small>(maksimalt ${PPU.courseMax} timer)</small><br>Egenterapi <small>(maksimalt ${PPU.therapyMax} timer)</small><br>Understøttende læringsaktiviteter <small>(indgår ikke i timetallet)</small></td><td class="pre">${sec("activities")}</td></tr>
    </tbody></table>
    <h3>3.2. Kompetencevurdering</h3><p class="pre">${sec("assessment")}</p>
    <h3>3.3. Konkretisering af kompetenceopnåelse på praksisstedet</h3>
    <table class="table"><thead><tr><th>Kompetence fra målbeskrivelsen</th><th>Konkretisering, læringsaktiviteter og kompetencevurdering</th></tr></thead>
      <tbody>${comps.map(({ c, text }) => html`<tr><td>${c.n}. ${c.name}</td><td class="pre">${text || "—"}</td></tr>`)}</tbody></table>
    ${a.sections?.followup || a.sections?.changes ? html`<h2>4. Opfølgning og ændringer</h2>
      ${a.sections.followup ? html`<p class="pre">${a.sections.followup}</p>` : ""}${a.sections.changes ? html`<p class="pre">${a.sections.changes}</p>` : ""}` : ""}`;
}

// Logbog for psykologers praksisuddannelse (bilag 4, høringsversion dec. 2026): STPS-blanketter, oversigt, registrering og kompetencekort.
function logbookReport(s, a, o) {
  const st = agreementStatus(a, s, today());
  const from = o.from || a.start;
  const to = o.to || st.end;
  const wps = s.workplace.filter((w) => (a.workplaceIds || []).includes(w.id));
  const lb = learningBreakdown(a, s, { from, to });
  const lk = logbookStatus(a);
  const p = s.profile;
  const letter = (i) => String.fromCharCode(65 + i);
  const courses = s.course.filter((c) => (a.courseIds || []).includes(c.id));
  const perCourse = supervision(s, { from, to }).perCourse;
  const sessions = s.session.filter((x) => inRange(x.date, from, to) && courses.some((c) => c.id === x.courseId));
  const rows = [];
  for (const c of courses) {
    for (const fmt of ["individual", "group"]) {
      const xs = sessions.filter((x) => x.courseId === c.id && (fmt === "group" ? x.format === "group" && +x.groupSize <= PPU.groupMaxSize : x.format !== "group"));
      if (!xs.length) continue;
      const dates = xs.map((x) => x.date).sort();
      const sup = store.get(c.supervisorId);
      rows.push({ wp: s.workplace.find((w) => w.id === c.workplaceId)?.name || "", what: `Supervision – ${c.external ? "ekstern" : "intern"}, ${fmt === "group" ? "gruppe" : "individuel"}`,
        period: `${fmtDate(dates[0])} – ${fmtDate(dates[dates.length - 1])}`, hours: xs.reduce((t, x) => t + (+x.hours || 0), 0), sup: sup ? `${sup.name}${sup.authId ? `, ${sup.authId}` : ""}` : "" });
    }
  }
  const acts = st.log.filter((x) => x.type === "activity" && x.category !== "support" && inRange(x.date, from, to));
  for (const x of acts) rows.push({ wp: s.workplace.find((w) => w.id === (x.workplaceId || wps[0]?.id))?.name || "", what: `Kursus: ${x.title}`, period: fmtDate(x.date), hours: +x.hours || 0, sup: "" });
  if (lb.therapyHours) rows.push({ wp: "", what: "Egenterapi", period: "", hours: Math.min(lb.therapyHours, PPU.therapyMax), sup: "" });
  const dec = (x) => fmtNum(x, 1);
  const therapyWp = wps[0]?.id;
  return html`
    <h1>Logbog for psykologers praksisuddannelse</h1>
    <p class="doc-sub">Efter bekendtgørelse nr. 247 af 5. februar 2026 og målbeskrivelsen · ${a.title} · Opgørelse ${periodText(from, to)}. Underskrifter påføres i hånden.</p>
    <h2>Logbogens dokumentation til STPS</h2>
    <p class="small">Blanketten udfyldes og underskrives af den uddannelsesansvarlige ved uddannelsesaftalens ophør og anvendes som dokumentation ved ansøgning til Styrelsen for Patientsikkerhed, jf. bekendtgørelsens § 13.
      Uddannelsesaftaler skal vedlægges ansøgningen. Afgørelser om merit og dispensation vedlægges logbogen.</p>
    ${wps.map((w, i) => {
      const b = lb.perWorkplace[w.id] || { indInt: 0, indExt: 0, grpInt: 0, grpExt: 0, course: 0 };
      const periods = (w.periods || []).filter((x) => (!to || x.from <= to) && (!x.to || !from || x.to >= from));
      const abs = (a.absences || []).filter((x) => x.from && x.to);
      const therapyHere = w.id === therapyWp ? Math.min(lb.therapyHours, PPU.therapyMax) : 0;
      return html`<section class="stps"><h2>Praksissted ${letter(i)}: ${w.name}${w.department ? `, ${w.department}` : ""}</h2>
        <table class="kv"><tbody><tr><th>Fulde navn</th><td>${p.name || "—"}</td><th>Autorisations-ID</th><td>${p.authId || "—"}</td></tr></tbody></table>
        <h3>Uddannelsestid</h3>
        <table class="table"><thead><tr><th>Periode (fra–til)</th><th class="num">Gennemsnitlig ugentlig arbejdstid jf. uddannelsesaftale</th></tr></thead><tbody>
          ${w.selfEmployed ? html`<tr><td>${fmtDate(a.start)} – ${fmtDate(to)}</td><td class="num">Opgøres ud fra konfrontationstimer</td></tr>`
            : (periods.length ? periods : [{ from: a.start, to, hoursPerWeek: a.hoursPerWeek }]).map((x) => html`<tr><td>${fmtDate(x.from < from ? from : x.from)} – ${x.to && x.to < to ? fmtDate(x.to) : fmtDate(to)}</td><td class="num">${fmtNum(x.hoursPerWeek)} t</td></tr>`)}</tbody></table>
        <h3>Fravær (andet end ferie) som tilsammen udgør over 10 % af uddannelsesaftalen</h3>
        ${st.absenceShare > PPU.maxAbsenceShare ? html`<table class="table"><thead><tr><th>Fra</th><th>Til</th><th class="num">Gennemsnitligt ugentligt fravær (antal timer)*</th></tr></thead>
          <tbody>${abs.map((x) => html`<tr><td>${fmtDate(x.from)}</td><td>${fmtDate(x.to)}</td><td class="num">${x.weekHours || ""}</td></tr>`)}</tbody></table>
          <p class="small">*Gennemsnitligt ugentligt fravær er forskellen mellem timetallet i uddannelsesaftalen og den faktiske arbejdstid. Ved fuldt fravær svarer timetallet til timetallet i uddannelsesaftalen.</p>`
          : html`<p class="small">Fravær udgør ${fmtNum(st.absenceShare * 100, 1)} % af aftaleperioden – ikke over 10 %.</p>`}
        <h3>Læringsaktiviteter, herunder supervision</h3>
        <table class="table"><thead><tr><th>Aktivitet</th><th class="num">Antal timer</th></tr></thead><tbody>
          <tr><td>Heraf individuel supervision</td><td class="num">Intern: ${dec(b.indInt)} · Ekstern: ${dec(b.indExt)}</td></tr>
          <tr><td>Heraf gruppesupervision med højst ${PPU.groupMaxSize} supervisander</td><td class="num">Intern: ${dec(b.grpInt)} · Ekstern: ${dec(b.grpExt)}</td></tr>
          <tr><td>Kurser godkendt af uddannelsesrådet</td><td class="num">${dec(b.course)}</td></tr>
          <tr><td>Egenterapi</td><td class="num">${dec(therapyHere)}</td></tr></tbody></table>
        <p class="small">${box(!!a.exemptExternal)} Kravet om ekstern supervision er bortfaldet efter bekendtgørelsens § 10, stk. 2.</p>
        <h3>Uddannelsesansvarliges bekræftelse af ovenstående oplysninger</h3>
        <p>Fulde navn: ${a.respName || ""}</p>${signature(a.respExternal ? "ekstern uddannelsesansvarlig" : "uddannelsesansvarlig", a.respName)}</section>`;
    })}
    <h2>Oversigt over godkendte kompetencer</h2>
    <table class="table"><thead><tr><th>Kompetence</th><th>Godkendt</th><th>Dato</th><th>Supervisors navn, AUT.ID., underskrift</th></tr></thead>
      <tbody>${lk.items.map((c) => html`<tr><td>${c.n}. ${c.name}</td><td>${box(!!c.approved)}</td><td>${c.approved ? fmtDate(c.approved.date) : ""}</td>
        <td>${c.approved ? `${c.approved.by}, ${c.approved.authId}` : ""}<br><br></td></tr>`)}</tbody></table>
    <h2>Registrering af læringsaktiviteter</h2>
    <p class="small">Mindst ${PPU.learningHours} timers læringsaktiviteter, som i væsentligt omfang udgøres af supervision og eventuelle godkendte kurser: mindst ${PPU.individualHours} t individuel supervision, mindst ${PPU.externalHours} t ekstern supervision
      (medmindre kravet bortfalder), mindst ${PPU.groupHours} t gruppesupervision (højst ${PPU.groupMaxSize} supervisander), højst ${PPU.courseMax} t kurser og højst ${PPU.therapyMax} t egenterapi.</p>
    <table class="table"><thead><tr><th>Praksissted</th><th>Læringsaktivitet</th><th>Dato/periode</th><th class="num">Antal timer</th><th>Supervisors navn, AUT. ID., underskrift</th></tr></thead>
      <tbody>${rows.map((r) => html`<tr><td>${r.wp}</td><td>${r.what}</td><td>${r.period}</td><td class="num">${dec(r.hours)}</td><td>${r.sup}<br><br></td></tr>`)}</tbody>
      <tfoot><tr><th colspan="3">Antal timer læringsaktiviteter i alt (efter lofter)</th><td class="num"><strong>${dec(lb.counted)}</strong></td><td></td></tr></tfoot></table>
    <h2>Kompetencekort og progression</h2>
    <p class="small">${LEVELS.map((l) => `${l.label}: ${l.text}`).join(" ")}</p>
    ${lk.items.map((c) => html`<h3>${c.n}. ${c.name}</h3>
      <table class="table"><thead><tr><th>Delmål</th>${LEVELS.map((l) => html`<th>${l.label}<br><small>(supervisors navn, dato, underskrift)</small></th>`)}</tr></thead>
        <tbody>${c.goals.map((g) => html`<tr><td>${g.text}</td>${LEVELS.map((l) => html`<td>${g.p[l.n] ? html`${g.p[l.n].by}<br>${fmtDate(g.p[l.n].date)}<br><br>` : ""}</td>`)}</tr>`)}
          <tr><th>Refleksion over egen progression, læringsbehov og relevante læringsaktiviteter</th><td colspan="3" class="pre">${a.reflect?.[c.n]?.reflection || ""}</td></tr>
          <tr><th>Udviklingsområder til understøttelse af progression</th><td colspan="3" class="pre">${a.reflect?.[c.n]?.development || ""}</td></tr></tbody></table>`)}
    <p class="small">Supervisorer, der underskriver, bekræfter, at de opfylder kvalifikationskravene til supervisorer, jf. § 12, stk. 2, herunder at de er anerkendt som psykolog med praksisuddannelse og har mindst tre års erhvervserfaring efter opnåelse af kandidatgrad i psykologi.</p>`;
}

function progressReport(s, a, o) {
  const st = agreementStatus(a, s, today());
  const from = o.from || a.start;
  const to = o.to || st.end;
  const wps = s.workplace.filter((w) => (a.workplaceIds || []).includes(w.id));
  const wpIds = wps.map((w) => w.id);
  const work = workDuration(s, today(), { from, to, workplaceIds: wpIds });
  const konf = confrontation({ ...s, konf: s.konf.filter((k) => wpIds.includes(k.workplaceId)) }, { from, to });
  const perCourse = supervision(s, { from, to }).perCourse;
  const courses = st.courses;
  const log = st.log.filter((x) => inRange(x.date, from, to)).sort((x, y) => x.date.localeCompare(y.date));
  const atts = store.attachments(a.id).slice().sort((x, y) => (x.docDate || x.createdAt || "").localeCompare(y.docDate || y.createdAt || ""));
  const ppu = a.scheme === "ppu";
  const sum = (k) => courses.reduce((t, c) => t + (perCourse[c.id]?.[k] || 0), 0);
  const actHours = log.filter((x) => x.type === "activity").reduce((t, x) => t + (+x.hours || 0), 0);
  const extHours = courses.filter((c) => c.external).reduce((t, c) => t + perCourse[c.id].individual + perCourse[c.id].groupActual, 0);
  const final = !!(a.endDate && to >= a.endDate);
  return html`
    <h1>${final ? "Afsluttende forløbsrapport" : "Forløbsrapport"} – praksisuddannelse</h1>
    <p class="doc-sub">Dokumentation for varighed og forløb (BEK nr. 247 af 5. februar 2026, § 6, stk. 4 og § 11, stk. 3) · ${SCHEMES[a.scheme] || SCHEMES.overgang} · Opgørelse ${periodText(from, to)}</p>
    <h2>Uddannelsessøgende psykolog</h2>${applicant(s.profile)}
    <h2>Uddannelsesaftale</h2>
    <table class="kv"><tbody>
      <tr><th>Aftale</th><td>${a.title}</td><th>Aftaleperiode</th><td>${agreementPeriod(a)}</td></tr>
      <tr><th>Praksissted(er)</th><td>${wps.map((w) => w.name).join(", ") || "—"}</td><th>Underskrevet</th><td>${fmtDate(a.signedDate) || "—"}</td></tr>
      <tr><th>Uddannelsesansvarlig</th><td colspan="3">${a.respName || "—"}${a.respTitle ? `, ${a.respTitle}` : ""}${a.respOrg ? ` (${a.respOrg})` : ""}</td></tr>
    </tbody></table>

    <h2>Arbejdstid</h2>
    <table class="table"><thead><tr><th>Praksissted</th><th>Perioder (timer/uge)</th><th class="num">Fuldtidsår i opgørelsen</th></tr></thead>
      <tbody>${wps.map((w) => html`<tr><td>${w.name}</td>
        <td><small>${w.selfEmployed ? "Selvstændig – 600 konfrontationstimer = 1 fuldtidsår" : (w.periods || []).filter((p) => (!to || p.from <= to) && (!p.to || !from || p.to >= from))
          .map((p) => `${fmtDate(p.from)}–${p.to ? fmtDate(p.to) : "nu"} (${fmtNum(p.hoursPerWeek)})`).join("; ")}</small></td>
        <td class="num">${fmtNum(work.perWorkplace[w.id]?.years || 0, 2)}</td></tr>`)}</tbody>
      <tfoot><tr><th colspan="2">I alt (samtidige ansættelser højst fuld tid)</th><td class="num"><strong>${fmtNum(work.years, 2)}</strong></td></tr></tfoot></table>
    ${(a.absences || []).length ? html`<h3>Fravær ud over ferie</h3>
      <table class="table"><thead><tr><th>Fra</th><th>Til</th><th>Årsag</th></tr></thead>
      <tbody>${a.absences.map((x) => html`<tr><td>${fmtDate(x.from)}</td><td>${fmtDate(x.to)}</td><td>${x.note || ""}</td></tr>`)}</tbody></table>
      <p class="small">Fravær i alt: ${st.absenceDays} dage = ${fmtNum(st.absenceShare * 100, 1)} % af aftaleperioden${ppu ? " (over 10 % indgår ikke, § 6, stk. 3)" : ""}.</p>` : ""}

    <h2>Konfrontationstimer i perioden</h2>
    ${konfMatrix(konf)}
    <p class="small muted">Faktiske timer. Heraf indirekte: ${fmtNum(konf.raw.indirect)} t · via video: ${fmtNum(konf.raw.video.udredning)} t udredning, ${fmtNum(konf.raw.video.intervention)} t intervention.</p>

    <h2>Supervision i perioden</h2>
    ${courses.length ? html`<table class="table"><thead><tr><th>Supervisor</th><th>Type</th><th class="num">Individuel</th><th class="num">Gruppe faktisk</th>
      <th class="num">Gruppe omregnet</th><th class="num">Video</th></tr></thead>
      <tbody>${courses.map((c) => { const pc = perCourse[c.id]; return html`<tr><td>${store.get(c.supervisorId)?.name || "?"}</td><td>${c.external ? "Ekstern" : "Intern"}</td>
        <td class="num">${fmtNum(pc.individual)}</td><td class="num">${fmtNum(pc.groupActual)}</td><td class="num">${fmtNum(pc.groupConverted)}</td><td class="num">${fmtNum(pc.video)}</td></tr>`; })}</tbody>
      <tfoot><tr><th colspan="2">I alt</th><td class="num">${fmtNum(sum("individual"))}</td><td class="num">${fmtNum(sum("groupActual"))}</td>
        <td class="num">${fmtNum(sum("groupConverted"))}</td><td class="num">${fmtNum(sum("video"))}</td></tr></tfoot></table>`
    : html`<p>Ingen supervisionsforløb er knyttet til aftalen.</p>`}

    ${ppu ? html`<h2>Læringsaktiviteter (§ 9, stk. 3 og § 10)</h2>
      <table class="table"><tbody>
        <tr><td>Supervision (faktiske timer)</td><td class="num">${fmtNum(sum("individual") + sum("groupActual"))} t</td></tr>
        <tr><td>Øvrige læringsaktiviteter</td><td class="num">${fmtNum(actHours)} t</td></tr>
        <tr><th>Læringsaktiviteter i alt <small>(krav for hele uddannelsen: ${PPU.learningHours} t)</small></th><td class="num"><strong>${fmtNum(sum("individual") + sum("groupActual") + actHours)} t</strong></td></tr>
        <tr><td>Heraf ekstern supervision <small>(krav: ${PPU.externalHours} t, jf. dog § 10, stk. 2)</small></td><td class="num">${fmtNum(extHours)} t</td></tr>
      </tbody></table>` : ""}

    <h2>Statussamtaler og læringsaktiviteter</h2>
    ${log.length ? html`<table class="table"><thead><tr><th>Dato</th><th>Type</th><th>Titel</th><th class="num">Timer</th></tr></thead>
      <tbody>${log.map((x) => html`<tr><td>${fmtDate(x.date)}</td><td>${x.type === "activity" ? "Læringsaktivitet" : "Statussamtale"}</td>
        <td>${x.title}${o.topics && x.note ? html`<br><small class="pre">${x.note}</small>` : ""}</td><td class="num">${x.hours ? fmtNum(x.hours, 2) : ""}</td></tr>`)}</tbody></table>`
    : html`<p>Ingen registreret i perioden.</p>`}

    ${o.detail ? html`<h2>Bilagsfortegnelse</h2>
      ${atts.length ? html`<table class="table"><thead><tr><th>Nr.</th><th>Dokument</th><th>Type</th><th>Dato</th><th class="num">Størrelse</th></tr></thead>
        <tbody>${atts.map((x, i) => html`<tr><td>${i + 1}</td><td>${x.name}${x.note ? html`<br><small>${x.note}</small>` : ""}</td><td>${x.docType || ""}</td>
          <td>${fmtDate(x.docDate || x.createdAt?.slice(0, 10))}</td><td class="num">${fmtBytes(x.size || 0)}</td></tr>`)}</tbody></table>`
      : html`<p>Ingen bilag.</p>`}` : ""}

    ${st.warnings.length ? html`<h3>Bemærkninger</h3><ul class="small">${st.warnings.map((w) => html`<li>${w.text}</li>`)}</ul>` : ""}

    <h2>Den uddannelsesansvarliges vurdering</h2>
    <p>Undertegnede uddannelsesansvarlige bekræfter, at ovenstående giver et retvisende billede af varighed og forløb af praksisuddannelsen
      i den pågældende uddannelsesaftale${final ? ", og at forløbet er afsluttet" : ""}.</p>
    <div class="write-lines"><span></span><span></span><span></span></div>
    ${signature(a.respExternal ? "ekstern uddannelsesansvarlig" : "uddannelsesansvarlig", a.respName)}
    ${signature("uddannelsessøgende psykolog", s.profile.name)}`;
}

// ------------------------------------------------------------------ view

export function reportView(root, { args, query }) {
  const s = store.snapshot();
  const o = { from: query.get("from") || null, to: query.get("to") || null, topics: query.get("topics") === "1", detail: query.get("detail") !== "0" };
  const [type, id] = args;
  let body;
  let title = "Rapport";
  if (type === "aftale" && store.get(id)?.kind === "agreement") { body = agreementReport(s, store.get(id)); title = store.get(id).title; }
  else if (type === "uddannelsesprogram" && store.get(id)?.kind === "agreement") { body = programReport(s, store.get(id)); title = `Uddannelsesprogram – ${store.get(id).title}`; }
  else if (type === "logbog" && store.get(id)?.kind === "agreement") { body = logbookReport(s, store.get(id), o); title = `Logbog – ${store.get(id).title}`; }
  else if (type === "uddannelsesforloeb" && store.get(id)?.kind === "agreement") { body = progressReport(s, store.get(id), o); title = `Forløbsrapport – ${store.get(id).title}`; }
  else if (type === "forloeb" && store.get(id)?.kind === "course") { body = courseReport(s, store.get(id), o); title = `Supervision – ${courseLabel(store.get(id))}`; }
  else if (type === "arbejde" && store.get(id)?.kind === "workplace") { body = workplaceReport(s, store.get(id), o); title = `Arbejdsforhold – ${store.get(id).name}`; }
  else if (type === "egenterapi" && id) { body = therapyReport(s, id, o); title = `Egenterapi – ${id}`; }
  else { body = totalReport(s, o); title = "Samlet opgørelse"; }
  document.title = `${title} – Supervisionsregnskab`;
  mount(root, html`
    <div class="report-toolbar no-print">
      <a class="btn ghost" href="${["aftale", "uddannelsesforloeb", "uddannelsesprogram", "logbog"].includes(type) && id ? `#/aftaler/${id}` : "#/rapporter"}">← Tilbage</a>
      <button class="btn primary" id="print">Udskriv / Gem som PDF</button>
    </div>
    <article class="report">${body}
      <footer class="report-foot">Dannet med Supervisionsregnskab ${fmtDate(today())}. Beregningerne er vejledende; Styrelsen for Patientsikkerhed træffer afgørelse.</footer>
    </article>`);
  root.querySelector("#print").onclick = () => window.print();
}
