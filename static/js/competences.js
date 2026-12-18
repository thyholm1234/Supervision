// De 12 kompetencer og delmål i praksisuddannelsen (målbeskrivelsen), som de er gengivet i Logbog for psykologers praksisuddannelse
// (høringsversion december 2026). Ingen afhængigheder, så modulet kan testes uden browser.

export const LEVELS = [
  { n: 1, label: "Niveau 1", text: "Udfører centrale dele af kompetencen med superviseret støtte. Anvender relevante begreber og metoder samt integrerer teori, metode og praksis." },
  { n: 2, label: "Niveau 2", text: "Udfører kompetencen selvstændigt i kendte og afgrænsede situationer. Kan begrunde valg af metode." },
  { n: 3, label: "Niveau 3", text: "Udfører kompetencen selvstændigt, fleksibelt og ansvarligt. Kan håndtere komplekse problemstillinger. Evaluerer egen praksis og tilpasser indsatsen på baggrund af ny information, bl.a. ved at opsøge relevant supervision. På niveau 3 er kompetencen opnået." },
];

export const COMPETENCES = [
  { n: 1, name: "Behovsidentifikation, opgave-/kontraktafklaring og målsætning", goals: [
    "Identificere, vurdere og analysere klientens problemstilling, behov, ressourcer og risici",
    "Indsamle relevante oplysninger om klientens kontekst med henblik på at kvalificere den videre psykologfaglige vurdering og handling",
    "Afklare formål, forventninger, roller og rammer samt indgå en psykologfaglig aftale med klienten",
    "Fastlægge relevante, realistiske og evaluerbare mål for den psykologfaglige indsats samt specificere kriterier for løbende og afsluttende evaluering"] },
  { n: 2, name: "Planlægning og design af udredning, intervention og psykologfaglige ydelser", goals: [
    "Planlægge, overveje og begrunde relevansen af valgte udrednings- og interventionsmetoder samt psykologfaglige ydelser under hensyntagen til klientens behov, kontekst og de aftalte mål på baggrund af en relevant problemforståelse og i dialog med klienten"] },
  { n: 3, name: "Gennemførelse af psykologiske udredninger eller interventioner", goals: [
    "Gennemføre psykologiske udredninger",
    "Implementere psykologiske interventioner eller ydelser for eller med klienter i forskellige kontekster. Dette kan omfatte pilotstudier"] },
  { n: 4, name: "Evaluering", goals: [
    "Evaluere proceskarakteristika samt resultater og virkninger af psykologiske udredninger, interventioner eller ydelser og kan ved behov revidere fremgangsmåderne og ved afslutningen. Det kan indebære at starte processen igen"] },
  { n: 5, name: "Kompetencer vedrørende etik, professionelle standarder og lovgivning", goals: [
    "Anvende relevante etiske principper og overholde relevante love, regler og forskrifter i egen professionelle praksis og adfærd",
    "Identificere, registrere og håndtere etiske dilemmaer og afvigelser fra professionelle standarder i egen professionelle praksis og forskning ved hjælp af en hensigtsmæssig beslutningstagnings- og kvalitetsstyringstilgang",
    "Anerkende relevansen og betydningen af etiske regelsæt og professionelle standarder som grundlag for professionel adfærd, forskning og praksis",
    "Yde støtte, rådgivning og konsultation til kolleger i etiske spørgsmål",
    "Udøve psykologfaglig virksomhed med omhu og samvittighedsfuldhed og efterleve de rettigheder og pligter, der følger af den sundhedsfaglige autorisation"] },
  { n: 6, name: "Kommunikations- og relationskompetencer (arbejdsalliancen)", goals: [
    "Etablere en arbejdsalliance med klienten",
    "Anerkende andres perspektiver og erfaringer",
    "Udtrykke egne tanker og faglige bidrag samt dele information med klienten",
    "Håndtere professionelle og personlige grænser på en hensigtsmæssig måde"] },
  { n: 7, name: "Kompetencer vedrørende løbende professionel udvikling", goals: [
    "Vedligeholde professionelle kompetencer",
    "Tilegne sig og anvende ny viden samt udvikle egne færdigheder i takt med faglig og teknologisk udvikling",
    "Ændre praksiskrav, når det er nødvendigt",
    "Søge livslang læring",
    "Deltage i supervision",
    "Dele viden og lære gennem samarbejde med andre psykologer og fagpersoner"] },
  { n: 8, name: "Kompetencer vedrørende videnskab og forskning", goals: [
    "Indgå i evidensbaseret beslutningstagning, kritisk ræsonnement og integrere den bedst tilgængelige videnskabelige og kontekstuelle ekspertise i praksis",
    "Anvende informerede og videnskabeligt etablerede redskaber og strategier til udredning, intervention, supervision og konsultation",
    "Holde sig kritisk og refleksivt informeret om fremskridt inden for eget fagområde, psykologisk videnskab overordnet samt andre videnskaber"] },
  { n: 9, name: "Samarbejds- og organisationskompetencer", goals: [
    "Arbejde effektivt og konstruktivt sammen med og konsultere kolleger samt andre fagpersoner for at levere sikre, klientcentrerede ydelser af høj kvalitet",
    "Vurdere, i hvilke opgaver og kontekster de besidder ekspertise, og hvor det forventes, at de påtager sig ledelsesfunktioner",
    "Udføre selvledelse og tage ansvar fx i prioritering af egen tid og arbejdsopgaver"] },
  { n: 10, name: "Kompetencer vedrørende individuelle og kulturelle forskelle", goals: [
    "Identificere, anerkende og respektere forskellighed, herunder kulturel baggrund",
    "Reflektere kritisk over, hvordan egne værdier, overbevisninger og erfaringer påvirker den professionelle adfærd over for klienter og andre, herunder hvilken betydning egen adfærd har for andre",
    "Kritisk reflektere over psykologiens mulige bias som fag og undgå stereotypisering af individer, der tilhører forskellige grupper",
    "Tage højde for forskelligheder med udgangspunkt i klientens perspektiv og ønsker. Det kan indebære at inddrage fx kognitivt niveau og sociokulturelle faktorer såsom køn, kønsidentitet, kultur, sprog, religion, alder, familiekontekst, seksuel orientering, majoritets-/minoritetsposition i samfundet m.m. Disse faktorer påvirker personlighed, værdier, verdensopfattelse, relationer, psykopatologi og holdninger til behandling, og indgår i en samlet vurdering. På den baggrund kan psykologen foretage individuelle tilpasninger målrettet den enkelte klient"] },
  { n: 11, name: "Kompetencer i anvendelse af digitale teknologier", goals: [
    "Anvende relevante digitale teknologier i den psykologfaglige praksis, herunder digitale kommunikations- og dokumentationsløsninger samt digitale redskaber til udredning, behandling, rådgivning og anden psykologfaglig opgaveløsning, under hensyntagen til krav om journalføring, digital sikkerhed og databeskyttelse",
    "Tilpasse brugen af digitale teknologier til klientens behov og den konkrete opgave"] },
  { n: 12, name: "Selvrefleksions- og egenomsorgskompetencer", goals: [
    "Reflektere over egne tanker, adfærd, attituder og fordomme og hvilken indflydelse det har på klienten",
    "Vurdere personlige behov, ressourcer, belastninger og risikofaktorer med henblik på at forebygge, at de påvirker den professionelle dømmekraft og opgavevaretagelse",
    "Genkende og korrigere fejl, såsom tab af professionel distance eller upartiskhed",
    "Indgå i aktiviteter, som bidrager til egenomsorg som fx supervision, kollegial sparring, refleksion over egne reaktioner og grænser samt, hvor relevant, egenterapi"] },
];

