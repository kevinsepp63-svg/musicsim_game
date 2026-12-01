(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const canvas = $("#gameCanvas");
  const ctx = canvas.getContext("2d");
  const WORLD_SCALE = 11;
  const savePrefix = "musicSim.browser.save.";

  const items = {
    bread: { name: "Sai", price: 1.5, hunger: 22, happiness: 1 },
    pasta: { name: "Pasta ja kaste", price: 3.2, hunger: 40, happiness: 2 },
    readymeal: { name: "Valmistoit", price: 5.5, hunger: 55, happiness: 5 },
    noodles: { name: "Kiirnuudlid", price: 0.9, hunger: 25, happiness: -1 },
    energydrink: { name: "Energiajoog", price: 2, hunger: 2, energy: 20, stress: 3 },
    fruit: { name: "Puuviljad", price: 2.8, hunger: 18, energy: 6, happiness: 3, stress: -2 },
    usedpc: { name: "Kasutatud lauaarvuti", price: 420, equipment: "computer" },
    laptop: { name: "Soodne sülearvuti", price: 650, equipment: "computer" },
    headphones: { name: "Lihtsad kõrvaklapid", price: 35, equipment: "headphones" }
  };
  const vehicleCatalog = {
    bicycle: { name: "Linnajalgratas", type: "bicycle", price: 180, speed: 7, color: "#b7c77a" },
    motorcycle: { name: "Kasutatud mootorratas", type: "motorcycle", price: 1400, speed: 16, color: "#b9544e" },
    hatchback: { name: "Kasutatud luukpära", type: "car", price: 2400, speed: 12, color: "#4778a8" }
  };
  const venues = {
    openMic: { name: "Avatud mikrofon", description: "Väike lavaklubi · turvaline esimene esinemine", capacity: 50, ticketPrice: 3, fee: 0, minFans: 0, minFame: 0, baseAudience: 12, fanWeight: 0.035, fameWeight: 1 },
    club: { name: "Linnaklubi", description: "Öine klubi · suurem publik ja parem piletitulu", capacity: 180, ticketPrice: 8, fee: 45, minFans: 50, minFame: 5, baseAudience: 18, fanWeight: 0.08, fameWeight: 1.6 },
    festival: { name: "Suvefestival", description: "Välilava · suur publik ja kallim korraldustasu", capacity: 1200, ticketPrice: 12, fee: 180, minFans: 500, minFame: 25, baseAudience: 70, fanWeight: 0.14, fameWeight: 5 }
  };
  const jobs = {
    warehouse: { title: "Laotööline", description: "Liiguta laos kaste.", wage: 10.5, start: 8, length: 6, tasks: 8, taskName: "Tõsta kast", promotion: 5, raise: 0.08 },
    cleaner: { title: "Koristaja", description: "Õhtune koristustöö. Lühem vahetus.", wage: 9.5, start: 17, length: 4, tasks: 6, taskName: "Puhasta põrand", promotion: 6, raise: 0.07 }
  };
  const discoverySpots = {
    recordAlley: {
      label: "Plaadituru allee", x: 14, y: -7.5,
      story: "Kohalikud DJ-d vahetavad siin haruldasi plaate ja kontakte.",
      reward: { cash: 20, fans: 2, fame: 0.3 }
    },
    parkCypher: {
      label: "Pargi cypher", x: 33, y: -7.5,
      story: "Pargis toimub spontaanne räpiring. Sinu biit paneb rahva kaasa elama.",
      reward: { cash: 0, fans: 8, fame: 0.5 }
    },
    rooftop: {
      label: "Katuseterrass", x: 88, y: -7.5,
      story: "Linnatuledest avaneb vaade, mida sa albumikaanele otsisid.",
      reward: { cash: 15, fans: 1, fame: 0.4 }
    }
  };
  const locations = [
    { id: "bed", x: -2.6, y: -1.8, label: "Voodi", prompt: "Maga järgmise hommikuni" },
    { id: "shower", x: 3.1, y: -2.3, label: "Dušš", prompt: "Võta dušš" },
    { id: "fridge", x: 3.3, y: 0.5, label: "Külmkapp", prompt: "Söö kodus" },
    { id: "computer", x: -2.8, y: 1.2, label: "Töölaud", prompt: "Kasuta arvutit" },
    { id: "bills", x: 0.2, y: -2.6, label: "Arvelaud", prompt: "Maksa arveid" },
    { id: "atm", x: 3.8, y: 3.6, label: "Pangaautomaat", prompt: "Sularaha ja kaart" },
    { id: "market", x: 24, y: 2.5, label: "Supermarketi kassa", prompt: "Osta toidukaupu" },
    { id: "electronics", x: 40, y: -0.5, label: "Elektroonikapood", prompt: "Osta arvuti" },
    { id: "venue", x: 45, y: -7.4, label: "Neoonklubi", prompt: "Vaata esinemisi" },
    ...Object.entries(discoverySpots).map(([discoveryId, spot]) => ({
      id: "discovery", discoveryId, x: spot.x, y: spot.y, label: spot.label, prompt: "Uuri linna"
    })),
    { id: "jobdesk", x: 55.5, y: 3, label: "Lao personalilaud", prompt: "Töökohad ja vahetus" },
    { id: "dealer", x: 80, y: 3, label: "Sõidukite müügisalong", prompt: "Vaata sõidukeid" },
    { id: "station", x: 58, y: -2.5, label: "Tööjaam", prompt: "Tee tööülesanne" },
    { id: "station", x: 61, y: -2.5, label: "Tööjaam", prompt: "Tee tööülesanne" },
    { id: "station", x: 58, y: 0.5, label: "Tööjaam", prompt: "Tee tööülesanne" },
    { id: "station", x: 61, y: 0.5, label: "Tööjaam", prompt: "Tee tööülesanne" },
    { id: "station", x: 64, y: -1, label: "Tööjaam", prompt: "Tee tööülesanne" }
  ];
  const buildings = [
    { x: 0, y: 0, w: 8, h: 6, name: "KODU", color: "#bcae91", type: "home" },
    { x: 20, y: 0, w: 12, h: 10, name: "SUPERMARKET", color: "#79997b", type: "shop" },
    { x: 40, y: 0, w: 10, h: 8, name: "ELEKTROONIKA", color: "#7189ac", type: "shop" },
    { x: 45, y: -7.4, w: 12, h: 6, name: "NEOONKLUBI", color: "#754c88", type: "venue" },
    { x: 60, y: 0, w: 14, h: 10, name: "LINNA LAOHOONE", color: "#a18a69", type: "work" },
    { x: 80, y: 0, w: 12, h: 10, name: "SÕIDUKID", color: "#917e71", type: "dealer" }
  ];
  const appearanceChoices = {
    presentation: ["Mehelik", "Naiselik", "Androgüünne"],
    hairstyle: ["Lühike", "Lokid", "Pikad", "Kiilas"],
    clothes: ["Sinine", "Roheline", "Punane", "Must"],
    accessory: ["Puudub", "Prillid", "Müts", "Kõrvarõngad"],
    skinTone: [
      { name: "Hele", value: "#f1c99e" },
      { name: "Soe", value: "#d99b70" },
      { name: "Oliiv", value: "#b87551" },
      { name: "Tume", value: "#70442f" }
    ]
  };
  const outfitColors = { Sinine: "#457ab7", Roheline: "#4b946f", Punane: "#c75b58", Must: "#343b49" };
  const pedestrians = [
    { x: -8, speed: 0.55, direction: 1, color: "#d77962", skin: "#d99b70" },
    { x: 11, speed: 0.42, direction: -1, color: "#d4bd78", skin: "#f1c99e" },
    { x: 28, speed: 0.62, direction: 1, color: "#718fc5", skin: "#70442f" },
    { x: 49, speed: 0.48, direction: -1, color: "#ad79b6", skin: "#b87551" },
    { x: 72, speed: 0.51, direction: 1, color: "#68a78d", skin: "#d99b70" }
  ];
  const traffic = [
    { x: -18, y: 11.6, speed: 5.2, color: "#d36f62", direction: 1 },
    { x: 37, y: 14.2, speed: 4.1, color: "#77a7d8", direction: -1 }
  ];
  const state = {
    day: 1, hour: 8, player: { x: 0, y: 8.5 }, cash: 500, bank: 0,
    totalIncome: 0, musicRevenue: 0, ledger: [], inventory: {},
    needs: { hunger: 80, energy: 90, hygiene: 85, stress: 10, happiness: 60 },
    jobId: "", jobLevel: 0, shiftsWorked: 0, jobShiftsWorked: 0, onShift: false, tasksDone: 0,
    shiftEndAbs: 0, overdueRent: 0, overdueElectricity: 0,
    playerName: "Mängija",
    appearance: { presentation: "Androgüünne", hairstyle: "Lühike", clothes: "Sinine", accessory: "Puudub", skinTone: "#d99b70" },
    vehicles: [], drivingVehicleId: "",
    fans: 0, fame: 0, releases: [], concertsPerformed: 0, lastConcertDay: 0,
    discoveries: {}, investments: { studio: false, beatStore: false, merchStand: false },
    selectedDiscoveryId: "",
    project: freshProject(), activeStep: -1, walkPhase: 0, facing: 0,
    payByCard: false, panel: "", phoneTab: "Pank", nearby: null
  };
  const investments = {
    studio: {
      name: "Akustiline stuudiouuendus", price: 250, requires: "computer",
      description: "Püsiv +8% biidikvaliteedi boonus igale uuele loole."
    },
    beatStore: {
      name: "Digitaalne beatipood", price: 450, requires: "release",
      description: "Müüb biite iga mängupäev. Tulu kasvab kvaliteedi ja fännibaasiga."
    },
    merchStand: {
      name: "Kontserdi müügilett", price: 320, requires: "concert",
      description: "Teenib lisaraha iga tulevase kontserdi publikult."
    }
  };
  let audioContext = null;
  let playTimer = 0;
  let toastTimer = 0;
  let lastFrame = 0;
  let routeDestination = null;

  function freshProject() {
    return {
      title: "Esimene biit", genre: "Hip-hop", tempo: 120,
      drums: { kick: Array(16).fill(false), snare: Array(16).fill(false), hihat: Array(16).fill(false), clap: Array(16).fill(false) },
      notes: []
    };
  }

  function money(amount) { return `€${Number(amount || 0).toFixed(2)}`; }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function absHour() { return (state.day - 1) * 24 + state.hour; }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function notify(message) {
    const toast = $("#toast");
    toast.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ""; }, 4200);
  }

  function record(amount, note, category) {
    state.ledger.push({ day: state.day, amount, note, category });
    if (state.ledger.length > 500) state.ledger.shift();
    refreshHud();
  }

  function earn(amount, note, category = "Palk") {
    if (amount <= 0) return;
    state.bank += amount;
    state.totalIncome += amount;
    if (category === "Muusika") state.musicRevenue += amount;
    record(amount, note, category);
  }

  function spend(amount, note, category, useCard = state.payByCard) {
    if (amount <= 0) return true;
    const account = useCard ? "bank" : "cash";
    if (state[account] < amount) {
      notify(useCard ? "Pangakontol pole piisavalt raha." : "Sularaha pole piisavalt. Võta automaadist raha või maksa kaardiga.");
      return false;
    }
    state[account] -= amount;
    record(-amount, note, category);
    return true;
  }

  function autoPay(amount, note, category) {
    if (state.cash + state.bank < amount) return false;
    const fromBank = Math.min(state.bank, amount);
    state.bank -= fromBank;
    state.cash -= amount - fromBank;
    record(-amount, note, category);
    return true;
  }

  function changeNeeds(changes) {
    for (const [key, amount] of Object.entries(changes)) state.needs[key] = clamp(state.needs[key] + amount, 0, 100);
    refreshHud();
  }

  function advanceTime(hours) {
    let remaining = Math.max(0, hours);
    while (remaining > 0.00001) {
      const step = Math.min(remaining, 1 - (state.hour % 1) || 1);
      state.hour += step;
      remaining -= step;
      if (state.hour >= 24 - 0.00001) {
        state.hour = 0;
        state.day++;
        onNewDay();
      }
      if (Math.abs(state.hour - Math.round(state.hour)) < 0.00001) onHour();
      finishShiftIfDue();
    }
    refreshHud();
  }

  function onHour() {
    const n = state.needs;
    n.hunger = clamp(n.hunger - 4, 0, 100);
    n.energy = clamp(n.energy - 3.5, 0, 100);
    n.hygiene = clamp(n.hygiene - 2, 0, 100);
    const neglect = (n.hunger < 25 ? 1 : 0) + (n.energy < 25 ? 1 : 0) + (n.hygiene < 25 ? 1 : 0);
    n.stress = clamp(n.stress + neglect * 2 - 0.3, 0, 100);
    n.happiness = clamp(n.happiness - neglect * 1.5 - n.stress * 0.01, 0, 100);
  }

  function onNewDay() {
    if (state.day > 1 && (state.day - 1) % 30 === 0) {
      if (!autoPay(300, "Üür", "Üür")) {
        state.overdueRent += 300;
        notify("Üüri maksmiseks pole piisavalt raha. Arve kasvab võlaks.");
      }
      const electricity = 25 + (ownsEquipment("computer") ? 15 : 0);
      if (!autoPay(electricity, "Elekter", "Arved")) {
        state.overdueElectricity += electricity;
        notify("Elektriarvet ei saanud maksta. Arve kasvab võlaks.");
      }
    }
    if (state.overdueRent + state.overdueElectricity > 0) {
      changeNeeds({ happiness: -3, stress: 6 });
      notify(`Sul on tasumata arveid ${money(state.overdueRent + state.overdueElectricity)}. Maksa need kodus arvelaual.`);
    }
    processReleasedMusic();
    processInvestments();
    saveGame(0, true);
  }

  function processInvestments() {
    if (!state.investments.beatStore || !state.releases.length) return;
    const bestQuality = Math.max(...state.releases.map((release) => release.quality));
    const sales = Math.round((1 + state.fans * 0.02 + state.fame * 0.1) * bestQuality * 100) / 100;
    if (sales > 0) earn(sales, "Digitaalne beatipood: litsentsitasu", "Muusika");
  }

  function processReleasedMusic() {
    state.releases.forEach((release) => {
      const age = Math.max(0, state.day - release.releaseDay);
      const demand = Math.max(0.45, 1 - age / 220);
      const promotion = release.promoDays > 0 ? 2.4 : 1;
      const streamsToday = Math.max(0, Math.round((180 + state.fans * 0.06 + state.fame * 20) *
        release.quality * (release.popularity / 50) * demand * promotion));
      release.streams += streamsToday;
      release.popularity = clamp(release.popularity + release.quality * 0.4 - 0.15, 0, 100);
      if (release.promoDays > 0) release.promoDays--;

      const royalties = Math.round(streamsToday * 0.01 * 100) / 100;
      release.revenue += royalties;
      if (royalties > 0) earn(royalties, `"${release.title}" voogedastus`, "Muusika");
      state.fans += Math.floor(streamsToday / 20);
      state.fame = clamp(state.fame + streamsToday / 150, 0, 100);
    });
  }

  function performance() {
    const n = state.needs;
    const basic = (n.hunger + n.energy + n.hygiene) / 300;
    const mood = (n.happiness / 100) * 0.3 + (1 - n.stress / 100) * 0.2;
    return clamp(0.4 + basic * 0.4 + mood * 0.4, 0.4, 1);
  }

  function currentJob() { return jobs[state.jobId] || null; }
  function activeVehicle() { return state.vehicles.find((vehicle) => vehicle.id === state.drivingVehicleId) || null; }
  function currentWage() {
    const job = currentJob();
    return job ? job.wage * (1 + state.jobLevel * job.raise) : 0;
  }
  function ownsEquipment(key) {
    return Object.entries(state.inventory).some(([id, count]) => count > 0 && items[id] && items[id].equipment === key);
  }
  function inventoryCount(id) { return state.inventory[id] || 0; }

  function investmentLock(investment) {
    if (state.investments[investment.id]) return "Investeeritud";
    if (investment.requires === "computer" && !ownsEquipment("computer")) return "Vajab arvutit";
    if (investment.requires === "release" && !state.releases.length) return "Vajab avaldatud lugu";
    if (investment.requires === "concert" && !state.concertsPerformed) return "Vajab esimest esinemist";
    const balance = state.payByCard ? state.bank : state.cash;
    if (balance < investment.price) return `Valitud kontol pole ${money(investment.price)}`;
    return "";
  }

  function buyInvestment(id) {
    const investment = investments[id];
    if (!investment) return;
    const lock = investmentLock({ ...investment, id });
    if (lock) { notify(lock); return; }
    if (!spend(investment.price, investment.name, "Investeering")) return;
    state.investments[id] = true;
    saveGame(0, true);
    notify(`Investeerisid: ${investment.name}.`);
    renderPanel();
    refreshHud();
  }

  function discoverLocation(id) {
    const spot = discoverySpots[id];
    if (!spot) { notify("Seda paika ei leitud."); return; }
    if (state.discoveries[id]) { notify("Oled selle paiga juba avastanud."); return; }
    state.discoveries[id] = true;
    const { cash, fans, fame } = spot.reward;
    if (cash > 0) earn(cash, `Avastus: ${spot.label}`, "Avastus");
    state.fans += fans;
    state.fame = clamp(state.fame + fame, 0, 100);
    changeNeeds({ happiness: 5, stress: -2 });
    advanceTime(0.25);
    saveGame(0, true);
    notify(`Avastasid ${spot.label}: ${spot.story} +${fans} fänni · +${fame.toFixed(1)} kuulsust.`);
    renderPanel();
    refreshHud();
  }

  function finishShiftIfDue() {
    const job = currentJob();
    if (!state.onShift || !job || absHour() < state.shiftEndAbs) return;
    state.onShift = false;
    const completion = clamp(state.tasksDone / job.tasks, 0, 1);
    const pay = Math.round(job.length * currentWage() * completion * performance() * 100) / 100;
    if (pay > 0) earn(pay, `${job.title} vahetus`);
    state.shiftsWorked++;
    state.jobShiftsWorked++;
    notify(`Vahetus läbi. Ülesanded ${state.tasksDone}/${job.tasks}, töövõime ${Math.round(performance() * 100)}% — teenisid ${money(pay)}.`);
    if (state.jobShiftsWorked % job.promotion === 0) {
      state.jobLevel++;
      notify(`Ametikõrgendus! Tunnipalk nüüd ${money(currentWage())}.`);
    }
    changeNeeds({ happiness: completion >= 1 ? 3 : -2 });
  }

  function recordLabel(location) {
    if (location.id === "market" && (state.hour < 7 || state.hour >= 22)) return "Supermarket on suletud (07:00–22:00).";
    if (location.id === "electronics" && (state.hour < 10 || state.hour >= 20)) return "Elektroonikapood on suletud (10:00–20:00).";
    return location.prompt;
  }

  function nearestLocation() {
    const active = activeVehicle();
    if (active) {
      return {
        location: { id: "vehicle-exit", x: state.player.x, y: state.player.y, label: active.name, prompt: "Välju sõidukist" },
        distance: 0
      };
    }

    let nearest = null;
    let nearestDistance = Infinity;
    for (const location of locations) {
      const distance = Math.hypot(location.x - state.player.x, location.y - state.player.y);
      if (distance < nearestDistance) { nearest = location; nearestDistance = distance; }
    }
    state.vehicles.forEach((vehicle) => {
      if (vehicle.id === state.drivingVehicleId) return;
      const distance = Math.hypot(vehicle.x - state.player.x, vehicle.y - state.player.y);
      if (distance < nearestDistance) {
        nearest = { id: "vehicle", x: vehicle.x, y: vehicle.y, label: vehicle.name, prompt: "Istu sõidukisse", vehicleId: vehicle.id };
        nearestDistance = distance;
      }
    });
    return nearestDistance <= 3.8 ? { location: nearest, distance: nearestDistance } : null;
  }

  function setPanel(panel, title) {
    state.panel = panel;
    $("#modalTitle").textContent = title;
    $("#modal").hidden = false;
    renderPanel();
  }

  function closePanel() {
    state.panel = "";
    $("#modal").hidden = true;
    stopMusic();
  }

  function interact() {
    const nearby = nearestLocation();
    if (!nearby) { notify("Siin pole midagi, millega suhelda."); return; }
    const { location } = nearby;
    if ((location.id === "market" && (state.hour < 7 || state.hour >= 22)) ||
        (location.id === "electronics" && (state.hour < 10 || state.hour >= 20))) {
      notify(recordLabel(location));
      return;
    }
    switch (location.id) {
      case "bed": setPanel("bed", "Sinu voodi"); break;
      case "shower": setPanel("shower", "Vannituba"); break;
      case "fridge": setPanel("kitchen", "Köök"); break;
      case "computer":
        if (!ownsEquipment("computer")) notify("Sul pole veel arvutit. Osta see elektroonikapoest.");
        else setPanel("music", "Biiditegija");
        break;
      case "bills": setPanel("bills", "Igakuised arved"); break;
      case "atm": setPanel("atm", "Pangaautomaat"); break;
      case "market": setPanel("market", "Supermarket"); break;
      case "electronics": setPanel("electronics", "Elektroonikapood"); break;
      case "jobdesk": setPanel("jobdesk", "Linnaladu — personalilaud"); break;
      case "station": doWorkTask(); break;
      case "venue": setPanel("venue", "Neoonklubi — esinemised"); break;
      case "discovery":
        state.selectedDiscoveryId = location.discoveryId;
        setPanel("discovery", discoverySpots[location.discoveryId].label);
        break;
      case "dealer": setPanel("dealer", "Sõidukite müügisalong"); break;
      case "vehicle": enterVehicle(location.vehicleId); break;
      case "vehicle-exit": exitVehicle(); break;
      default: break;
    }
  }

  function buyVehicle(catalogId) {
    const model = vehicleCatalog[catalogId];
    if (!model) return;
    if (state.vehicles.some((vehicle) => vehicle.catalogId === catalogId)) {
      notify("Sul on see sõiduk juba olemas.");
      return;
    }
    if (!spend(model.price, model.name, "Transport", state.payByCard)) return;
    const vehicle = {
      id: `${catalogId}-${Date.now()}`,
      catalogId,
      name: model.name,
      type: model.type,
      price: model.price,
      speed: model.speed,
      color: model.color,
      x: 88,
      y: 7,
      facing: -Math.PI / 2
    };
    state.vehicles.push(vehicle);
    state.player.x = vehicle.x;
    state.player.y = vehicle.y;
    state.drivingVehicleId = vehicle.id;
    state.facing = vehicle.facing;
    notify(`Ostsid ${model.name}. Vajuta W-ga sõitmiseks; E-ga saad väljuda.`);
    renderPanel();
    refreshHud();
  }

  function enterVehicle(vehicleId) {
    const vehicle = state.vehicles.find((item) => item.id === vehicleId);
    if (!vehicle) { notify("Sõidukit ei leitud."); return; }
    state.drivingVehicleId = vehicle.id;
    state.player.x = vehicle.x;
    state.player.y = vehicle.y;
    state.facing = vehicle.facing || 0;
    notify(`Istusid sõidukisse: ${vehicle.name}.`);
    refreshHud();
  }

  function exitVehicle() {
    const vehicle = activeVehicle();
    if (!vehicle) return;
    vehicle.x = state.player.x;
    vehicle.y = state.player.y;
    state.player.x = clamp(vehicle.x + Math.cos(state.facing) * 1.8, -7, 92);
    state.player.y = clamp(vehicle.y + Math.sin(state.facing) * 1.8, -11, 20);
    state.drivingVehicleId = "";
    notify("Väljusid sõidukist.");
    refreshHud();
  }

  function buyItem(id) {
    const item = items[id];
    if (!item) return;
    if (item.equipment && ownsEquipment(item.equipment)) { notify("Sul on see varustus juba olemas."); return; }
    const category = id in { bread: 1, pasta: 1, readymeal: 1, noodles: 1, energydrink: 1, fruit: 1 } ? "Toit" : "Varustus";
    if (!spend(item.price, item.name, category)) return;
    state.inventory[id] = inventoryCount(id) + 1;
    notify(`Ostsid ${item.name} hinnaga ${money(item.price)}.`);
    renderPanel();
  }

  function canClockIn() {
    const job = currentJob();
    if (!job) return "Sul pole siin töökohta. Kandideeri kõigepealt.";
    if (state.onShift) return "Oled juba vahetuses.";
    const diff = Math.abs((((state.hour - job.start + 12) % 24) + 24) % 24 - 12);
    if (diff > 1) return `Vahetus algab kell ${String(job.start).padStart(2, "0")}:00. Tule tunni jooksul algusajast.`;
    return "";
  }

  function applyJob(id) {
    if (state.onShift) { notify("Vaheta töökohta alles pärast vahetust."); return; }
    state.jobId = id;
    state.jobLevel = 0;
    state.jobShiftsWorked = 0;
    notify(`Said töökoha: ${jobs[id].title} (${money(currentWage())}/h).`);
    renderPanel();
    refreshHud();
  }

  function clockIn() {
    const reason = canClockIn();
    if (reason) { notify(reason); return; }
    const job = currentJob();
    state.onShift = true;
    state.tasksDone = 0;
    state.shiftEndAbs = absHour() + job.length;
    notify(`Vahetus algas. Tee ${job.tasks} ülesannet tööjaamades.`);
    renderPanel();
    refreshHud();
  }

  function doWorkTask() {
    const job = currentJob();
    if (!state.onShift || !job) { notify("Kõigepealt löö personalilauas tööle sisse."); return; }
    if (state.tasksDone >= job.tasks) { notify("Kõik ülesanded on tehtud — oota vahetuse lõpuni."); return; }
    state.tasksDone++;
    changeNeeds({ hunger: -1.5, energy: -2.5, hygiene: -1, stress: 0.8 });
    notify(`${job.taskName}: ${state.tasksDone}/${job.tasks}`);
    advanceTime(job.length / job.tasks * 0.9);
    refreshHud();
  }

  function sleep() {
    if (state.onShift) { notify("Vahetuse ajal magada ei saa."); return; }
    const hour = state.hour;
    if (hour > 7 && hour < 20 && state.needs.energy > 70) { notify("Sa pole veel väsinud. Proovi õhtul."); return; }
    let hours = 7 - hour;
    if (hours <= 0) hours += 24;
    let remaining = hours;
    while (remaining > 0) {
      const step = Math.min(1, remaining);
      advanceTime(step);
      remaining -= step;
    }
    const rest = Math.min(hours, 9);
    changeNeeds({ energy: rest * 11 + 10, happiness: rest > 6 ? 4 : 0, stress: -rest * 2.5 });
    saveGame(0, true);
    notify(`Magasid ${Math.round(hours)} tundi. Automaatsalvestus tehtud.`);
    closePanel();
  }

  function shower() {
    changeNeeds({ hygiene: 80, energy: -5, happiness: 2 });
    advanceTime(0.25);
    notify("Võtsid dušši. Enesetunne on parem.");
    closePanel();
  }

  function eat(id) {
    const item = items[id];
    if (!item || inventoryCount(id) <= 0) return;
    state.inventory[id]--;
    changeNeeds({
      hunger: item.hunger || 0, energy: item.energy || 0,
      hygiene: item.hygiene || 0, happiness: item.happiness || 0, stress: item.stress || 0
    });
    advanceTime(0.25);
    notify(`Sõid: ${item.name}.`);
    renderPanel();
  }

  function payBills() {
    if (state.overdueRent > 0 && autoPay(state.overdueRent, "Maksmata üür", "Üür")) state.overdueRent = 0;
    if (state.overdueElectricity > 0 && autoPay(state.overdueElectricity, "Maksmata elekter", "Arved")) state.overdueElectricity = 0;
    notify(state.overdueRent + state.overdueElectricity > 0 ? `Arveid on veel ${money(state.overdueRent + state.overdueElectricity)}.` : "Kõik arved on makstud.");
    renderPanel();
    refreshHud();
  }

  function moveMoney(kind) {
    const input = $("#amountInput");
    const amount = Number(input.value);
    if (!Number.isFinite(amount) || amount <= 0) { notify("Sisesta positiivne summa."); return; }
    if (kind === "deposit") {
      if (state.cash < amount) { notify("Sularaha pole piisavalt."); return; }
      state.cash -= amount; state.bank += amount;
    } else {
      if (state.bank < amount) { notify("Pangakontol pole piisavalt raha."); return; }
      state.bank -= amount; state.cash += amount;
    }
    refreshHud();
    renderPanel();
  }

  function projectQuality() {
    const drums = Object.values(state.project.drums).reduce((sum, row) => sum + row.filter(Boolean).length, 0);
    return clamp(0.15 + (drums + state.project.notes.length) / 70 + (state.investments.studio ? 0.08 : 0), 0, 1);
  }

  function careerStage() {
    if (state.fame >= 70) return "Superstaar";
    if (state.fame >= 35) return "Professionaal";
    if (state.fame >= 12) return "Sõltumatu produtsent";
    if (state.releases.length || ownsEquipment("computer")) return "Magamistoaprodutsent";
    return "Algaja";
  }

  function careerObjective() {
    const steps = 9;
    if (!state.jobId) {
      return {
        id: "job", step: 1, total: steps, title: "Hangi esimene töö",
        description: "Mine linnalao personalilaua juurde. Vali laotöö või õhtune koristajatöö, et teenida raha stuudio jaoks.",
        targetId: "jobdesk", progress: 0, progressText: "Töökoht ootab"
      };
    }

    const job = currentJob();
    if (state.shiftsWorked < 1) {
      if (state.onShift && job) {
        const progress = clamp(state.tasksDone / job.tasks, 0, 1);
        return {
          id: "shift", step: 2, total: steps, title: "Tee esimene töövahetus",
          description: `Tee laos kõik ${job.tasks} ülesannet. Tasu saad vahetuse lõpus; töövõime mõjutab palka.`,
          targetId: "station", progress, progressText: `Ülesanded ${state.tasksDone}/${job.tasks}`
        };
      }
      if (!job) {
        return {
          id: "shift", step: 2, total: steps, title: "Tee esimene töövahetus",
          description: "Mine linnalao personalilaua juurde ja vali avatud töökoht.",
          targetId: "jobdesk", progress: 0, progressText: "Vali töökoht"
        };
      }
      const startWindow = (job.start + 23) % 24;
      const withinWindow = Math.abs((((state.hour - job.start + 12) % 24) + 24) % 24 - 12) <= 1;
      const nextShift = state.hour <= startWindow ? "täna" : "järgmisel mängupäeval";
      return {
        id: "shift", step: 2, total: steps, title: "Tee esimene töövahetus",
        description: withinWindow
          ? `Vahetus algab kell ${String(job.start).padStart(2, "0")}:00. Mine personalilaua juurde ja löö tööle sisse.`
          : `Järgmine ${job.title.toLocaleLowerCase()} vahetus algab ${nextShift} kell ${String(job.start).padStart(2, "0")}:00. Sisse saab lüüa tund enne või pärast algust.`,
        targetId: "jobdesk", progress: 0, progressText: `Palk ${money(currentWage())}/h`
      };
    }

    if (!ownsEquipment("computer")) {
      const spendable = Math.max(state.cash, state.bank);
      const cost = items.usedpc.price;
      return {
        id: "computer", step: 3, total: steps, title: "Ehita kodustuudio",
        description: `Kasutatud arvuti maksab ${money(cost)}. Hoia see summa ühel kontol; vajadusel liiguta raha pangaautomaadis.`,
        targetId: "electronics", progress: clamp(spendable / cost, 0, 1),
        progressText: `${money(spendable)} ühel kontol / ${money(cost)}`
      };
    }

    if (state.releases.length < 1) {
      const quality = projectQuality();
      const started = quality > 0.15;
      return {
        id: "release", step: 4, total: steps, title: "Avalda esimene lugu",
        description: started
          ? "Sinu biit on alanud. Pane sellele nimi ja avalda lugu, et see jõuaks kuulajateni."
          : "Kasuta kodus arvutit, lisa biidile vähemalt üks trumm või bassinoot ja avalda oma lugu.",
        targetId: "computer", progress: started ? 0.65 : 0,
        progressText: started ? `Biit valmis · kvaliteet ${Math.round(quality * 100)}%` : "Stuudio ootab"
      };
    }

    if (state.concertsPerformed < 1) {
      return {
        id: "concert", step: 5, total: steps, title: "Mängi oma esimene live",
        description: state.hour < 18 && state.hour >= 2
          ? "Neoonklubi avatakse kell 18:00. Mine avatud mikrofoni õhtul; lugu, enesetunne ja publik mõjutavad tulu."
          : "Mine Neoonklubisse ja vali avatud mikrofon. Esinemise pikkus on kaks tundi ning hea enesetunne aitab laval.",
        targetId: "venue", progress: 0, progressText: "Esimene lava ootab"
      };
    }

    if (state.fans < 100) {
      return {
        id: "fans", step: 6, total: steps, title: "Leia esimesed 100 fänni",
        description: "Kuulajad kogunevad iga mängupäev. Reklaami lugu telefoni karjäärirakenduses, et hoogu juurde saada.",
        targetId: "", progress: clamp(state.fans / 100, 0, 1),
        progressText: `${state.fans.toLocaleString("et-EE")} / 100 fänni`
      };
    }

    if (state.fame < 12) {
      return {
        id: "fame-12", step: 7, total: steps, title: "Tõuse sõltumatuks produtsendiks",
        description: "Jätka lugude avaldamist ja kasvata kuulajaskonda. Kuulsus kasvab iga päev koos kuulamistega.",
        targetId: "", progress: clamp(state.fame / 12, 0, 1),
        progressText: `${Math.round(state.fame)} / 12 kuulsust`
      };
    }

    if (state.fame < 35) {
      return {
        id: "fame-35", step: 8, total: steps, title: "Jõua professionaalse tasemeni",
        description: "Ehita oma kuulajaskonda uute lugude ja läbimõeldud reklaamiga.",
        targetId: "", progress: clamp((state.fame - 12) / 23, 0, 1),
        progressText: `${Math.round(state.fame)} / 35 kuulsust`
      };
    }

    if (state.fame < 70) {
      return {
        id: "fame-70", step: 9, total: steps, title: "Saa superstaariks",
        description: "Hoia muusika värskena ja kasvata fännibaasi, kuni su nimi kõlab üle linna.",
        targetId: "", progress: clamp((state.fame - 35) / 35, 0, 1),
        progressText: `${Math.round(state.fame)} / 70 kuulsust`
      };
    }

    return {
      id: "superstar", step: 9, total: steps, title: "Superstaaristaatus saavutatud",
      description: "Sinu muusika on linna vallutanud. Jätka uute lugude loomist ja hoia fännid elevil.",
      targetId: "", progress: 1, progressText: "Karjääri tipp"
    };
  }

  function releaseCurrentSong() {
    const title = state.project.title.trim();
    const quality = projectQuality();
    if (quality <= 0.15) { notify("Lisa enne avaldamist biidile vähemalt üks trumm või bassinoot."); return; }
    if (!title) { notify("Pane projektile enne avaldamist nimi."); return; }
    if (state.releases.some((release) => release.title.toLocaleLowerCase() === title.toLocaleLowerCase())) {
      notify("Sama nimega lugu on juba avaldatud.");
      return;
    }
    state.releases.push({
      id: `${state.day}-${state.releases.length + 1}`,
      title,
      genre: state.project.genre,
      releaseDay: state.day,
      quality,
      streams: 0,
      revenue: 0,
      popularity: 50 + quality * 20,
      promoDays: 0
    });
    changeNeeds({ happiness: 3, stress: -2 });
    notify(`Avaldasid loo "${title}". Kuulajad leiavad selle nüüd voogedastusplatvormilt.`);
    renderPanel();
  }

  function promoteRelease(id) {
    const release = state.releases.find((song) => song.id === id);
    if (!release) return;
    const useCard = state.bank >= 15;
    if (!spend(15, `Sotsiaalmeedia reklaam: ${release.title}`, "Muusika", useCard)) return;
    release.promoDays = Math.max(release.promoDays, 3);
    release.popularity = clamp(release.popularity + 8, 0, 100);
    notify(`Reklaam käib! "${release.title}" jõuab kolme päeva jooksul rohkemate kuulajateni.`);
    renderPanel();
  }

  function venueLock(venue) {
    if (!state.releases.length) return "Avalda enne vähemalt üks lugu.";
    if (state.onShift) return "Vahetuse ajal lavale ei saa.";
    if (state.lastConcertDay === state.day) return "Tänane esinemine on juba tehtud.";
    if (state.hour < 18 && state.hour >= 2) return "Klubi avatakse kell 18:00.";
    if (state.fans < venue.minFans) return `Vaja ${venue.minFans} fänni.`;
    if (state.fame < venue.minFame) return `Vaja ${venue.minFame} kuulsust.`;
    const balance = state.payByCard ? state.bank : state.cash;
    if (balance < venue.fee) return `Valitud makseviisil pole korraldustasu jaoks raha (${money(venue.fee)}).`;
    return "";
  }

  function performConcert(venueId) {
    const venue = venues[venueId];
    if (!venue) return;
    const lock = venueLock(venue);
    if (lock) { notify(lock); return; }
    if (!spend(venue.fee, `${venue.name} korraldustasu`, "Kontsert")) return;

    const release = state.releases.reduce((best, song) =>
      !best || song.quality * song.popularity > best.quality * best.popularity ? song : best, null);
    const draw = venue.baseAudience + state.fans * venue.fanWeight + state.fame * venue.fameWeight;
    const quality = clamp(release.quality, 0, 1);
    const audience = Math.min(venue.capacity, Math.max(1,
      Math.round(draw * (0.65 + quality * 0.35) * performance())));
    const ticketIncome = audience * venue.ticketPrice;
    const merchIncome = state.investments.merchStand ? audience * 0.8 : 0;
    const fansGained = Math.max(1, Math.floor(audience * (0.07 + quality * 0.13)));
    const fameGained = Math.min(3, audience / 250 * (0.65 + quality * 0.35));

    earn(ticketIncome, `${venue.name} piletitulu`, "Muusika");
    if (merchIncome > 0) earn(merchIncome, `${venue.name} fännikaup`, "Muusika");
    state.fans += fansGained;
    state.fame = clamp(state.fame + fameGained, 0, 100);
    state.concertsPerformed++;
    state.lastConcertDay = state.day;
    release.popularity = clamp(release.popularity + quality * 1.5, 0, 100);
    changeNeeds({ energy: -18, stress: 5, happiness: 7 });
    advanceTime(2);
    state.lastConcertDay = state.day;
    saveGame(0, true);
    notify(`Lava vallutatud! ${audience} kuulajat, ${money(ticketIncome)} piletitulu, +${fansGained} fänni.`);
    renderPanel();
    refreshHud();
  }

  function playMusic() {
    if (playTimer) { stopMusic(); renderPanel(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { notify("See brauser ei toeta Web Audio heli."); return; }
    audioContext = audioContext || new Audio();
    if (audioContext.state === "suspended") audioContext.resume();
    const duration = 60000 / clamp(Number(state.project.tempo) || 120, 40, 200) / 4;
    let step = 0;
    const tick = () => {
      state.activeStep = step;
      ["kick", "snare", "hihat", "clap"].forEach((row, index) => {
        if (state.project.drums[row][step]) playDrum(row, index);
      });
      if (state.project.notes.some((note) => note.startStep === step)) playBass(110 * Math.pow(2, ((state.project.notes.find((note) => note.startStep === step).midiPitch || 36) - 45) / 12));
      step = (step + 1) % 16;
      if (state.panel === "music") renderMusicGrid();
    };
    tick();
    playTimer = setInterval(tick, duration);
    renderPanel();
  }

  function playDrum(row, index) {
    const now = audioContext.currentTime;
    if (row === "kick") {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(145, now); osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
      gain.gain.setValueAtTime(0.7, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + 0.21);
      return;
    }
    const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.12, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    source.buffer = buffer; filter.type = "highpass"; filter.frequency.value = row === "hihat" ? 7000 : 1200;
    gain.gain.setValueAtTime(index === 1 ? 0.22 : 0.12, now); gain.gain.exponentialRampToValueAtTime(0.001, now + (row === "hihat" ? 0.04 : 0.12));
    source.connect(filter); filter.connect(gain); gain.connect(audioContext.destination); source.start(now); source.stop(now + 0.13);
  }

  function playBass(frequency) {
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = "triangle"; osc.frequency.value = clamp(frequency, 35, 500);
    gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + 0.25);
  }

  function stopMusic() {
    if (playTimer) clearInterval(playTimer);
    playTimer = 0;
    state.activeStep = -1;
  }

  function renderMusicGrid() {
    document.querySelectorAll(".step-row").forEach((rowElement) => {
      const row = rowElement.dataset.row;
      rowElement.querySelectorAll(".step").forEach((button, index) => {
        button.classList.toggle("active", state.project.drums[row][index]);
        button.classList.toggle("playing", state.activeStep === index);
      });
    });
  }

  function saveGame(slot, quiet = false) {
    try {
      localStorage.setItem(savePrefix + slot, JSON.stringify(saveData()));
      if (!quiet) notify(slot === 0 ? "Automaatsalvestus tehtud." : `Mäng salvestatud pesasse ${slot}.`);
      return true;
    } catch (error) {
      console.error("Save failed", error);
      notify("Salvestamine ebaõnnestus. Kontrolli brauseri salvestusruumi seadeid.");
      return false;
    }
  }

  function loadGame(slot, quiet = false) {
    try {
      const saved = localStorage.getItem(savePrefix + slot);
      if (!saved) { if (!quiet) notify("See salvestuskoht on tühi."); return false; }
      const loaded = JSON.parse(saved);
      if (!loaded || loaded.version !== 1 || !loaded.needs || !loaded.player) throw new Error("Unsupported or invalid save data");
      Object.assign(state, loaded);
      state.jobShiftsWorked = Number.isFinite(loaded.jobShiftsWorked) ? loaded.jobShiftsWorked : (Number(loaded.shiftsWorked) || 0);
      state.concertsPerformed = Number.isFinite(loaded.concertsPerformed) ? loaded.concertsPerformed : 0;
      state.lastConcertDay = Number.isFinite(loaded.lastConcertDay) ? loaded.lastConcertDay : 0;
      state.discoveries = loaded.discoveries && typeof loaded.discoveries === "object" && !Array.isArray(loaded.discoveries) ? loaded.discoveries : {};
      state.investments = {
        studio: false,
        beatStore: false,
        merchStand: false,
        ...(loaded.investments && typeof loaded.investments === "object" && !Array.isArray(loaded.investments) ? loaded.investments : {})
      };
      state.panel = "";
      $("#modal").hidden = true;
      if (!quiet) notify(`Laadisid päeva ${state.day} salvestuse.`);
      refreshHud();
      return true;
    } catch (error) {
      console.error("Load failed", error);
      notify("Salvestusfail on vigane või ei ühildu.");
      return false;
    }
  }

  function saveData() {
    return {
      version: 1,
      day: state.day,
      hour: state.hour,
      player: { ...state.player },
      cash: state.cash,
      bank: state.bank,
      totalIncome: state.totalIncome,
      musicRevenue: state.musicRevenue,
      ledger: state.ledger,
      inventory: state.inventory,
      needs: state.needs,
      jobId: state.jobId,
      jobLevel: state.jobLevel,
      shiftsWorked: state.shiftsWorked,
      jobShiftsWorked: state.jobShiftsWorked,
      onShift: state.onShift,
      tasksDone: state.tasksDone,
      shiftEndAbs: state.shiftEndAbs,
      overdueRent: state.overdueRent,
      overdueElectricity: state.overdueElectricity,
      playerName: state.playerName,
      appearance: state.appearance,
      fans: state.fans,
      fame: state.fame,
      releases: state.releases,
      concertsPerformed: state.concertsPerformed,
      lastConcertDay: state.lastConcertDay,
      vehicles: state.vehicles,
      drivingVehicleId: state.drivingVehicleId,
      project: state.project,
      discoveries: state.discoveries,
      investments: state.investments
    };
  }

  function renderPanel() {
    const body = $("#modalBody");
    if (state.panel === "market" || state.panel === "electronics") {
      const market = state.panel === "market";
      const stock = market ? ["bread", "noodles", "pasta", "readymeal", "fruit", "energydrink"] : ["usedpc", "laptop", "headphones"];
      body.innerHTML = `<p class="modal-intro">Sularaha ${money(state.cash)} · Pank ${money(state.bank)}</p>
        <div class="form-row"><button class="button ${state.payByCard ? "" : "selected"}" data-action="payment-cash">Sularaha</button><button class="button ${state.payByCard ? "selected" : ""}" data-action="payment-card">Maksa kaardiga</button></div>
        <div class="list">${stock.map((id) => {
          const item = items[id];
          const owned = item.equipment && ownsEquipment(item.equipment);
          return `<div class="list-row"><div><strong>${escapeHtml(item.name)}</strong><small>${item.equipment ? "Varustus" : `Toit · kotis ${inventoryCount(id)}`} · ${money(item.price)}</small></div>
            <button class="button button-primary" data-action="buy" data-id="${id}" ${owned ? "disabled" : ""}>${owned ? "Olemas" : "Osta"}</button></div>`;
        }).join("")}</div>`;
    } else if (state.panel === "dealer") {
      body.innerHTML = `<p class="modal-intro">Sularaha ${money(state.cash)} · Pank ${money(state.bank)}. Ostu järel saad kohe rooli taha istuda.</p>
        <div class="form-row"><button class="button ${state.payByCard ? "" : "selected"}" data-action="payment-cash">Sularaha</button><button class="button ${state.payByCard ? "selected" : ""}" data-action="payment-card">Maksa kaardiga</button></div>
        <div class="list">${Object.entries(vehicleCatalog).map(([id, vehicle]) => {
          const owned = state.vehicles.some((ownedVehicle) => ownedVehicle.catalogId === id);
          const description = vehicle.type === "bicycle" ? "Linnasõiduks, aeglane ja ökonoomne." :
            vehicle.type === "motorcycle" ? "Kiirem mootorratas." : "Kasutatud auto igapäevasõitudeks.";
          return `<div class="list-row"><div><strong>${escapeHtml(vehicle.name)}</strong><small>${escapeHtml(description)}<br>${money(vehicle.price)} · kiirus ${vehicle.speed}</small></div>
            <button class="button button-primary" data-action="buy-vehicle" data-id="${id}" ${owned ? "disabled" : ""}>${owned ? "Ostetud" : "Osta"}</button></div>`;
        }).join("")}</div>`;
    } else if (state.panel === "venue") {
      body.innerHTML = `<p class="modal-intro">Mängi oma parimat avaldatud lugu. Publik sõltub loo kvaliteedist, fännidest ja sinu töövõimest. Avatud mikrofon on tasuta; teistel üritustel on korraldustasu.</p>
        <p class="venue-balance">Sularaha ${money(state.cash)} <span>·</span> Pank ${money(state.bank)}</p>
        <div class="form-row"><button class="button ${state.payByCard ? "" : "selected"}" data-action="payment-cash">Sularaha</button><button class="button ${state.payByCard ? "selected" : ""}" data-action="payment-card">Maksa kaardiga</button></div>
        <div class="list venue-list">${Object.entries(venues).map(([id, venue]) => {
          const lock = venueLock(venue);
          const requirements = [
            `${venue.minFans} fänni`,
            `${venue.minFame} kuulsust`,
            `kuni ${venue.capacity.toLocaleString("et-EE")} kuulajat`
          ].join(" · ");
          return `<div class="list-row venue-row"><div><strong>${escapeHtml(venue.name)}</strong><small>${escapeHtml(venue.description)}<br>${requirements}<br>Pilet ${money(venue.ticketPrice)} · korraldustasu ${money(venue.fee)}<br>${lock ? `<span class="venue-lock">${escapeHtml(lock)}</span>` : "Valmis esinemiseks"}</small></div>
            <button class="button button-primary" data-action="perform-concert" data-id="${id}" ${lock ? "disabled" : ""}>${lock ? "Lukus" : "Esine"}</button></div>`;
        }).join("")}</div>`;
    } else if (state.panel === "discovery") {
      const spot = discoverySpots[state.selectedDiscoveryId];
      const reward = spot.reward;
      const found = Boolean(state.discoveries[state.selectedDiscoveryId]);
      body.innerHTML = `<p class="modal-intro">${escapeHtml(spot.story)}</p>
        <div class="discovery-reward"><strong>Avastamispreemia</strong><span>${money(reward.cash)} · ${reward.fans} fänni · ${reward.fame.toFixed(1)} kuulsust</span></div>
        <button class="button button-primary full-width" data-action="discover-location" data-id="${state.selectedDiscoveryId}" ${found ? "disabled" : ""}>${found ? "Juba avastatud" : "Uuri paika"}</button>`;
    } else if (state.panel === "jobdesk") {
      const job = currentJob();
      const current = job ? `<div class="list-row"><div><strong>Sinu töö: ${escapeHtml(job.title)}</strong><small>${money(currentWage())}/h · vahetus ${String(job.start).padStart(2, "0")}:00 · ${job.length} tundi<br>${state.onShift ? `Vahetuses · ülesanded ${state.tasksDone}/${job.tasks}` : "Hetkel pole vahetuses."}</small></div>
        ${state.onShift ? `<button class="button button-danger" data-action="leave-shift">Lahku</button>` : `<button class="button button-primary" data-action="clock-in">Tööle</button>`}</div>` : `<p class="modal-intro">Töötuna. Kandideeri avatud kohale. Vahetusse saab sisse lüüa kuni tund enne või pärast algusaega.</p>`;
      body.innerHTML = `${current}<h3 class="section-title">Vabad töökohad</h3><div class="list">${Object.entries(jobs).map(([id, item]) =>
        `<div class="list-row"><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.description)}<br>${money(item.wage)}/h · ${String(item.start).padStart(2, "0")}:00 · ${item.length} tundi · ${item.tasks} ülesannet</small></div>
        <button class="button button-primary" data-action="apply-job" data-id="${id}" ${state.jobId === id || state.onShift ? "disabled" : ""}>${state.jobId === id ? "Sinu töö" : "Kandideeri"}</button></div>`).join("")}</div>`;
    } else if (state.panel === "kitchen") {
      const food = Object.entries(state.inventory).filter(([id, count]) => count > 0 && !items[id].equipment);
      body.innerHTML = food.length ? `<p class="modal-intro">Vali midagi süüa. Söök taastab nälga ja mõni toit annab ka lisaenergiat.</p><div class="list">${food.map(([id, count]) =>
        `<div class="list-row"><div><strong>${escapeHtml(items[id].name)} ×${count}</strong><small>Taastab nälga ${items[id].hunger || 0}</small></div><button class="button button-primary" data-action="eat" data-id="${id}">Söö</button></div>`).join("")}</div>` :
        `<p class="empty">Külmkapp on tühi. Osta supermarketist toitu.</p>`;
    } else if (state.panel === "bed") {
      body.innerHTML = `<p class="modal-intro">Magad järgmise hommikuni (07:00). Aeg läheb kiiremini edasi ja vajadused uuenevad. Mäng salvestatakse automaatselt.</p><button class="button button-primary" data-action="sleep">Maga kuni 07:00</button>`;
    } else if (state.panel === "shower") {
      body.innerHTML = `<p class="modal-intro">Dušš parandab hügieeni, kuid kulutab natuke energiat.</p><button class="button button-primary" data-action="shower">Võta dušš</button>`;
    } else if (state.panel === "bills") {
      const overdue = state.overdueRent + state.overdueElectricity;
      body.innerHTML = `<div class="stats-grid"><span>Üür, iga 30 päeva järel</span><strong>${money(300)}</strong><span>Elektri baas</span><strong>${money(25)}</strong><span>Arvuti lisakulu</span><strong>${money(ownsEquipment("computer") ? 15 : 0)}</strong><span>Tasumata</span><strong>${money(overdue)}</strong></div>
        <p class="modal-intro" style="margin-top:14px">Automaatsed arved võetakse pangakontolt ja seejärel sularahast. Tasumata arveid saab maksta siit.</p>
        <button class="button button-primary" data-action="pay-bills" ${overdue <= 0 ? "disabled" : ""}>Maksa võlg</button>`;
    } else if (state.panel === "atm") {
      body.innerHTML = `<p class="modal-intro">Sularaha ${money(state.cash)} · Pank ${money(state.bank)}</p>
        <div class="form-row"><input id="amountInput" class="text-input compact" type="number" min="0.01" step="0.01" value="50" aria-label="Summa">
        <button class="button button-primary" data-action="deposit">Pane panka</button><button class="button" data-action="withdraw">Võta välja</button></div>`;
    } else if (state.panel === "music") {
      body.innerHTML = `<div class="project-tools"><input id="projectTitle" class="text-input" maxlength="40" value="${escapeHtml(state.project.title)}" aria-label="Projekti nimi">
        <input id="tempoInput" class="text-input" type="number" min="40" max="200" value="${clamp(Number(state.project.tempo) || 120, 40, 200)}" aria-label="Tempo BPM">
        <select id="genreInput" class="select-input" aria-label="Muusikažanr">${["Hip-hop", "Pop", "Electronic", "R&B", "Rock"].map((genre) => `<option ${state.project.genre === genre ? "selected" : ""}>${genre}</option>`).join("")}</select></div>
        <div class="form-row" style="margin:10px 0"><button class="button button-primary" data-action="play-music">${playTimer ? "Peata" : "Esita"}</button><button class="button" data-action="save-project">Salvesta biit</button><button class="button" data-action="load-project">Laadi biit</button><span class="project-quality">Kvaliteet ${Math.round(projectQuality() * 100)}%</span></div>
        <p class="modal-intro">Vajuta ruute trummirütmi muutmiseks. Bassinoodi lisamiseks vajuta all olevat nuppu. Heli sünteesitakse sinu brauseris.</p>
        <div class="sequencer">${["kick", "snare", "hihat", "clap"].map((row) =>
          `<div class="step-row" data-row="${row}"><span class="step-name">${{ kick: "Kick", snare: "Snare", hihat: "Hi-hat", clap: "Clap" }[row]}</span>${state.project.drums[row].map((active, index) => `<button class="step ${active ? "active" : ""} ${state.activeStep === index ? "playing" : ""}" data-action="toggle-step" data-row="${row}" data-step="${index}" aria-label="${row}, samm ${index + 1}"></button>`).join("")}</div>`).join("")}</div>
        <div class="form-row" style="margin-top:12px"><button class="button" data-action="add-note">Lisa bassinoot</button><span class="muted">Bassinoodid: ${state.project.notes.length}</span></div>
        <div class="release-action"><button class="button button-primary" data-action="release-song">Avalda lugu</button><span class="muted">Kuulajad ja voogedastustulu kasvavad päevade jooksul loo kvaliteedi järgi.</span></div>`;
      renderMusicGrid();
    } else if (state.panel === "phone") {
      body.innerHTML = `<nav class="phone-tabs">${["Pank", "Esemed", "Töö", "Karjäär", "Linn", "Investeeringud", "Statistika", "Tegelane"].map((tab) =>
        `<button class="button ${state.phoneTab === tab ? "selected" : ""}" data-action="phone-tab" data-tab="${tab}">${tab}</button>`).join("")}</nav>${phoneContent()}`;
    } else if (state.panel === "pause") {
      body.innerHTML = `<p class="modal-intro">Mäng salvestatakse sinu brauseri salvestusruumi. Salvestused on selle brauseri ja seadme põhised.</p>
        <div class="list">${[0, 1, 2].map((slot) => {
          let description = "Tühi";
          try {
            const data = JSON.parse(localStorage.getItem(savePrefix + slot) || "null");
            if (data) description = `${escapeHtml(data.playerName || "Mängija")} · päev ${Number(data.day) || 1} · ${money((Number(data.cash) || 0) + (Number(data.bank) || 0))}`;
          } catch { description = "Vigane salvestus"; }
          return `<div class="list-row"><div><strong>${slot === 0 ? "Automaatsalvestus" : `Salvestus ${slot}`}</strong><small>${description}</small></div>
            ${slot ? `<button class="button" data-action="save-slot" data-slot="${slot}">Salvesta</button>` : ""}<button class="button button-primary" data-action="load-slot" data-slot="${slot}">Laadi</button></div>`;
        }).join("")}</div><div class="form-row" style="margin-top:14px"><button class="button" data-action="close">Jätka mängu</button></div>`;
    }
    attachPanelInputs();
  }

  function phoneContent() {
    if (state.phoneTab === "Pank") {
      const expenses = state.ledger.filter((entry) => entry.day === state.day && entry.amount < 0).reduce((sum, entry) => sum - entry.amount, 0);
      const month = Math.floor((state.day - 1) / 30);
      const monthly = state.ledger.filter((entry) => entry.amount < 0 && Math.floor((entry.day - 1) / 30) === month).reduce((sum, entry) => sum - entry.amount, 0);
      return `<div class="stats-grid"><span>Sularaha</span><strong>${money(state.cash)}</strong><span>Pank</span><strong>${money(state.bank)}</strong><span>Tänased kulud</span><strong>${money(expenses)}</strong><span>Kuu kulud</span><strong>${money(monthly)}</strong><span>Kogu sissetulek</span><strong>${money(state.totalIncome)}</strong><span>Muusikatulu</span><strong>${money(state.musicRevenue)}</strong><span>Järgmine üür ja arved</span><strong>päev ${Math.floor((state.day - 1) / 30 + 1) * 30 + 1}</strong></div>
        <h3 class="section-title">Viimased tehingud</h3>${state.ledger.slice(-12).reverse().map((entry) => `<div class="transaction">P${entry.day} · ${entry.amount >= 0 ? "+" : ""}${money(entry.amount)} · ${escapeHtml(entry.note)}</div>`).join("") || '<p class="empty">Tehinguid veel pole.</p>'}`;
    }
    if (state.phoneTab === "Esemed") {
      const owned = Object.entries(state.inventory).filter(([, count]) => count > 0);
      return owned.length ? `<div class="list">${owned.map(([id, count]) => `<div class="list-row"><div><strong>${escapeHtml(items[id].name)} ×${count}</strong></div>${items[id].hunger !== undefined ? `<button class="button" data-action="eat" data-id="${id}">Söö</button>` : ""}</div>`).join("")}</div>` : '<p class="empty">Taskud on tühjad.</p>';
    }
    if (state.phoneTab === "Töö") {
      const job = currentJob();
      return job ? `<div class="stats-grid"><span>Töökoht</span><strong>${escapeHtml(job.title)}</strong><span>Tunnipalk</span><strong>${money(currentWage())}/h</strong><span>Vahetus</span><strong>${String(job.start).padStart(2, "0")}:00 · ${job.length} h</strong><span>Töötatud vahetusi</span><strong>${state.shiftsWorked}</strong><span>Töövõime</span><strong>${Math.round(performance() * 100)}%</strong></div>` : '<p class="empty">Oled töötu. Mine linnalattu ja kandideeri.</p>';
    }
    if (state.phoneTab === "Karjäär") {
      const releaseRows = state.releases.slice().reverse().map((release) =>
        `<div class="list-row release-row"><div><strong>${escapeHtml(release.title)}</strong><small>${escapeHtml(release.genre)} · päev ${release.releaseDay}<br>Kvaliteet ${Math.round(release.quality * 100)}% · populaarsus ${Math.round(release.popularity)}%<br>${release.streams.toLocaleString("et-EE")} kuulamist · teenitud ${money(release.revenue)}</small></div>
        <button class="button" data-action="promote-release" data-id="${escapeHtml(release.id)}">${release.promoDays ? `Reklaam ${release.promoDays} p` : "Reklaami €15"}</button></div>`).join("");
      return `<div class="stats-grid"><span>Karjäärietapp</span><strong>${careerStage()}</strong><span>Fännid</span><strong>${state.fans.toLocaleString("et-EE")}</strong><span>Kuulsus</span><strong>${Math.round(state.fame)} / 100</strong><span>Avaldatud lugusid</span><strong>${state.releases.length}</strong><span>Esinemisi</span><strong>${state.concertsPerformed}</strong><span>Muusikatulu</span><strong>${money(state.musicRevenue)}</strong></div>
        <h3 class="section-title">Sinu muusika</h3>${releaseRows || '<p class="empty">Avalda esimene biit arvutis. Lood teenivad voogedastustulu ja toovad uusi fänne iga mängupäev.</p>'}`;
    }
    if (state.phoneTab === "Linn") {
      const found = Object.keys(discoverySpots).filter((id) => state.discoveries[id]).length;
      const spots = Object.entries(discoverySpots).map(([id, spot]) => {
        const discovered = Boolean(state.discoveries[id]);
        const routeActive = routeDestination && routeDestination.type === "discovery" && routeDestination.id === id;
        return `<div class="list-row discovery-row"><div><strong>${escapeHtml(spot.label)}</strong><small>${discovered ? "Avastatud" : "Uurimata paik"}<br>${escapeHtml(spot.story)}</small></div>
          <button class="button ${routeActive ? "selected" : ""}" data-action="route-discovery" data-id="${id}">${routeActive ? "Eemalda kaart" : "Näita kaardil"}</button></div>`;
      }).join("");
      return `<p class="modal-intro">Linnas on peidetud muusikapaiku ja kohtumisi. Sõida või kõnni roosade kaardimärkideni ning vajuta E.</p>
        <div class="discovery-count"><strong>${found} / ${Object.keys(discoverySpots).length}</strong><span>paika avastatud</span></div><div class="list">${spots}</div>`;
    }
    if (state.phoneTab === "Investeeringud") {
      const rows = Object.entries(investments).map(([id, investment]) => {
        const lock = investmentLock({ ...investment, id });
        const owned = Boolean(state.investments[id]);
        const benefit = id === "beatStore" && owned && state.releases.length
          ? `Täna teenis ${money(Math.round((1 + state.fans * 0.02 + state.fame * 0.1) * Math.max(...state.releases.map((release) => release.quality)) * 100) / 100)}.`
          : owned ? "Aktiivne" : investment.description;
        const status = owned ? "Investeering töötab sinu heaks." : `Hind ${money(investment.price)} · ${escapeHtml(lock || "saadaval")}`;
        return `<div class="list-row investment-row"><div><strong>${escapeHtml(investment.name)}</strong><small>${escapeHtml(benefit)}<br>${status}</small></div>
          <button class="button ${owned ? "" : "button-primary"}" data-action="buy-investment" data-id="${id}" ${lock ? "disabled" : ""}>${owned ? "Ostetud" : lock ? "Lukus" : "Investeeri"}</button></div>`;
      }).join("");
      return `<p class="modal-intro">Kasuta teenitud raha, et kasvatada oma artistiäri. Investeeringud on püsivad ja nende eeltingimused on näha iga pakkumise juures.</p>
        <p class="venue-balance">Sularaha ${money(state.cash)} <span>·</span> Pank ${money(state.bank)}</p>
        <div class="form-row"><button class="button ${state.payByCard ? "" : "selected"}" data-action="payment-cash">Sularaha</button><button class="button ${state.payByCard ? "selected" : ""}" data-action="payment-card">Maksa kaardiga</button></div>
        <div class="list investment-list">${rows}</div>`;
    }
    if (state.phoneTab === "Statistika") {
      return `<div class="stats-grid"><span>Nimi</span><strong>${escapeHtml(state.playerName)}</strong><span>Töövõime</span><strong>${Math.round(performance() * 100)}%</strong><span>Arvuti olemas</span><strong>${ownsEquipment("computer") ? "Jah" : "Ei"}</strong><span>Karjäär</span><strong>${careerStage()}</strong><span>Fännid</span><strong>${state.fans.toLocaleString("et-EE")}</strong><span>Biidi kvaliteet</span><strong>${Math.round(projectQuality() * 100)}%</strong></div>`;
    }
    const appearance = state.appearance;
    const select = (key, label, options) => `<label class="appearance-field"><span>${label}</span><select class="select-input" data-appearance="${key}">${options.map((option) => {
      const value = typeof option === "string" ? option : option.value;
      const text = typeof option === "string" ? option : option.name;
      return `<option value="${escapeHtml(value)}" ${appearance[key] === value ? "selected" : ""}>${escapeHtml(text)}</option>`;
    }).join("")}</select></label>`;
    return `<div class="character-card"><div class="avatar-preview" style="--skin-preview:${escapeHtml(appearance.skinTone)};--shirt-preview:${outfitColors[appearance.clothes] || outfitColors.Sinine}"><span></span></div><div><strong>${escapeHtml(state.playerName)}</strong><small>Välimus kandub sinu tegelasele linnas.</small></div></div>
      <label class="appearance-field" for="playerName"><span>Sinu nimi</span><input id="playerName" class="text-input" maxlength="24" value="${escapeHtml(state.playerName)}"></label>
      ${select("presentation", "Esitlus", appearanceChoices.presentation)}
      ${select("hairstyle", "Soeng", appearanceChoices.hairstyle)}
      ${select("clothes", "Riietus", appearanceChoices.clothes)}
      ${select("skinTone", "Nahatoon", appearanceChoices.skinTone)}
      ${select("accessory", "Aksessuaar", appearanceChoices.accessory)}
      <p class="modal-intro" style="margin-top:14px">Sinu tegelane alustab tavalise inimesena: üürikodu, €500 ja muusikukarjääri veel pole.</p>`;
  }

  function attachPanelInputs() {
    const title = $("#projectTitle");
    if (title) title.addEventListener("change", () => { state.project.title = title.value.trim() || "Nimetu biit"; });
    const tempo = $("#tempoInput");
    if (tempo) tempo.addEventListener("change", () => {
      state.project.tempo = clamp(Number(tempo.value) || 120, 40, 200);
      tempo.value = state.project.tempo;
      if (playTimer) { stopMusic(); playMusic(); }
    });
    const genre = $("#genreInput");
    if (genre) genre.addEventListener("change", () => { state.project.genre = genre.value; });
    const name = $("#playerName");
    if (name) name.addEventListener("input", () => {
      state.playerName = name.value.trim().slice(0, 24) || "Mängija";
      const previewName = $(".character-card strong");
      if (previewName) previewName.textContent = state.playerName;
    });
    document.querySelectorAll("[data-appearance]").forEach((input) => {
      input.addEventListener("change", () => {
        state.appearance[input.dataset.appearance] = input.value;
        const preview = $(".avatar-preview");
        if (preview && input.dataset.appearance === "skinTone") preview.style.setProperty("--skin-preview", input.value);
        if (preview && input.dataset.appearance === "clothes") preview.style.setProperty("--shirt-preview", outfitColors[input.value]);
      });
    });
  }

  function action(event) {
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    const { action: command, id, row, step, slot, tab } = button.dataset;
    switch (command) {
      case "interact": interact(); break;
      case "phone": state.phoneTab = "Pank"; setPanel("phone", "Telefon"); break;
      case "pause": setPanel("pause", "Paus ja salvestused"); break;
      case "route-objective": {
        const objective = careerObjective();
        if (!objective.targetId) break;
        const active = routeDestination && routeDestination.type === "objective" && routeDestination.id === objective.targetId;
        routeDestination = active ? null : { type: "objective", id: objective.targetId };
        notify(routeDestination ? `Sihtkoht märgitud: ${objective.title}.` : "Kaardimärgis eemaldatud.");
        refreshHud();
        break;
      }
      case "route-discovery": {
        const spot = discoverySpots[id];
        if (!spot) { notify("Seda paika ei leitud."); break; }
        const active = routeDestination && routeDestination.type === "discovery" && routeDestination.id === id;
        routeDestination = active ? null : { type: "discovery", id };
        notify(routeDestination ? `Kaardile märgitud: ${spot.label}.` : "Kaardimärgis eemaldatud.");
        drawMap();
        renderPanel();
        break;
      }
      case "close": closePanel(); break;
      case "buy": buyItem(id); break;
      case "buy-vehicle": buyVehicle(id); break;
      case "buy-investment": buyInvestment(id); break;
      case "discover-location": discoverLocation(id); break;
      case "payment-cash": state.payByCard = false; renderPanel(); break;
      case "payment-card": state.payByCard = true; renderPanel(); break;
      case "apply-job": applyJob(id); break;
      case "clock-in": clockIn(); break;
      case "leave-shift":
        state.onShift = false; changeNeeds({ happiness: -5, stress: 8 }); notify("Lahkusid vahetusest ja palka ei saa."); renderPanel(); refreshHud(); break;
      case "eat": eat(id); break;
      case "sleep": sleep(); break;
      case "shower": shower(); break;
      case "pay-bills": payBills(); break;
      case "deposit": moveMoney("deposit"); break;
      case "withdraw": moveMoney("withdraw"); break;
      case "phone-tab": state.phoneTab = tab; renderPanel(); break;
      case "save-slot": saveGame(Number(slot)); renderPanel(); break;
      case "load-slot": if (loadGame(Number(slot))) { closePanel(); } break;
      case "toggle-step":
        state.project.drums[row][Number(step)] = !state.project.drums[row][Number(step)];
        renderPanel();
        break;
      case "play-music": playMusic(); break;
      case "save-project":
        try { localStorage.setItem("musicSim.browser.project", JSON.stringify(state.project)); notify("Biit salvestatud."); }
        catch (error) { console.error("Project save failed", error); notify("Biidi salvestamine ebaõnnestus."); }
        break;
      case "load-project":
        try {
          const project = JSON.parse(localStorage.getItem("musicSim.browser.project") || "null");
          if (!project || !project.drums) { notify("Salvestatud biiti ei leitud."); break; }
          state.project = project; renderPanel(); notify("Biit laaditud.");
        } catch (error) { console.error("Project load failed", error); notify("Salvestatud biit on vigane."); }
        break;
      case "add-note":
        state.project.notes.push({ startStep: Math.max(0, state.activeStep), length: 2, midiPitch: 36, instrument: "Bass" });
        renderPanel();
        break;
      case "release-song": releaseCurrentSong(); break;
      case "promote-release": promoteRelease(id); break;
      case "perform-concert": performConcert(id); break;
      default: break;
    }
  }

  function refreshHud() {
    $("#dayTime").textContent = `${state.day} · ${String(Math.floor(state.hour)).padStart(2, "0")}:${String(Math.floor((state.hour % 1) * 60)).padStart(2, "0")}`;
    $("#moneyTotal").textContent = money(state.cash + state.bank);
    $("#performance").textContent = `Töövõime ${Math.round(performance() * 100)}%`;
    const needs = [
      ["Nälg", state.needs.hunger, false], ["Energia", state.needs.energy, false],
      ["Hügieen", state.needs.hygiene, false], ["Stress", state.needs.stress, true],
      ["Meeleolu", state.needs.happiness, false]
    ];
    $("#needsList").innerHTML = needs.map(([label, value, invert]) => {
      const good = invert ? 100 - value : value;
      const level = good < 25 ? "low" : good < 50 ? "medium" : "";
      return `<div class="need"><span class="need-label">${label}</span><div class="meter ${level}"><span style="width:${value}%"></span></div><span class="need-value">${Math.round(value)}%</span></div>`;
    }).join("");
    const job = currentJob();
    $("#jobBadge").textContent = state.onShift ? "Vahetuses" : job ? job.title : "Töötuna";
    $("#jobBadge").classList.toggle("off", !job && !state.onShift);
    $("#jobSummary").textContent = job ? (state.onShift ? `Ülesanded ${state.tasksDone}/${job.tasks} · ${money(currentWage())}/h` : `Vahetus ${String(job.start).padStart(2, "0")}:00 · ${money(currentWage())}/h`) : "Leia töö linna laost.";
    const vehicle = activeVehicle();
    $("#vehicleSummary").textContent = vehicle
      ? `Roolis: ${vehicle.name}`
      : state.vehicles.length ? `Sinu sõidukid: ${state.vehicles.map((item) => item.name).join(", ")}`
        : "Sõidukit pole. Osta jalgratas või auto.";
    const overdue = state.overdueRent + state.overdueElectricity;
    $("#billSummary").textContent = overdue > 0 ? `TASUMATA ARVED ${money(overdue)}` : `Järgmine üür: päev ${Math.floor((state.day - 1) / 30 + 1) * 30 + 1}`;
    const objective = careerObjective();
    if (routeDestination && routeDestination.type === "objective" && routeDestination.id !== objective.targetId) routeDestination = null;
    $("#objectiveStep").textContent = `${objective.step} / ${objective.total}`;
    $("#objectiveTitle").textContent = objective.title;
    $("#objectiveDescription").textContent = objective.description;
    $("#objectiveProgressFill").style.width = `${Math.round(objective.progress * 100)}%`;
    $("#objectiveProgressFill").parentElement.setAttribute("aria-valuenow", String(Math.round(objective.progress * 100)));
    $("#objectiveProgressText").textContent = objective.progressText;
    const routeButton = $("#objectiveRouteButton");
    routeButton.disabled = !objective.targetId;
    routeButton.textContent = routeDestination && routeDestination.type === "objective" && routeDestination.id === objective.targetId
      ? "Eemalda kaart" : "Näita kaardil";
    const nearest = nearestLocation();
    state.nearby = nearest && nearest.location;
    const interact = $("#interactButton");
    interact.disabled = !nearest || Boolean(state.panel);
    $("#nearbyTitle").textContent = nearest ? nearest.location.label : "Läheduses";
    $("#nearbyDescription").textContent = nearest ? recordLabel(nearest.location) : "Liigu mõne hoone juurde, et tegevused avaneksid.";
    $("#interactionHint").textContent = nearest ? `[E] ${recordLabel(nearest.location)}` : "Liigu hoone juurde, et suhelda.";
    $("#locationText").textContent = nearest ? `Asukoht: ${nearest.location.label}` : "Kõnni mööda tänavat ja avasta ümbrust.";
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawMap();
  }

  function worldPoint(x, y, width, height) {
    return { x: width / 2 + (x - state.player.x) * WORLD_SCALE, y: height / 2 + (y - state.player.y) * WORLD_SCALE };
  }

  function drawMap() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#304739"; ctx.fillRect(0, 0, width, height);

    for (let x = -120; x < 180; x += 8) {
      for (let y = -40; y < 40; y += 8) {
        const point = worldPoint(x, y, width, height);
        if (point.x < -5 || point.x > width + 5 || point.y < -5 || point.y > height + 5) continue;
        ctx.fillStyle = ((x + y) / 8) % 2 ? "#354e3d" : "#334b3a";
        ctx.fillRect(point.x, point.y, 3, 3);
      }
    }

    const road = worldPoint(30, 13, width, height);
    ctx.fillStyle = "#28313a"; ctx.fillRect(road.x - 850, road.y - 4 * WORLD_SCALE, 1700, 8 * WORLD_SCALE);
    ctx.strokeStyle = "#b8ab68"; ctx.lineWidth = 2; ctx.setLineDash([12, 13]);
    ctx.beginPath(); ctx.moveTo(road.x - 850, road.y); ctx.lineTo(road.x + 850, road.y); ctx.stroke(); ctx.setLineDash([]);
    const walk = worldPoint(30, 7.5, width, height);
    ctx.fillStyle = "#8b9288"; ctx.fillRect(walk.x - 850, walk.y - 1.5 * WORLD_SCALE, 1700, 3 * WORLD_SCALE);

    buildings.forEach((building) => {
      const point = worldPoint(building.x, building.y, width, height);
      const w = building.w * WORLD_SCALE;
      const h = building.h * WORLD_SCALE;
      ctx.fillStyle = "#17201b99"; ctx.fillRect(point.x - w / 2 + 5, point.y - h / 2 + 6, w, h);
      ctx.fillStyle = building.color; ctx.fillRect(point.x - w / 2, point.y - h / 2, w, h);
      ctx.strokeStyle = "#e7ead2"; ctx.lineWidth = 2; ctx.strokeRect(point.x - w / 2, point.y - h / 2, w, h);
      ctx.fillStyle = "#252e2a"; ctx.fillRect(point.x - Math.min(w * 0.22, 23), point.y + h / 2 - 12, Math.min(w * 0.44, 46), 12);
      ctx.font = "700 10px 'Segoe UI', sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#f3f5e8";
      ctx.fillText(building.name, point.x, point.y - h / 2 + 16);
      ctx.fillStyle = "#f4d276"; ctx.font = "9px 'Segoe UI', sans-serif";
      if (building.type === "home") ctx.fillText("VOOD · DUŠŠ · KÖÖK · ARVED", point.x, point.y);
      else if (building.type === "work") ctx.fillText("PERSONALILAUD · TÖÖJAAMAD", point.x, point.y);
      else if (building.type === "dealer") ctx.fillText("AUTOD · RATTAD", point.x, point.y);
      else if (building.type === "venue") ctx.fillText("LIVE · PILETID · FÄNNID", point.x, point.y);
      else ctx.fillText("KAUPLUS", point.x, point.y);
    });

    const hour = state.hour;
    const night = hour < 5 ? 0.45 : hour < 7 ? (7 - hour) * 0.22 : hour > 19 ? Math.min(0.45, (hour - 19) * 0.22) : 0;
    if (night > 0) {
      ctx.fillStyle = `rgba(15, 25, 48, ${night})`;
      ctx.fillRect(0, 0, width, height);
    }

    locations.forEach((location) => {
      const point = worldPoint(location.x, location.y, width, height);
      if (point.x < 0 || point.x > width || point.y < 0 || point.y > height) return;
      ctx.beginPath(); ctx.arc(point.x, point.y, location === state.nearby ? 7 : 4, 0, Math.PI * 2);
      ctx.fillStyle = location === state.nearby ? "#f5d875" : "#d8eee0"; ctx.fill();
      if (location === state.nearby) {
        ctx.strokeStyle = "#fff8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(point.x, point.y, 11, 0, Math.PI * 2); ctx.stroke();
      }
    });

    if (routeDestination) {
      const target = locations.find((location) => routeDestination.type === "discovery"
        ? location.id === "discovery" && location.discoveryId === routeDestination.id
        : location.id === routeDestination.id);
      if (target) {
        const point = worldPoint(target.x, target.y, width, height);
        ctx.save();
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = "#f5d875";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(width / 2, height / 2);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#fff1ad";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 10 + Math.sin(window.performance.now() / 180) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    traffic.forEach((car) => drawCar(car, width, height));
    const active = activeVehicle();
    state.vehicles.filter((vehicle) => !active || vehicle.id !== active.id).forEach((vehicle) => drawCar(vehicle, width, height));
    if (active) drawCar({ ...active, x: state.player.x, y: state.player.y, facing: state.facing }, width, height);
    pedestrians.forEach((pedestrian) => {
      const person = worldPoint(pedestrian.x, 7.5, width, height);
      if (person.x > -20 && person.x < width + 20 && person.y > -20 && person.y < height + 20) {
        drawPerson(person.x, person.y, {
          skinTone: pedestrian.skin,
          shirtColor: pedestrian.color,
          hairstyle: "Lühike",
          accessory: "Puudub",
          presentation: "Androgüünne"
        }, 0.72, pedestrian.direction > 0 ? Math.PI / 2 : -Math.PI / 2, state.walkPhase * pedestrian.speed);
      }
    });

    const player = worldPoint(state.player.x, state.player.y, width, height);
    if (!active || active.type !== "car") drawPerson(player.x, player.y, state.appearance, active ? 0.9 : 1.35, state.facing, state.walkPhase);
  }

  function drawPerson(x, y, appearance, scale, facing, phase) {
    const skin = appearance.skinTone || "#d99b70";
    const shirt = appearance.shirtColor || outfitColors[appearance.clothes] || outfitColors.Sinine;
    const stride = Math.sin(phase) * 1.3 * scale;
    const torsoWidth = appearance.presentation === "Naiselik" ? 6.2 : 7.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(facing || 0);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#111a18a8";
    ctx.beginPath(); ctx.ellipse(0, 2, 6, 3.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#283342";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-2, 3); ctx.lineTo(-2.6 - stride, 9); ctx.moveTo(2, 3); ctx.lineTo(2.6 + stride, 9); ctx.stroke();
    ctx.strokeStyle = "#d7dce2";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-2.6 - stride, 9); ctx.lineTo(-3.3 - stride, 10); ctx.moveTo(2.6 + stride, 9); ctx.lineTo(3.3 + stride, 10); ctx.stroke();

    ctx.strokeStyle = skin;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-torsoWidth / 2, -3); ctx.lineTo(-5.3, 2 + stride * 0.35);
    ctx.moveTo(torsoWidth / 2, -3); ctx.lineTo(5.3, 2 - stride * 0.35); ctx.stroke();

    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-torsoWidth / 2, -5); ctx.lineTo(torsoWidth / 2, -5); ctx.lineTo(4, 3);
    ctx.lineTo(2.5, 5); ctx.lineTo(-2.5, 5); ctx.lineTo(-4, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = skin;
    ctx.fillRect(-1.3, -7, 2.6, 3);
    ctx.beginPath(); ctx.ellipse(0, -9, 3.6, 4, 0, 0, Math.PI * 2); ctx.fill();

    if (appearance.hairstyle === "Lühike") {
      ctx.fillStyle = "#332823";
      ctx.beginPath(); ctx.ellipse(0, -11.2, 3.6, 2.4, 0, Math.PI, Math.PI * 2); ctx.fill();
    } else if (appearance.hairstyle === "Lokid") {
      ctx.fillStyle = "#332823";
      [-2.4, -0.8, 0.8, 2.4].forEach((offset, index) => {
        ctx.beginPath(); ctx.arc(offset, -11.5 - (index % 2) * 0.6, 1.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (appearance.hairstyle === "Pikad") {
      ctx.fillStyle = "#332823";
      ctx.beginPath(); ctx.ellipse(0, -11.3, 3.8, 2.2, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-3.7, -11, 1.5, 7);
      ctx.fillRect(2.2, -11, 1.5, 7);
    }

    if (appearance.accessory === "Prillid") {
      ctx.strokeStyle = "#263849"; ctx.lineWidth = 0.8;
      ctx.strokeRect(-2.8, -9.8, 2.3, 1.5); ctx.strokeRect(0.5, -9.8, 2.3, 1.5);
      ctx.beginPath(); ctx.moveTo(-0.5, -9); ctx.lineTo(0.5, -9); ctx.stroke();
    } else if (appearance.accessory === "Müts") {
      ctx.fillStyle = "#e9c46a";
      ctx.beginPath(); ctx.ellipse(0, -10.8, 4.3, 2.6, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-4, -11, 8, 1.2);
    } else if (appearance.accessory === "Kõrvarõngad") {
      ctx.fillStyle = "#f4d276";
      ctx.beginPath(); ctx.arc(-3.4, -8.5, 0.8, 0, Math.PI * 2); ctx.arc(3.4, -8.5, 0.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCar(car, width, height) {
    const point = worldPoint(car.x, car.y, width, height);
    if (point.x < -30 || point.x > width + 30 || point.y < -15 || point.y > height + 15) return;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(typeof car.facing === "number" ? car.facing - Math.PI / 2 : car.direction < 0 ? Math.PI : 0);
    if (car.type === "bicycle") {
      ctx.strokeStyle = car.color; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-7, 0, 3.2, 0, Math.PI * 2); ctx.arc(7, 0, 3.2, 0, Math.PI * 2);
      ctx.moveTo(-7, 0); ctx.lineTo(-2, -3); ctx.lineTo(2, 0); ctx.lineTo(-7, 0);
      ctx.moveTo(2, 0); ctx.lineTo(7, 0); ctx.lineTo(4, -4); ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#10171b99";
    const length = car.type === "motorcycle" ? 15 : 22;
    const heightPx = car.type === "motorcycle" ? 6 : 8;
    ctx.fillRect(-length / 2 + 1, -heightPx / 2 + 2, length, heightPx);
    ctx.fillStyle = car.color;
    ctx.fillRect(-length / 2, -heightPx / 2, length, heightPx);
    if (car.type !== "motorcycle") {
      ctx.fillStyle = "#25394a";
      ctx.fillRect(-4, -heightPx / 2 + 1, 8, heightPx - 2);
    }
    ctx.fillStyle = "#f5df99";
    ctx.fillRect(length / 2 - 2, -heightPx / 2, 2, 2); ctx.fillRect(length / 2 - 2, 1, 2, 2);
    ctx.restore();
  }

  function blockedByBuilding(x, y, vehicle) {
    const width = vehicle.type === "car" ? 1.4 : 0.8;
    const height = vehicle.type === "car" ? 0.9 : 0.6;
    return buildings.some((building) =>
      Math.abs(x - building.x) < building.w / 2 + width &&
      Math.abs(y - building.y) < building.h / 2 + height);
  }

  function moveVehicle(vehicle, elapsed) {
    const turn = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0);
    vehicle.facing = (vehicle.facing || 0) + turn * elapsed * (vehicle.type === "bicycle" ? 1.8 : 1.35);
    const throttle = (keys.has("w") ? 1 : 0) - (keys.has("s") ? 0.6 : 0);
    if (throttle) {
      const speed = vehicle.speed * throttle * (keys.has("shift") ? 1.25 : 1);
      const dx = Math.sin(vehicle.facing) * speed * elapsed;
      const dy = -Math.cos(vehicle.facing) * speed * elapsed;
      const nextX = clamp(state.player.x + dx, -7, 92);
      const nextY = clamp(state.player.y + dy, -11, 20);
      if (!blockedByBuilding(nextX, state.player.y, vehicle)) state.player.x = nextX;
      if (!blockedByBuilding(state.player.x, nextY, vehicle)) state.player.y = nextY;
    }
    state.player.x = clamp(state.player.x, -7, 92);
    state.player.y = clamp(state.player.y, -11, 20);
    vehicle.x = state.player.x;
    vehicle.y = state.player.y;
    state.facing = vehicle.facing;
    state.walkPhase += elapsed * 8;
  }

  function updateAmbient(elapsed) {
    pedestrians.forEach((pedestrian) => {
      pedestrian.x += pedestrian.speed * pedestrian.direction * elapsed;
      if (pedestrian.x > 95) pedestrian.x = -12;
      if (pedestrian.x < -12) pedestrian.x = 95;
    });
    traffic.forEach((car) => {
      car.x += car.speed * car.direction * elapsed;
      if (car.x > 98) car.x = -24;
      if (car.x < -24) car.x = 98;
    });
  }

  function frame(timestamp) {
    const elapsed = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.1) : 0;
    lastFrame = timestamp;
    if (!state.panel) {
      const vehicle = activeVehicle();
      if (vehicle) {
        moveVehicle(vehicle, elapsed);
      } else {
        const speed = elapsed * (keys.has("shift") ? 4 : 2);
        const dx = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0);
        const dy = (keys.has("s") ? 1 : 0) - (keys.has("w") ? 1 : 0);
        if (dx || dy) {
          const length = Math.hypot(dx, dy);
          state.player.x = clamp(state.player.x + dx / length * speed, -7, 92);
          state.player.y = clamp(state.player.y + dy / length * speed, -11, 20);
          state.facing = Math.atan2(dy, dx) + Math.PI / 2;
          state.walkPhase += elapsed * 11;
        }
      }
      updateAmbient(elapsed);
      advanceTime(elapsed / 60);
    }
    drawMap();
    refreshHud();
    requestAnimationFrame(frame);
  }
  const keys = new Set();

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["w", "a", "s", "d", "shift", "tab", "backspace"].includes(key) || event.key === " ") event.preventDefault();
    if (event.target.matches("input")) return;
    if (key === "tab" && !state.panel) { state.phoneTab = "Pank"; setPanel("phone", "Telefon"); }
    else if (key === "p" && !state.panel) setPanel("pause", "Paus ja salvestused");
    else if (key === "backspace" && state.panel) closePanel();
    else if (key === "e" && !state.panel) interact();
    else if (["w", "a", "s", "d", "shift"].includes(key) && !state.panel) keys.add(key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  document.addEventListener("click", action);
  window.addEventListener("resize", resizeCanvas);
  canvas.addEventListener("click", (event) => {
    if (state.panel || activeVehicle()) return;
    const rect = canvas.getBoundingClientRect();
    state.player.x = clamp(state.player.x + (event.clientX - rect.left - rect.width / 2) / WORLD_SCALE, -7, 92);
    state.player.y = clamp(state.player.y + (event.clientY - rect.top - rect.height / 2) / WORLD_SCALE, -11, 20);
  });

  window.addEventListener("beforeunload", () => {
    stopMusic();
    try { localStorage.setItem(savePrefix + "0", JSON.stringify(saveData())); } catch (error) { console.error("Autosave failed", error); }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === "musicSim.browser.project" && state.panel === "music") renderPanel();
  });

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(savePrefix + 0);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && saved.version === 1 && saved.player && saved.needs) {
        Object.assign(state, saved);
        state.jobShiftsWorked = Number.isFinite(saved.jobShiftsWorked) ? saved.jobShiftsWorked : (Number(saved.shiftsWorked) || 0);
        state.concertsPerformed = Number.isFinite(saved.concertsPerformed) ? saved.concertsPerformed : 0;
        state.lastConcertDay = Number.isFinite(saved.lastConcertDay) ? saved.lastConcertDay : 0;
        state.discoveries = saved.discoveries && typeof saved.discoveries === "object" && !Array.isArray(saved.discoveries) ? saved.discoveries : {};
        state.investments = {
          studio: false,
          beatStore: false,
          merchStand: false,
          ...(saved.investments && typeof saved.investments === "object" && !Array.isArray(saved.investments) ? saved.investments : {})
        };
        state.panel = "";
        notify(`Tere tagasi! Jätkad päevast ${state.day}.`);
      }
    } catch (error) {
      console.error("Autosave load failed", error);
      notify("Automaatsalvestus on vigane. Alustad uut mängu.");
    }
  }

  loadSavedGame();
  resizeCanvas();
  refreshHud();
  requestAnimationFrame(frame);
})();
