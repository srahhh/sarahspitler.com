/* Search result card system: an interactive viewer of Intel.com's result cards.
   Pick a content type, then switch its extras (image, metadata, button), content, states,
   language and viewport. The numbered notes are the annotations from the system file. */
(() => {
  const root = document.querySelector("[data-cardlab]");
  if (!root) return;
  const IMG = "../assets/img/intel/cards/";

  /* ---------- Icons ---------- */
  const I = {
    lock: '<svg class="rc__ico" viewBox="0 0 12 14" aria-hidden="true"><path fill="currentColor" d="M3 6V4a3 3 0 0 1 6 0v2h.5A1.5 1.5 0 0 1 11 7.5v5A1.5 1.5 0 0 1 9.5 14h-7A1.5 1.5 0 0 1 1 12.5v-5A1.5 1.5 0 0 1 2.5 6H3Zm1.5 0h3V4a1.5 1.5 0 0 0-3 0v2Z"/></svg>',
    pdf: '<svg class="rc__ico rc__ico--sm" viewBox="0 0 12 14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.2" d="M1.6.6h5.8l3 3v9.8H1.6z M7.4.6v3h3"/><path fill="none" stroke="currentColor" stroke-width="1" d="M3.6 10.6c1-2.6 1.6-4.6 1.4-5.6-.2-.8-1-.4-.8.6.3 1.6 2 3.6 3.4 4 1 .3 1.2-.6.2-.7-1.6-.2-3.4.5-4.2 1.7Z"/></svg>',
    video: '<svg class="rc__ico" viewBox="0 0 18 12" aria-hidden="true"><rect x=".7" y=".7" width="11.6" height="10.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12.6 4.4 17.2 1.6v8.8l-4.6-2.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    down: '<svg class="rc__chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    up: '<svg class="rc__chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 6.5 6 1.5l5 5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    arrow: '<svg class="rc__ico rc__ico--sm" viewBox="0 0 14 12" aria-hidden="true"><path d="M0 6h12M7 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    mark: '<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M1.2 1.2h11.6v15.4L7 12.6l-5.8 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    marked: '<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M1.2 1.2h11.6v15.4L7 12.6l-5.8 4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8"/></svg>',
  };

  /* ---------- Shared strings ---------- */
  const L = {
    en: { seeMore: "See More", download: "Download", more: "More versions", details: "View Details", showSub: "Show sub-topics", hideSub: "Hide sub-topics", showRep: "Show replies", hideRep: "Hide replies", updated: "Updated", new: "New", versions: "5 versions", updatedL: "Last Updated:", file: "File:", cid: "Content ID:", version: "Version:" },
    de: { seeMore: "Weitere Informationen", download: "Herunterladen", more: "weitere Versionen", details: "Details anzeigen", showSub: "Unterthemen anzeigen", hideSub: "Unterthemen ausblenden", showRep: "Antworten anzeigen", hideRep: "Antworten ausblenden", updated: "Aktualisiert", new: "Neu", versions: "5 Versionen", updatedL: "Letzte Aktualisierung:", file: "Datei:", cid: "Content-ID:", version: "Version:" },
  };
  const SUBTOPICS = [
    ["Preface", "Meteor Lake U P Intel® Core™ Ultra Processor Specification Update … Document Table of Contents … Intel® Core™ Ultra Processors Datasheet, Volume 2 of 2"],
    ["Identification Information", "Meteor Lake U P Intel® Core™ Ultra Processor Specification Update … intel-core-ultra-processors-series-1.html"],
    ["Specification Changes", "Meteor Lake U P Intel® Core™ Ultra Processor Specification Update … Legal Revision History Preface Identification Information Summary Tables of Changes … None."],
  ];
  const VERSIONS = ["24.2", "23.1", "20.1", "16-1", "15-0"];

  /* Notes common to every card */
  const N = {
    eyebrow: "Assigned content type displays as eyebrow.",
    eyebrowFallback: "Assigned content type displays as eyebrow. If no content type is available, use the filter name for the eyebrow (e.g. “Product Information”).",
    side: "Image or button: the permutations (Nothing, Image, Metadata, Button, Button + Metadata) never pair the two, because they share the right-hand column.",
    mobileFold: "“Folding” feature not present in mobile.",
    mobileImg: "Mobile: imagery removed from mobile cards, except partner cards, which keep their logos.",
    mobileImgOff: "No images allowed on mobile cards, except partner cards.",
  };

  /* ---------- Content types ---------- */
  /* tr(en, de): the German where it's asked for. Real German from the system file where it has some;
     the rest is translated from the English examples. */
  const trOf = (s) => (en, de) => (s.lang === "de" ? de : en);
  const SUB_DE = [
    ["Vorwort", "Meteor Lake U P Intel® Core™ Ultra Prozessor – Spezifikationsupdate … Inhaltsverzeichnis … Intel® Core™ Ultra Prozessoren, Datenblatt, Band 2 von 2"],
    ["Identifikationsinformationen", "Meteor Lake U P Intel® Core™ Ultra Prozessor – Spezifikationsupdate … intel-core-ultra-processors-series-1.html"],
    ["Spezifikationsänderungen", "Meteor Lake U P Intel® Core™ Ultra Prozessor – Spezifikationsupdate … Rechtliche Hinweise, Revisionsverlauf, Vorwort, Identifikationsinformationen, Übersichtstabellen der Änderungen … Keine."],
  ];
  const sub = (s) => (s.lang === "de" ? SUB_DE : SUBTOPICS);
  const PARTNER_CARDS = ["offering", "titanium", "gold", "member", "distributor"];
  const noExtra = (what) => `No ${what} allowed on this card type.`;

  const TYPES = [
    {
      id: "product", label: "Product",
      can: ["Nothing", "Image", "Metadata", "Button", "Button + Metadata"],
      has: { img: ["16:9", "1:1"], meta: true, cta: false },
      titles: true, descs: ["full", "short"],
      states: [
        { key: "eyebrow", label: "Eyebrow", opts: [["type", "Content type"], ["filter", "Fallback: Filter name"]] },
        { key: "metaSet", label: "Metadata set", opts: [["specs", "Specifications"], ["doc", "Document"]], when: (s) => s.meta },
        { key: "fold", label: "Sub-topics", opts: [["closed", "Folded"], ["open", "Expanded"]], when: (s) => s.meta && s.metaSet === "doc", off: (s) => s.view === "mobile" && N.mobileFold },
      ],
      init: { img: "16:9", meta: false, cta: false, title: "short", desc: "full", eyebrow: "type", metaSet: "specs", fold: "closed" },
      build(s) {
        const tr = trOf(s), de = s.lang === "de", m = { notes: [] };
        m.eyebrow = { text: s.eyebrow === "filter" ? tr("Product Information", "Produktinformationen") : tr("Product Overview", "Produktübersicht") };
        m.title = s.title === "long"
          ? tr("Introduction to Intel® RealSense™ Touchless Control Software – Intel® RealSense™ Depth and Tracking Cameras", "Einführung in die Intel® RealSense™ Touchless Control Software – Intel® RealSense™ Tiefen- und Tracking-Kameras")
          : tr("Intel® <b>Core™ Ultra 7</b> Processor 155H", "Intel® <b>Core™ Ultra 7</b> Prozessor 155H");
        m.desc = { text: s.desc === "short"
          ? tr("Quick reference with specifications, features, and technologies.", "Kurzreferenz mit Spezifikationen, Funktionen und Technologien.")
          : tr("Intel® Core™ Ultra 7 Processor 155H (24M Cache, up to 4.80 GHz) quick reference with specifications, features, and technologies.", "Kurzreferenz zum Intel® Core™ Ultra 7-Prozessor 155H (24 MB Cache, bis zu 4,80 GHz) mit Spezifikationen, Funktionen und Technologien.") };
        if (s.img) m.img = { src: IMG + (s.img === "1:1" ? "core-ultra.webp" : "vpro.webp"), ratio: s.img };
        if (s.meta && s.metaSet === "specs") m.meta = de
          ? [["Produktkollektion:", "7th Generation Intel® Core™ i7 Prozessors", 1], ["Kerne:", "2"], ["Maximale Turbofrequenz:", "3.90 GHz"], ["Cache:", "4 MB Intel® Smart Cache"], ["Prozessorgrafik‡:", "Intel® HD Graphics 620"]]
          : [["Product Collection:", "7th Generation Intel® Core™ i7 Processors", 1], ["Cores:", "2"], ["Max Turbo Frequency:", "3.90 GHz"], ["Cache:", "4 MB Intel® Smart Cache"], ["Processor Graphics ‡:", "Intel® HD Graphics 620"]];
        if (s.meta && s.metaSet === "doc") {
          const l = L[s.lang];
          m.meta = [[l.updatedL, tr("08/29/2024", "29.08.2024")], [l.cid, "683750"], [l.version, "24.2"]];
          if (s.view !== "mobile") m.fold = { open: s.fold === "open", show: l.showSub, hide: l.hideSub, items: sub(s) };
        }
        const n = m.notes;
        n.push(["eyebrow", N.eyebrowFallback]);
        if (s.img) n.push(["img", s.img === "1:1" ? "With 1:1 image." : "With 16:9 image."]);
        else n.push(["title", "No image."]);
        if (s.title === "long") n.push(["title", s.img ? "Long title w/ image." : "Long title."]);
        if (s.desc === "short") n.push(["desc", s.img ? "Short description w/ image." : "Short description."]);
        if (s.meta && s.metaSet === "specs") n.push(["meta", s.img ? "Metadata with image." : "Specifications (metadata, no CTA): items fill the extra space to display 4 across."]);
        if (s.meta && s.metaSet === "doc") n.push(["meta", "Metadata, no CTA, folding feature."]);
        if (de) n.push(["eyebrow", s.meta ? "Localization, with metadata: Specifications card, localized to German." : "Localization: long words for content types (especially those without breaks, as is common in German) are well-suited by a dynamic-width eyebrow with plenty of space to expand horizontally."]);
        return m;
      },
    },
    {
      id: "support", label: "Support",
      can: ["Nothing", "Image", "Metadata (recommended enhancement)", "Button", "Button + Metadata"],
      has: { img: [], meta: true, cta: false }, metaLabel: "Metadata ✦",
      titles: true, descs: ["full", "short"],
      states: [],
      init: { img: null, meta: false, cta: false, title: "long", desc: "full" },
      build(s) {
        const tr = trOf(s), de = s.lang === "de", m = { notes: [] };
        m.eyebrow = { text: tr("Support Articles", "Support-Artikel") };
        m.title = s.title === "long"
          ? tr("Why does the o_tx_pll_locked signal of the GTS transceivers show an asserted state when there is no input reference clock for Agilex™ 5 devices in the Quartus® Prime Pro Edition Software version 24.1 and 24.2?",
            "Warum zeigt das Signal o_tx_pll_locked der GTS-Transceiver bei Agilex™ 5-Bausteinen in der Quartus® Prime Pro Edition Software Version 24.1 und 24.2 einen aktivierten Zustand an, obwohl kein Eingangsreferenztakt anliegt?")
          : tr("Graphics Driver Installer Fails to Install Driver Versions", "Installationsprogramm für Grafiktreiber kann Treiberversionen nicht installieren");
        m.desc = s.desc === "short" ? { text: tr("This has been fixed with driver 32.0.101.5972 and newer.", "Dies wurde mit Treiber 32.0.101.5972 und neuer behoben.") }
          : { text: tr("Due to a problem in the Quartus® Prime Pro Edition Software versions 24.1 and 24.2, the o_tx_pll_locked signal does not reflect the correct status of the TX PLLs in the GTS transceiver. This causes the o_tx_pll_locked signal to be incorrectly asserted without an input reference clock",
            "Aufgrund eines Problems in der Quartus® Prime Pro Edition Software Version 24.1 und 24.2 gibt das Signal o_tx_pll_locked nicht den korrekten Status der TX-PLLs im GTS-Transceiver wieder. Dadurch wird das Signal o_tx_pll_locked ohne Eingangsreferenztakt fälschlicherweise aktiviert"), more: true };
        if (s.meta) m.meta = de ? [["Abschnitt:", "Grafik"], ["Thema:", "Fehlerbehebung"], ["Zuletzt bewertet:", "04.09.2024"]]
          : [["Section:", "Graphics"], ["Topic:", "Troubleshooting"], ["Last reviewed:", "09/04/2024"]];
        const n = m.notes;
        n.push(["eyebrow", N.eyebrow]);
        n.push(["title", s.title === "long" ? "Long title + description." : "Short title + description."]);
        if (s.meta) n.push(["meta", "Enhancement: start including metadata on Support cards. Topic → content type?"]);
        if (de) n.push(["eyebrow", "Localization."]);
        return m;
      },
    },
    {
      id: "drivers", label: "Drivers + Software",
      can: ["Nothing", "Image", "Metadata", "Button", "Button + Metadata"],
      has: { img: [], meta: true, cta: true },
      titles: (s) => s.source === "driver", descs: ["full", "short"],
      states: [{ key: "source", label: "Result", opts: [["driver", "Driver download"], ["docs", "Docs + Resources result"]] }],
      init: { img: null, meta: true, cta: true, title: "short", desc: "full", source: "driver" },
      build(s) {
        const tr = trOf(s), l = L[s.lang], m = { notes: [] }, docs = s.source === "docs";
        m.eyebrow = { text: docs ? tr("Software Containers", "Software-Container") : tr("Drivers and Software", "Treiber und Software") };
        m.title = docs ? "Scalable Video Technology" : s.title === "long"
          ? tr("Intel® Wireless Bluetooth® Drivers for Windows® 10 and Windows 11*", "Intel® Wireless Bluetooth®-Treiber für Windows® 10 und Windows 11*")
          : tr("Intel® Arc™ & Iris® Xe Graphics - Windows*", "Intel® Arc™ & Iris® Xe Grafik – Windows*");
        m.desc = { text: docs
          ? tr("Scalable Video Technology (SVT) is a software-based video coding technology that is highly optimized for Intel® Xeon® Scalable processors and Intel® Xeon® D processors.", "Scalable Video Technology (SVT) ist eine softwarebasierte Videocodierungstechnologie, die für Intel® Xeon® Scalable Prozessoren und Intel® Xeon® D Prozessoren hochgradig optimiert ist.")
          : s.desc === "short"
          ? tr("Installs Intel® Wireless Bluetooth® version 23.70.3. Driver version varies depending on the wireless adapter installed.", "Installiert Intel® Wireless Bluetooth® Version 23.70.3. Die Treiberversion hängt vom installierten WLAN-Adapter ab.")
          : tr("This download installs Intel® Graphics Driver 32.0.101.5989 for Intel® Arc™ A-Series Graphics, Intel® Iris® Xe Graphics, and Intel® Core™ Ultra Processors with Intel® Arc™ Graphics.", "Mit diesem Download wird der Intel® Grafiktreiber 32.0.101.5989 für Intel® Arc™ Grafik der A-Serie, Intel® Iris® Xe Grafik und Intel® Core™ Ultra Prozessoren mit Intel® Arc™ Grafik installiert.") };
        if (s.meta) m.meta = docs ? [[l.updatedL, tr("09/07/2021", "07.09.2021")], [l.file, tr("URL (1004.60 KB)", "URL (1004,60 KB)")], [l.cid, "674071"], [l.version, tr("Latest", "Neueste")]]
          : [[tr("Date:", "Datum:"), tr("09/04/2023", "04.09.2023")], [l.version, "32.0.101.5989"]];
        if (s.cta) m.cta = l.download;
        const n = m.notes;
        n.push(["eyebrow", N.eyebrow]);
        if (docs) n.push(["eyebrow", "Docs + Resources cards occasionally show in drivers. The content type value replaces ‘Drivers + Updates’ in the eyebrow."]);
        if (s.meta && !docs) n.push(["meta", "Metadata: version not selectable."]);
        if (s.cta) n.push(["cta", s.meta ? "CTA + metadata." : "CTA."]);
        return m;
      },
    },
    {
      id: "docs", label: "Documentation + Resources",
      can: ["Nothing", "Image", "Metadata", "Button", "Button + Metadata"],
      has: { img: (s) => (s.kind === "video" ? ["16:9"] : []), meta: true, cta: true },
      imgOff: "No images allowed on PDF or web page results; only videos carry a thumbnail.",
      titles: (s) => s.kind === "pdf", descs: ["full", "short"],
      states: [
        { key: "kind", label: "File", opts: [["pdf", "PDF"], ["video", "Video"], ["url", "Web page"]] },
        { key: "flag", label: "Status", opts: [["none", "None"], ["new", "New"], ["updated", "Updated"]] },
        { key: "access", label: "Access", opts: [["public", "Public"], ["priv", "Privileged"]] },
        { key: "versions", label: "Versions", opts: [["one", "One"], ["more", "More versions"], ["popup", "Popup open"]], off: (s) => !s.cta && "“More versions” sits under the Download button, so it needs the button." },
        { key: "fold", label: "Sub-topics", opts: [["none", "None"], ["closed", "Folded"], ["open", "Expanded"]], when: (s) => s.kind !== "video", off: (s) => s.view === "mobile" && N.mobileFold },
        { key: "account", label: "Visitor", opts: [["out", "Signed out"], ["in", "Signed in"], ["saved", "Saved it"]] },
        { key: "internal", label: "Audience", opts: [["no", "Public"], ["yes", "Intel internal"]] },
      ],
      init: { img: null, meta: true, cta: true, title: "short", desc: "full", kind: "pdf", flag: "updated", access: "priv", versions: "more", fold: "none", account: "out", internal: "no" },
      build(s) {
        const tr = trOf(s), de = s.lang === "de", l = L[s.lang], m = { notes: [] }, long = s.title === "long", short = s.desc === "short";
        if (s.flag !== "none") m.flag = s.flag === "new" ? l.new : l.updated;
        if (s.kind === "pdf") {
          m.eyebrow = { text: de ? (long ? "Datenblätter zur Materialdeklaration (MDDS)" : "Declaration of Conformities (DoC)") : (long ? "Material Declaration Data Sheet" : "Datasheet") };
          m.title = de ? (long ? "Intel Xeon Processors D-1579A, D-1530, D-1526, D-1559, D-1557, D-1567, D-1577, D-1587, D-1571, D-1581, D-1529, D-1537, D-1533, D-1518, D-1528, D-1527, D-1548, D-1539, D-1531, D-1521, D-1541 - MDDS" : "Intel® Ethernet-Netzwerkadapter OCP E810-CQDA1 (K87317) - Konformitätserklärung")
            : (long ? "Intel® <b>Core™ Ultra 5</b> processor 125H, <b>Ultra 7</b> processor 155H, <b>Ultra 9</b> processor 185H - 83448 - MDDS" : "Intel® <b>Core™ Ultra</b> Processor Datasheet Volume 1 of 2");
          m.desc = de
            ? (long ? (short ? { text: "Datenblätter zur Materialdeklaration für Intel Xeon Prozessoren der Serie D-1500." } : { text: "Die Arria® 10- und Cyclone® 10 GX-FPGAs umfassen einen konfigurierbaren, gehärteten Protokollstapel für PCI Express*, der die Avalon® Streaming (ST)-Schnittstelle nutzt, um die Konfigurationen von Endpoint und Root Port zu unterstützen und mit Gen1-, Gen2- und Gen3-Geschwindigkeiten läuft mit 1, 2, 4 und 8 Bahnen Konfigurationen", more: true })
              : { text: short ? "Konformitätserklärung für Intel® Ethernet-Netzwerkadapter OCP E810-CQDA1 (K87317)." : "Konformitätserklärung für Intel® Ethernet-Netzwerkadapter OCP E810-CQDA1 (K87317), früher bekannt als Bowman Flat" })
            : { text: short ? "Material Declaration Data Sheet for the following MM#(s): 99CDJZ 99CDJV 99CGJT." : "This describes all publicly disclosed specifications including electrical characteristics, mechanical, and component functionality, a list of major features, a functional description, and an architectural overview." };
          if (s.meta) m.meta = de ? [[l.updatedL, "29.04.2022"], [l.file, (long ? "PDF $pdf (857.98 KB)" : "PDF $pdf (137.5 KB)")], [l.cid, long ? "709133" : "794838"], [l.version, long ? "2.1.0 (VRB1 & ACC100)" : "1"]]
            : [[l.updatedL, "08/22/2023"], [l.file, "PDF $pdf (347.98 KB)"], [l.cid, "786843"], [l.version, "V1.1"]];
        } else if (s.kind === "video") {
          m.eyebrow = { text: tr("Demo Video", "Demovideo") };
          m.title = tr("Up Down Cross Conversion (UDX) Demo on Agilex™ 7 FPGA I-Series SoC Development Kit <b>Video</b> ", "Demo zu Up Down Cross Conversion (UDX) auf dem Agilex™ 7 FPGA I-Series SoC Development Kit <b>Video</b> ") + I.video;
          m.desc = short ? { text: tr("This demo guides users through harnessing IPs from the Altera® FPGA Video and Vision Processing Suite.", "Diese Demo zeigt, wie Sie IPs aus der Altera® FPGA Video and Vision Processing Suite nutzen.") }
            : { text: tr("This demo guides users through harnessing IPs from the Altera® FPGA Video and Vision Processing Suite, integrating Video Connectivity cores. It details the utilization of standard Video FPGA IP cores to craft", "Diese Demo zeigt, wie Sie IPs aus der Altera® FPGA Video and Vision Processing Suite nutzen und Video-Connectivity-Cores integrieren. Sie erläutert den Einsatz von Standard-Video-FPGA-IP-Cores, um"), more: true };
          if (s.img) m.img = { src: IMG + "udx-video.webp", ratio: "16:9" };
          if (s.meta) m.meta = [[l.updatedL, tr("12/07/2023", "07.12.2023")], [tr("Duration:", "Dauer:"), tr("25 Minutes", "25 Minuten")], [l.cid, "794824"], [l.version, "1.0"]];
        } else {
          m.eyebrow = { text: tr("Development User Guides", "Entwicklerhandbücher") };
          m.title = tr("Floating-Point Intel® FPGA IP User Guide", "Floating-Point Intel® FPGA IP – Benutzerhandbuch");
          m.desc = { text: short ? tr("A user guide for floating-point IPs in FPGA devices.", "Ein Benutzerhandbuch für Floating-Point-IPs in FPGA-Bausteinen.")
            : tr("This user guide describes the functional description, steps to generate, and guidelines to design floating-point IPs in FPGA devices.", "Dieses Benutzerhandbuch beschreibt die Funktionen, die Schritte zur Generierung und Richtlinien für das Design von Floating-Point-IPs in FPGA-Bausteinen.") };
          if (s.meta) m.meta = [[l.updatedL, tr("08/29/2024", "29.08.2024")], [l.cid, "683750"], [l.version, "24.2"]];
        }
        if (s.access === "priv") m.lock = true;
        if (s.cta) {
          m.cta = l.download;
          if (s.versions !== "one") m.more = l.more;
          if (s.versions === "popup") m.popup = { title: l.versions, items: VERSIONS };
        }
        if (s.internal === "yes") m.details = l.details;
        if (s.kind !== "video" && s.fold !== "none" && s.view !== "mobile") m.fold = { open: s.fold === "open", show: l.showSub, hide: l.hideSub, items: sub(s) };
        if (s.account !== "out") m.bookmark = s.account === "saved";
        const n = m.notes;
        n.push(["eyebrow", N.eyebrow]);
        if (m.flag) n.push(["flag", s.flag === "new" ? "“New” additional eyebrow." : "“Updated” additional eyebrow."]);
        if (!s.meta && !s.cta && long) n.push(["title", "No CTA, no metadata. Long title."]);
        if (m.lock) n.push(["title", "Privileged access (lock icon)."]);
        if (s.kind === "video") n.push(["img", "Metadata. Uses video thumbnail. Replaced the ‘File’ label with ‘Duration’."]);
        if (s.kind === "url" && s.meta) n.push(["meta", "Metadata, no CTA or image. Note the URL filetype has been omitted. Previously displayed as File: URL (0.0KB)."]);
        if (s.kind === "pdf" && s.meta) n.push(["meta", s.cta ? "CTA, metadata: addition of PDF icon in metadata." : "Metadata: addition of PDF icon in metadata."]);
        if (s.cta && !s.meta) n.push(["cta", "CTA."]);
        if (m.more && !m.popup) n.push(["more", "Selectable version w/ popup. Retains the “More versions” current pattern."]);
        if (m.popup) n.push(["popup", "Version popup active. If the number of items exceeds the height of the popup, it scrolls vertically. Closed by “X” or selecting outside of the popup."]);
        if (m.fold) n.push(["fold", m.fold.open ? "Expanded “folded” content." : "“Folded” content under Show More."]);
        if (m.bookmark === false) n.push(["bookmark", "Bookmark not selected: for a logged-in user, the item is “save-able” to My Intel bookmarks."]);
        if (m.bookmark === true) n.push(["bookmark", "Bookmark selected: for a logged-in user, the item has been “saved” in bookmarks in My Intel."]);
        if (m.details) n.push(["details", "Internal view: “View Details” is currently used for Intel internal access only, and links off to a view of the associated data."]);
        if (de) n.push(["eyebrow", long && s.kind === "pdf" ? "Localized (German), worst-case data: the longest title, eyebrow and version name in the set." : "Localized (German)."]);
        return m;
      },
    },
    {
      id: "partners", label: "Partners",
      can: ["Nothing", "Image", "Metadata", "Button", "Button + Metadata"],
      has: { img: (s) => ({ offering: ["16:9"], titanium: ["16:9"], gold: ["16:9"], member: ["16:9"], distributor: ["16:9"], training: [], ipa: ["1:1"] })[s.kind], meta: (s) => s.kind !== "ipa", cta: false },
      /* Partner and offering cards always carry metadata, and they're the only cards whose description is optional */
      metaRequired: (s) => PARTNER_CARDS.includes(s.kind) && "Metadata is required on partner and offering cards.",
      titles: false, descs: (s) => (s.kind === "member" ? ["none"] : PARTNER_CARDS.includes(s.kind) ? ["full", "none"] : ["full"]),
      states: [
        { key: "kind", label: "Result", top: true, note: (s) => (PARTNER_CARDS.includes(s.kind) ? "Partner and offering cards: metadata required, description optional." : ""), opts: [["offering", "Offering"], ["titanium", "Titanium partner"], ["gold", "Gold partner"], ["member", "Member partner"], ["distributor", "Distributor"], ["training", "Training"], ["ipa", "Partner Alliance content"]] },
        { key: "rec", label: "Blade spot", opts: [["no", "Regular"], ["yes", "Recommended"]], when: (s) => ["offering", "titanium", "gold", "member", "distributor"].includes(s.kind) },
      ],
      init: { img: "16:9", meta: true, cta: false, desc: "full", kind: "titanium", rec: "no" },
      build(s) {
        const tr = trOf(s), m = { notes: [] }, k = s.kind;
        const type = tr("Partner Type:", "Partnertyp:"), oem = tr("Original Equipment Manufacturer (OEM)", "Originalgerätehersteller (OEM)");
        const D = {
          offering: { eb: tr("Offerings", "Angebote"), t: tr("C6030-0080 | Ultra-compact Industrial PC", "C6030-0080 | Ultrakompakter Industrie-PC"),
            d: tr("The C603x series unites high-performance Intel® Core™ i-series processors of the 11th generation up to Intel® Core™ i7 with extremely compact housing dimensions. The processors from the 65-W class have only been used in the much larger ATX-based Industrial PCs up to now", "Die Serie C603x vereint leistungsstarke Intel® Core™ i-Prozessoren der 11. Generation bis Intel® Core™ i7 mit äußerst kompakten Gehäuseabmessungen. Prozessoren der 65-W-Klasse kamen bisher nur in deutlich größeren ATX-basierten Industrie-PCs zum Einsatz"),
            img: "c6030.webp", meta: [[tr("By:", "Von:"), "Beckhoff Automation GmbH & Co. KG", 1], [tr("Category:", "Kategorie:"), tr("Component / Board Other HW and Boards", "Komponente / Board, sonstige Hardware und Boards"), 1]] },
          titanium: { eb: tr("Titanium Partner", "Titanium-Partner"), tier: "titanium", t: "Beckhoff Automation GmbH & Co. KG",
            d: tr("Beckhoff implements open automation systems using proven PC-based control technology. The main areas that the product range covers are industrial PCs, I/O and fieldbus components, drive technology, automati", "Beckhoff realisiert offene Automatisierungssysteme auf Basis bewährter PC-basierter Steuerungstechnik. Das Produktspektrum umfasst Industrie-PCs, I/O- und Feldbuskomponenten, Antriebstechnik, Automatisi"),
            img: "beckhoff.webp", meta: [[type, oem, 1]] },
          gold: { eb: tr("Gold Partner", "Gold-Partner"), tier: "gold", t: "PORTWELL, INC",
            d: tr("Portwell, a world-leading innovator in Industrial PC and embedded computing solutions, and an IoT Solutions Titanium Partner of the Intel Partner Alliance, develops a wide-range of cutting-edge platforms to meet versatile needs of mission-critical applications. We provide board-level", "Portwell, ein weltweit führender Innovator bei Industrie-PCs und Embedded-Computing-Lösungen und IoT Solutions Titanium Partner der Intel Partner Alliance, entwickelt eine breite Palette modernster Plattformen für die vielfältigen Anforderungen geschäftskritischer Anwendungen. Wir bieten Board-Level"),
            img: "portwell.webp", meta: [[type, oem, 1]] },
          member: { eb: tr("Member Partner", "Member-Partner"), t: "CyberGear", d: null, img: "portwell.webp", meta: [[type, tr("Service Integrator", "Dienstleistungsintegrator"), 1]] },
          distributor: { eb: "Distributor", t: "Synnex Technology International (HK) Ltd.",
            d: tr("Synnex in Greater China is one of several business entities of Synnex Group that ranks second in the world and first in APAC among distributors of products in Component, Computer, Communication, Consumer and Commercial (5C). Synnex has evolved into an integrated matrix organi", "Synnex in Greater China ist eine von mehreren Geschäftseinheiten der Synnex Group, die unter den Distributoren für Komponenten, Computer, Kommunikation, Unterhaltungselektronik und Gewerbe (5C) weltweit an zweiter und im APAC-Raum an erster Stelle steht. Synnex hat sich zu einer integrierten Matrixorgani"),
            img: "synnex.webp", meta: [[type, tr("Distributor / Intel Authorized Distributor (IAD), IoT Solution Aggregator", "Distributor / Intel autorisierter Distributor (IAD), IoT-Lösungsaggregator"), 1]] },
          training: { eb: "E-Learning", t: tr("Intel® Xeon® 6 Processors with E-Cores Key Features: Solve Large-Scale Business Needs with Efficiency", "Intel® Xeon® 6 Prozessoren mit E-Cores – die wichtigsten Funktionen: große Geschäftsanforderungen effizient lösen"),
            d: tr("In this course, we will focus on the current business challenges facing companies and how processors built for efficiency and scalability can solve them.", "In diesem Kurs geht es um die aktuellen geschäftlichen Herausforderungen von Unternehmen und darum, wie Prozessoren, die auf Effizienz und Skalierbarkeit ausgelegt sind, sie lösen können."),
            meta: [["Segment:", tr("Data Center", "Rechenzentrum")], [tr("Duration:", "Dauer:"), tr("17 minutes", "17 Minuten")], [tr("Time to Complete:", "Bearbeitungszeit:"), tr("Unlimited Access", "Unbegrenzter Zugriff")], ["Credits:", "5"], [tr("Course ID:", "Kurs-ID:"), "E-1KNXXD"], [tr("Language:", "Sprache:"), tr("English", "Englisch")]] },
          ipa: { eb: "Intel Partner Alliance", t: s.img ? tr("Insight.tech Editorial Calendar", "Insight.tech Redaktionskalender") : tr("Creating a Design Registration Training", "Schulung: Design-Registrierung erstellen"),
            d: s.img ? tr("Find submission deadlines and key dates in the insight.tech editorial calendar to help with marketing your IoT and embedded solutions.", "Im insight.tech Redaktionskalender finden Sie Einreichungsfristen und wichtige Termine für die Vermarktung Ihrer IoT- und Embedded-Lösungen.")
              : tr("Learn how to create and submit a new Design Registration with this how-to guide and training video.", "In dieser Anleitung mit Schulungsvideo erfahren Sie, wie Sie eine neue Design-Registrierung erstellen und einreichen."),
            img: "intel-tile.webp" },
        }[k];
        if (s.rec === "yes" && this.states[1].when(s)) m.rec = tr("Recommended", "Empfohlen");
        m.eyebrow = { text: D.eb, tier: D.tier };
        m.title = D.t;
        if (s.desc !== "none" && D.d) m.desc = { text: D.d, more: k !== "training" && k !== "ipa" };
        if (s.img && D.img) m.img = { src: IMG + D.img, ratio: s.img, contain: k !== "ipa" };
        if (s.meta && D.meta) m.meta = D.meta;
        if (k === "ipa" && !s.img) m.lock = true;
        const n = m.notes;
        n.push(["eyebrow", N.eyebrow]);
        if (m.rec) n.push(["flag", "Partners + Offerings in the Coveo blade with a “Recommended” item, displayed in the first spot if available."]);
        if (k === "offering") n.push(["meta", "Offering: image, metadata. ‘By’ [partner name] links to the partner page. The category facet links to that category on the Partner Showcase search."]);
        if (D.tier) n.push(["eyebrow", "Partner: image, metadata. Tier used in the eyebrow, with special styling for gold and titanium."]);
        if (k === "member" || k === "distributor") n.push(["eyebrow", "Partner: image, metadata. Tier used in the eyebrow; only gold and titanium get special styling."]);
        if (k === "training") n.push(["meta", "Training: data items are assumptions from Partner University pages."]);
        if (k === "ipa") n.push(s.img ? ["img", "With image: images in this category on prod appear to have rendering issues/artifacting."] : ["title", "No image, privileged access: used on Intel Partner Alliance content."]);
        if (k === "member") n.push(["meta", "Lightest partner card: logo, name and partner type. Metadata is always required; the description is optional."]);
        else if (!m.desc) n.push(["title", "No description: partner cards are the only cards where the description is optional."]);
        return m;
      },
    },
    {
      id: "community", label: "Community",
      can: ["Nothing", "Image", "Metadata", "Button", "Button + Metadata"],
      has: { img: [], meta: true, cta: false },
      titles: true, descs: ["full"],
      states: [{ key: "replies", label: "Replies", opts: [["closed", "Folded"], ["open", "Expanded"]], when: (s) => s.meta, off: (s) => s.view === "mobile" && N.mobileFold }],
      init: { img: null, meta: true, cta: false, title: "long", desc: "full", replies: "closed" },
      build(s) {
        const tr = trOf(s), m = { notes: [] }, l = L[s.lang];
        const q = "<b>Core Ultra 7</b> 165u vs <b>Core Ultra</b> 5 125H";
        m.eyebrow = { text: tr("Community Forum", "Community-Forum") };
        m.title = s.title === "long" ? q : tr("<b>Core ultra</b> 8k support", "<b>Core ultra</b> 8K-Unterstützung");
        if (s.desc === "full") m.desc = { text: q + tr(" Looking for a performance processor which will crunch spreadsheets like Pacman eating … Need a good business option.", " Ich suche einen leistungsstarken Prozessor, der Tabellen verschlingt wie Pac-Man … Brauche eine gute Option fürs Business."), dark: true };
        if (s.meta) m.meta = [[tr("Date:", "Datum:"), tr("06/11/2024", "11.06.2024")], ["Forum:", tr("Processors", "Prozessoren"), 1]];
        if (s.meta && s.view !== "mobile") m.fold = { open: s.replies === "open", show: l.showRep, hide: l.hideRep, replies: true, items: [
          ["Re:" + q + tr(" Hello Poult, … Ultra 5 165U is not in our website so there is a chance that this is an OEM processor.", " Hallo Poult, … Der Ultra 5 165U ist nicht auf unserer Website aufgeführt, daher könnte es sich um einen OEM-Prozessor handeln.")],
          ["Re:" + q + tr(" Hello Poult, … Were you able to check the previous post? Please let us know if you still need assistance. … Intel Customer Support Technician", " Hallo Poult, … Konnten Sie den vorherigen Beitrag lesen? Bitte teilen Sie uns mit, ob Sie weiterhin Unterstützung benötigen. … Intel Kundensupport-Techniker")],
          ["Re:" + q + tr(" Hello Poult, I hope you are having a good day. I am sending another follow up hoping that you are now talking to the manufacturer of …", " Hallo Poult, ich hoffe, Sie haben einen schönen Tag. Ich melde mich noch einmal in der Hoffnung, dass Sie inzwischen mit dem Hersteller von …")]] };
        const n = m.notes;
        n.push(["eyebrow", N.eyebrow]);
        if (s.meta) n.push(["meta", "Metadata: can add the respective forum, and provide a link? “Folding” feature used for replies."]);
        if (m.fold && m.fold.open) n.push(["fold", "Expanded state."]);
        if (s.desc === "none") n.push(["title", "Description text not available."]);
        return m;
      },
    },
    {
      id: "newsroom", label: "Newsroom",
      can: ["Nothing", "Image", "Metadata", "Button", "Button + Metadata"],
      has: { img: ["1:1", "16:9"], meta: false, cta: false },
      titles: false, descs: ["full"],
      states: [{ key: "kind", label: "Result", opts: [["article", "Article"], ["kit", "Press kit"]] }],
      init: { img: "1:1", meta: false, cta: false, desc: "full", kind: "article" },
      build(s) {
        const tr = trOf(s), m = { notes: [] }, kit = s.kind === "kit", wide = s.img === "16:9";
        m.eyebrow = { text: kit ? tr("Press Kit", "Pressemappe") : tr("Article", "Artikel") };
        m.title = kit ? tr("Intel® Core™ Ultra Processors (Series 2)", "Intel® Core™ Ultra Prozessoren (Serie 2)")
          : wide ? tr("Intel Core Ultra Extends AI PCs to the Enterprise with New Intel vPro…", "Intel Core Ultra bringt KI-PCs mit dem neuen Intel vPro ins Unternehmen…")
          : tr("More than 500 AI Models Run Optimized on Intel Core Ultra Processors", "Mehr als 500 KI-Modelle laufen optimiert auf Intel Core Ultra Prozessoren");
        m.desc = { text: kit ? tr("Intel Core Ultra 200V series processors will power the industry’s most complete and capable AI PCs.", "Intel Core Ultra Prozessoren der Serie 200V treiben die umfassendsten und leistungsfähigsten KI-PCs der Branche an.")
          : wide ? tr("New vPro platform delivers unmatched productivity, security, manageability and stability for businesses of all sizes.", "Die neue vPro Plattform bietet Unternehmen jeder Größe beispiellose Produktivität, Sicherheit, Verwaltbarkeit und Stabilität.")
          : tr("Intel builds the PC industry’s most robust AI PC toolchain and presents an AI software foundation that developers can trust.", "Intel baut die robusteste KI-PC-Toolchain der Branche und bietet ein KI-Software-Fundament, dem Entwickler vertrauen können.") };
        if (s.img) m.img = { src: IMG + (wide ? "vpro-article.webp" : "ai-models.webp"), ratio: s.img };
        const n = m.notes;
        n.push(["eyebrow", N.eyebrow]);
        n.push(s.img ? ["img", s.img === "1:1" ? "With image: 1:1 aspect ratio." : "With image: 16:9 aspect ratio."] : ["title", "No image."]);
        return m;
      },
    },
  ];

  /* ---------- State ---------- */
  const val = (v, s) => (typeof v === "function" ? v(s) : v);
  const states = {};
  TYPES.forEach((t) => { states[t.id] = Object.assign({ lang: "en", view: "desktop", pins: true }, t.init); });
  let cur = TYPES[0];
  /* on mobile, only partner cards keep their image */
  const noMobImg = (s) => s.view === "mobile" && cur.id !== "partners";
  let hint = "";

  /* ---------- Card rendering ---------- */
  const esc = (h) => h;   /* all strings are our own markup */
  const renderCard = (m, s) => {
    const mob = s.view === "mobile";
    const eb = [];
    if (m.rec) eb.push(`<span class="rc__pill rc__pill--rec" data-part="flag">${m.rec}</span>`);
    if (m.flag) eb.push(`<span class="rc__pill rc__pill--flag" data-part="flag">${m.flag}</span>`);
    if (m.eyebrow) eb.push(`<span class="rc__pill${m.eyebrow.tier ? " rc__pill--" + m.eyebrow.tier : ""}" data-part="eyebrow">${m.eyebrow.text}</span>`);
    const eyebrows = eb.length ? `<div class="rc__eyebrows">${eb.join("")}</div>` : "";
    const img = m.img ? `<div class="rc__img rc__img--${m.img.ratio === "1:1" ? "sq" : "wide"}${m.img.contain ? " rc__img--logo" : ""}" data-part="img"><img src="${m.img.src}" alt=""></div>` : "";
    const title = `<h4 class="rc__title" data-part="title"><a href="#" tabindex="-1">${esc(m.title)}</a>${m.lock ? " " + I.lock : ""}</h4>`;
    const desc = m.desc ? `<p class="rc__desc${m.desc.dark ? " rc__desc--q" : ""}" data-part="desc">${m.desc.text}${m.desc.more ? `…<br><a href="#" tabindex="-1">${L[s.lang].seeMore}</a>` : ""}</p>` : "";
    const meta = m.meta ? `<dl class="rc__meta${m.meta.length === 1 ? " rc__meta--one" : ""}" data-part="meta" style="--cols:${m.img || m.cta ? 3 : 4}">${m.meta.map(([k, v, link]) => `<div><dt>${k}</dt><dd>${link ? `<a href="#" tabindex="-1">${v}</a>` : v.replace("$pdf", I.pdf)}</dd></div>`).join("")}</dl>` : "";
    const actions = m.cta ? `<div class="rc__actions">
        <span class="rc__btn" data-part="cta">${m.cta}</span>
        ${m.more ? `<button type="button" class="rc__link" data-part="more" data-act="versions">${m.more}</button>` : ""}
        ${m.details ? `<a class="rc__link rc__link--sm" href="#" tabindex="-1" data-part="details">${m.details} ${I.arrow}</a>` : ""}
      </div>` : m.details ? `<div class="rc__actions"><a class="rc__link rc__link--sm" href="#" tabindex="-1" data-part="details">${m.details} ${I.arrow}</a></div>` : "";
    const fold = m.fold ? `<div class="rc__fold" data-part="fold">
        <button type="button" class="rc__toggle" data-act="fold" aria-expanded="${m.fold.open}">${m.fold.open ? I.up + " " + m.fold.hide : I.down + " " + m.fold.show}</button>
        ${m.fold.open ? `<ul class="rc__sub${m.fold.replies ? " rc__sub--replies" : ""}">${m.fold.items.map(([a, b]) => `<li><a href="#" tabindex="-1">${a}</a>${b ? `<p>${b}</p>` : ""}</li>`).join("")}</ul>` : ""}
      </div>` : "";
    const bookmark = m.bookmark !== undefined ? `<button type="button" class="rc__mark${m.bookmark ? " is-on" : ""}" data-part="bookmark" data-act="mark" aria-pressed="${m.bookmark}" aria-label="${m.bookmark ? "Saved to bookmarks" : "Save to bookmarks"}">${m.bookmark ? I.marked : I.mark}</button>` : "";
    const popup = m.popup ? `<div class="rc__veil" data-act="close"></div><div class="rc__pop" data-part="popup"><div class="rc__pop-head"><strong>${m.popup.title}</strong><button type="button" data-act="close" aria-label="Close">${I.close}</button></div><ul>${m.popup.items.map((v) => `<li><a href="#" tabindex="-1">${v}</a></li>`).join("")}</ul></div>` : "";
    if (mob) return `<article class="rc rc--m">${bookmark}${eyebrows}${img}${title}${desc}${actions}${meta}${fold}${popup}</article>`;
    const side = img || actions ? `<div class="rc__side">${img}${actions}</div>` : "";
    return `<article class="rc"><div class="rc__main">${eyebrows}${title}${desc}${meta}${fold}</div>${side}${bookmark}${popup}</article>`;
  };

  /* ---------- Controls ---------- */
  const chip = (group, value, label, on, disabled, extra = "") =>
    `<button type="button" class="cl-chip${on ? " is-on" : ""}" data-g="${group}" data-v="${value}" aria-pressed="${on}"${disabled ? ` aria-disabled="true" data-why="${disabled.replace(/"/g, "&quot;")}"` : ""}${extra}>${label}</button>`;
  const group = (label, body, note = "") => `<div class="cl-group"><div class="cl-label">${label}</div><div class="cl-chips">${body}</div>${note ? `<p class="cl-note">${note}</p>` : ""}</div>`;

  const renderControls = () => {
    const t = cur, s = states[t.id];
    const imgs = val(t.has.img, s) || [], hasMeta = val(t.has.meta, s), hasCta = val(t.has.cta, s);
    const out = [];
    const stateGroup = (st) => {
      if (st.when && !st.when(s)) return;
      const off = st.off && st.off(s);
      out.push(group(st.label, st.opts.map(([v, lab]) => chip("st:" + st.key, v, lab, s[st.key] === v, off)).join(""), st.note ? st.note(s) : ""));
    };
    t.states.filter((st) => st.top).forEach(stateGroup);
    const metaReq = t.metaRequired && t.metaRequired(s);
    out.push(group("Extras",
      chip("img", "toggle", "Image", !!s.img && !noMobImg(s), (!imgs.length && (t.imgOff || noExtra("images"))) || (noMobImg(s) && N.mobileImgOff)) +
      chip("meta", "toggle", t.metaLabel || "Metadata", s.meta, (!hasMeta && noExtra("metadata")) || (metaReq && metaReq)) +
      chip("cta", "toggle", "Button", s.cta, !hasCta && noExtra("buttons")),
      `Can have: ${t.can.join(" · ")}` + (t.metaLabel ? "<br>✦ Recommended enhancement" : "")));
    if (s.img && imgs.length > 1 && !noMobImg(s)) out.push(group("Image ratio", imgs.map((r) => chip("ratio", r, r, s.img === r)).join("")));
    const titles = val(t.titles, s), descs = val(t.descs, s);
    if (titles) out.push(group("Title", chip("title", "short", "Short", s.title === "short") + chip("title", "long", "Long", s.title === "long")));
    if (descs.length > 1) out.push(group("Description", descs.map((d) => chip("desc", d, { full: "Full", short: "Short", none: "None" }[d], s.desc === d)).join("")));
    t.states.filter((st) => !st.top).forEach(stateGroup);
    out.push(group("Language", chip("lang", "en", "English", s.lang === "en") + chip("lang", "de", "Deutsch", s.lang === "de")));
    out.push(group("Screen", chip("view", "desktop", "Desktop", s.view === "desktop", narrow && "The desktop card needs a wider screen.") + chip("view", "mobile", "Mobile", s.view === "mobile") + chip("pins", "toggle", "Notes on card", s.pins)));
    return out.join("");
  };

  /* ---------- Layout ---------- */
  root.innerHTML = `
    <div class="cl-tabs" role="tablist" aria-label="Content type">${TYPES.map((t, i) => `<button type="button" role="tab" class="cl-tab" data-t="${t.id}" aria-selected="${i === 0}">${t.label}</button>`).join("")}</div>
    <div class="cl-body">
      <div class="cl-controls"></div>
      <div class="cl-stage">
        <div class="cl-frame"><div class="cl-card"></div><div class="cl-pins" aria-hidden="true"></div></div>
        <p class="cl-hint" aria-live="polite"></p>
        <div class="cl-notes-wrap"><div class="cl-label">Notes</div><ol class="cl-notes"></ol></div>
      </div>
    </div>`;
  const $ = (q) => root.querySelector(q);
  const controls = $(".cl-controls"), frame = $(".cl-frame"), card = $(".cl-card"), pins = $(".cl-pins"), notesEl = $(".cl-notes"), hintEl = $(".cl-hint");
  let narrow = false, model = null;

  const normalise = () => {
    /* keep the state inside what this type and its other settings allow */
    const t = cur, s = states[t.id];
    const imgs = val(t.has.img, s) || [];
    if (s.img && !imgs.length) s.img = null;
    if (s.img && !imgs.includes(s.img)) s.img = imgs[0];
    if (s.meta && !val(t.has.meta, s)) s.meta = false;
    if (t.metaRequired && t.metaRequired(s)) s.meta = true;
    if (s.cta && !val(t.has.cta, s)) s.cta = false;
    const descs = val(t.descs, s); if (!descs.includes(s.desc)) s.desc = descs[0];
    if (narrow) s.view = "mobile";
  };

  /* Numbered pins sit in the gutters beside the card, level with the part each note is about:
     the right-hand column's parts get theirs on the right, everything else on the left */
  const RIGHT = ["img", "cta", "more", "details", "bookmark", "popup"];
  const placePins = () => {
    pins.innerHTML = "";
    const s = states[cur.id];
    if (!s.pins || !model) return;
    const fr = frame.getBoundingClientRect(), cr = card.getBoundingClientRect();
    const placed = { l: [], r: [] };
    model.notes.forEach(([part], i) => {
      const el = card.querySelector(`[data-part="${part}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const side = (s.view === "desktop" && RIGHT.includes(part)) || part === "bookmark" || part === "popup" ? "r" : "l";
      const x = side === "l" ? cr.left - fr.left - 28 : cr.right - fr.left + 8;
      let top = r.top - fr.top + Math.min(r.height, 25) / 2 - 10;
      /* several notes on one spot stack downwards in the gutter */
      for (let hit; (hit = placed[side].find((p) => Math.abs(p - top) < 23)) !== undefined;) top = hit + 23;
      placed[side].push(top);
      const pin = document.createElement("span");
      pin.className = "cl-pin"; pin.textContent = i + 1; pin.dataset.n = i;
      pin.style.left = `${x}px`; pin.style.top = `${top}px`;
      pins.append(pin);
    });
  };

  const highlight = (i, on) => {
    if (!model) return;
    const part = model.notes[i] && model.notes[i][0];
    card.querySelectorAll(`[data-part="${part}"]`).forEach((el) => el.classList.toggle("is-hl", on));
    root.querySelectorAll(`.cl-pin[data-n="${i}"], .cl-notes li[data-n="${i}"]`).forEach((el) => el.classList.toggle("is-hl", on));
  };

  const render = () => {
    normalise();
    const t = cur, s = states[t.id];
    model = t.build(s, t);
    
    if (s.view === "mobile") {
      if (model.img && noMobImg(s)) {
        model.img = null;
        model.notes = model.notes.filter(([part]) => part !== "img");
        model.notes.push(["title", N.mobileImg]);
      } else if (model.img) model.notes.push(["img", N.mobileImg]);
      if (model.fold === undefined && ((t.id === "community" && s.meta) || (t.id === "docs" && s.fold !== "none" && s.kind !== "video") || (t.id === "product" && s.meta && s.metaSet === "doc"))) model.notes.push(["title", N.mobileFold]);
    }
    if ((model.img || model.cta) && (val(t.has.img, s) || []).length && val(t.has.cta, s) && !noMobImg(s)) model.notes.splice(1, 0, [model.img ? "img" : "cta", N.side]);
    controls.innerHTML = renderControls();
    frame.className = "cl-frame cl-frame--" + s.view;
    card.innerHTML = renderCard(model, s);
    notesEl.innerHTML = model.notes.map(([, text], i) => `<li data-n="${i}"><span class="cl-num">${i + 1}</span><span>${text}</span></li>`).join("");
    hintEl.textContent = hint; hint = "";
    root.querySelectorAll(".cl-tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t.id));
    const strip = $(".cl-tabs"), on = strip.querySelector('[aria-selected="true"]');
    if (strip.scrollWidth > strip.clientWidth) {
      const l = on.offsetLeft - strip.offsetLeft, r = l + on.offsetWidth;
      if (l < strip.scrollLeft) strip.scrollTo({ left: l, behavior: "smooth" });
      else if (r > strip.scrollLeft + strip.clientWidth - 16) strip.scrollTo({ left: r - strip.clientWidth + 16, behavior: "smooth" });
    }
    requestAnimationFrame(placePins);
    card.querySelectorAll("img").forEach((im) => im.complete || im.addEventListener("load", placePins, { once: true }));
  };

  /* ---------- Events ---------- */
  root.addEventListener("click", (e) => {
    const tab = e.target.closest(".cl-tab");
    if (tab) { cur = TYPES.find((t) => t.id === tab.dataset.t); render(); return; }
    if (e.target.closest(".rc a")) { e.preventDefault(); return; }
    /* The card's own controls work too: fold and unfold, open the versions popup, bookmark */
    const act = e.target.closest("[data-act]");
    if (act) {
      const s = states[cur.id], a = act.dataset.act;
      if (a === "fold") { const k = cur.id === "community" ? "replies" : "fold"; s[k] = s[k] === "open" ? "closed" : "open"; }
      if (a === "versions") s.versions = "popup";
      if (a === "close") s.versions = "more";
      if (a === "mark") s.account = s.account === "saved" ? "in" : "saved";
      render();
      return;
    }
    const c = e.target.closest(".cl-chip");
    if (!c) return;
    const s = states[cur.id], g = c.dataset.g, v = c.dataset.v;
    if (c.getAttribute("aria-disabled") === "true") { hintEl.textContent = c.dataset.why; return; }
    if (g === "img") {
      if (s.img) s.img = null;
      else { s.img = (val(cur.has.img, s) || [])[0]; if (s.cta) { s.cta = false; hint = "Image and button share the right-hand column, so adding the image removed the button."; } }
    } else if (g === "cta") {
      s.cta = !s.cta;
      if (s.cta && s.img) { s.img = null; hint = "Image and button share the right-hand column, so adding the button removed the image."; }
    } else if (g === "meta") s.meta = !s.meta;
    else if (g === "pins") s.pins = !s.pins;
    else if (g === "ratio") s.img = v;
    else if (g.startsWith("st:")) s[g.slice(3)] = v;
    else s[g] = v;
    const keep = c.dataset.g + "|" + c.dataset.v;
    render();
    const again = [...controls.querySelectorAll(".cl-chip")].find((b) => b.dataset.g + "|" + b.dataset.v === keep);
    if (again) again.focus({ preventScroll: true });
  });
  /* Arrow keys move between content-type tabs */
  $(".cl-tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = TYPES.indexOf(cur), n = (i + (e.key === "ArrowRight" ? 1 : TYPES.length - 1)) % TYPES.length;
    cur = TYPES[n]; render(); root.querySelectorAll(".cl-tab")[n].focus();
  });
  notesEl.addEventListener("pointerover", (e) => { const li = e.target.closest("li"); if (li) highlight(+li.dataset.n, true); });
  notesEl.addEventListener("pointerout", (e) => { const li = e.target.closest("li"); if (li) highlight(+li.dataset.n, false); });
  pins.addEventListener("pointerover", (e) => { const p = e.target.closest(".cl-pin"); if (p) highlight(+p.dataset.n, true); });
  pins.addEventListener("pointerout", (e) => { const p = e.target.closest(".cl-pin"); if (p) highlight(+p.dataset.n, false); });

  /* The desktop card needs room; on a narrow screen the viewer shows the mobile card */
  const fit = () => {
    const was = narrow;
    narrow = root.getBoundingClientRect().width < 640;
    if (narrow !== was) render(); else placePins();
  };
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(root);
  narrow = root.getBoundingClientRect().width < 640;
  render();
})();