/**
 * Logbogens fremdrift for en uddannelsesaftale `a`.
 * a.progress["<kompetence>.<delmål-index>"] = { 1: {by, authId, date}, 2: {...}, 3: {...} }
 * a.approved["<kompetence>"] = { by, authId, date }
 */
export function logbookStatus(a) {
  const progress = a.progress || {};
  const approved = a.approved || {};
  const items = COMPETENCES.map((c) => {
    const goals = c.goals.map((text, i) => {
      const p = progress[`${c.n}.${i}`] || {};
      const level = p[3] ? 3 : p[2] ? 2 : p[1] ? 1 : 0;
      return { i, text, level, p };
    });
    const atLevel3 = goals.filter((g) => g.level === 3).length;
    const complete = atLevel3 === goals.length;
    const ap = approved[c.n] || null;
    return { ...c, goals, atLevel3, complete, approved: ap, canApprove: complete && !ap };
  });
  return {
    items,
    goalsTotal: items.reduce((t, c) => t + c.goals.length, 0),
    goalsAt3: items.reduce((t, c) => t + c.atLevel3, 0),
    approvedCount: items.filter((c) => c.approved).length,
    // godkendt uden at alle delmål er på niveau 3 (fx hvis et niveau er fjernet igen)
    inconsistent: items.filter((c) => c.approved && !c.complete).map((c) => c.n),
  };
}

// ------------------------------------------------------------------ registrering (valideres, så indtastningen følger logbogens regler)

const key = (comp, goal) => `${comp}.${goal}`;

/** Registrér et progressionsniveau (1–3) for et delmål. Kaster en Error med dansk tekst, hvis registreringen ikke er gyldig. */
export function setLevel(a, comp, goal, level, { by, authId = "", supId = null, date }, today = null) {
  const c = COMPETENCES.find((x) => x.n === comp);
  if (!c || !c.goals[goal]) throw new Error("Ukendt delmål.");
  if (![1, 2, 3].includes(level)) throw new Error("Ukendt niveau.");
  if (!by || !by.trim()) throw new Error("Angiv supervisorens navn.");
  if (!date) throw new Error("Angiv dato.");
  if (today && date > today) throw new Error("Datoen ligger i fremtiden.");
  const progress = { ...(a.progress || {}) };
  const p = { ...(progress[key(comp, goal)] || {}) };
  if (level > 1 && !p[level - 1]) throw new Error(`Niveau ${level - 1} skal være registreret, før niveau ${level} kan registreres.`);
  if (level > 1 && date < p[level - 1].date) throw new Error(`Niveau ${level} kan ikke ligge før niveau ${level - 1} (${p[level - 1].date}).`);
  if (p[level + 1] && date > p[level + 1].date) throw new Error(`Niveau ${level} kan ikke ligge efter niveau ${level + 1} (${p[level + 1].date}).`);
  p[level] = { by: by.trim(), authId: authId || "", supId, date };
  progress[key(comp, goal)] = p;
  return { progress, approved: pruneApproved(a, progress) };
}

/** Fjern et niveau og alle højere niveauer for delmålet. En godkendelse af kompetencen bortfalder, hvis den ikke længere er opfyldt. */
export function clearLevel(a, comp, goal, level) {
  const progress = { ...(a.progress || {}) };
  const p = { ...(progress[key(comp, goal)] || {}) };
  for (const l of [1, 2, 3]) if (l >= level) delete p[l];
  progress[key(comp, goal)] = p;
  return { progress, approved: pruneApproved(a, progress) };
}

function pruneApproved(a, progress) {
  const approved = { ...(a.approved || {}) };
  const st = logbookStatus({ progress, approved });
  for (const c of st.items) if (approved[c.n] && !c.complete) delete approved[c.n];
  return approved;
}

/** Supervisor godkender en samlet kompetence, når alle delmål er på niveau 3. Supervisoren skal opfylde kravene (§ 12, stk. 2) og have Autorisations-ID. */
export function approveCompetence(a, comp, sup, date, today = null) {
  const item = logbookStatus(a).items.find((c) => c.n === comp);
  if (!item) throw new Error("Ukendt kompetence.");
  if (!item.complete) throw new Error("Alle delmål i kompetencen skal være opnået på niveau 3, før den kan godkendes.");
  if (!sup?.name) throw new Error("Vælg supervisor.");
  if (sup.qualified === false) throw new Error(`${sup.name} er ikke markeret som kvalificeret supervisor (§ 12, stk. 2).`);
  if (!sup.authId) throw new Error(`Autorisations-ID mangler på ${sup.name}. Tilføj det under Forløb, da logbogen kræver det ved godkendelse.`);
  if (!date) throw new Error("Angiv dato.");
  if (today && date > today) throw new Error("Datoen ligger i fremtiden.");
  const last = item.goals.map((g) => g.p[3].date).sort().pop();
  if (date < last) throw new Error(`Godkendelsen kan ikke ligge før sidste delmål på niveau 3 (${last}).`);
  return { ...(a.approved || {}), [comp]: { by: sup.name, authId: sup.authId, supId: sup.id || null, date } };
}
