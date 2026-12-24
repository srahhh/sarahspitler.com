/* UPS Forwarding Hub, pay by card: a working prototype of the design.
   Built at desktop width (or phone width on small screens) and scaled to fit its slide.
   Rules follow the notes in the "Credit Card for NAAF" section of the design file.
   Nothing typed here is sent or stored. */
(() => {
  const root = document.querySelector("[data-paylab]");
  if (!root) return;
  const IMG = "../assets/img/ups/";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Icons ---------- */
  const ic = (d, vb = "0 0 20 20", sw = 2) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    check: ic('<path d="M4 10.5l4 4 8-9"/>'),
    ext: ic('<path d="M8 4H4.5A1.5 1.5 0 0 0 3 5.500V15.500A1.500 1.500 0 0 0 4.500 17h10a1.500 1.500 0 0 0 1.500-1.500V12M11.500 3H17v5.500M17 3l-8 8"/>'),
    chevD: ic('<path d="M4.500 7.500 10 13l5.500-5.500"/>', undefined, 2.4),
    chevR: ic('<path d="M7.500 4.500 13 10l-5.500 5.500"/>', undefined, 2.4),
    chevL: ic('<path d="M12.500 4.500 7 10l5.500 5.500"/>', undefined, 2.4),
    bell: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 1.500c.700 0 1.200.500 1.200 1.200v.500c2.600.500 4.300 2.600 4.300 5.300 0 3.200.900 4.300 1.700 5.200.600.700.200 1.800-.800 1.800H3.600c-1 0-1.400-1.100-.800-1.800.800-.900 1.700-2 1.700-5.200 0-2.700 1.700-4.800 4.300-5.300v-.500c0-.700.500-1.200 1.200-1.200zM7.700 16.500h4.600a2.300 2.300 0 0 1-4.600 0z"/></svg>',
    user: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="10" cy="5.800" r="4.300"/><path d="M2.500 18v-1.800c0-2.900 2.200-5 5-5h5c2.800 0 5 2.100 5 5V18z"/></svg>',
    useradd: ic('<circle cx="7.500" cy="6" r="3"/><path d="M2 16.500c0-3 2-4.700 5.500-4.700s5.500 1.700 5.500 4.700zM16 7v5M13.500 9.500h5"/>', undefined, 1.6),
    info: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 3a1.250 1.250 0 1 1 0 2.500A1.250 1.250 0 0 1 10 5zM8.400 8.700h2.500v4.400h.900v1.500H8.200v-1.500h.900v-2.900h-.700z"/></svg>',
    infoo: ic('<circle cx="10" cy="10" r="7.500"/><path d="M10 9.200v4.500M10 6.300v.100"/>', undefined, 1.6),
    warn: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 2.200c.500 0 .900.200 1.100.700l7.300 12.700c.500.900-.100 1.900-1.100 1.900H2.700c-1 0-1.600-1-1.100-1.900L8.900 2.900c.200-.500.600-.700 1.100-.700zM9 7l.300 4.500h1.400L11 7zm1 5.700a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z"/></svg>',
    x: ic('<path d="M5 5l10 10M15 5 5 15"/>', undefined, 2.6),
    cal: ic('<path d="M3.500 5h13v12h-13zM3.500 8.500h13M7 2.800V5M13 2.800V5"/>', undefined, 1.5),
    book: ic('<path d="M4 3.500h12v13H5.500A1.500 1.500 0 0 1 4 15zM4 14h12M7 6.500h6M7 9.500h6"/>', undefined, 1.6),
    plus: ic('<circle cx="10" cy="10" r="7.500"/><path d="M10 6.500v7M6.500 10h7"/>', undefined, 1.7),
    minus: ic('<circle cx="10" cy="10" r="7.500"/><path d="M6.500 10h7"/>', undefined, 1.7),
    dl: ic('<path d="M10 3v9M6 8.500l4 4 4-4M3.500 13.500v3h13v-3"/>'),
    send: ic('<path d="M3 16c.500-5 3.500-7.500 9-7.500V5l5.500 5-5.500 5v-3.500c-4 0-6.800 1-9 4.500z"/>', undefined, 1.8),
    pencil: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 13.500 12 4.500 15.500 8l-9 9H3zM13 3.500 14.300 2.200c.500-.500 1.200-.500 1.700 0l1.800 1.800c.500.500.500 1.200 0 1.700L16.500 7z"/></svg>',
    box: ic('<path d="M10 2.500 17 6v8l-7 3.500L3 14V6zM3 6l7 3.500L17 6M10 9.500v8"/>', undefined, 1.6),
    dollar: ic('<circle cx="10" cy="10" r="7.500"/><path d="M12.300 7.500c-.500-.700-1.300-1-2.300-1-1.300 0-2.200.600-2.200 1.600 0 2.400 4.600 1.200 4.600 3.600 0 1.100-1 1.800-2.400 1.800-1.100 0-2-.400-2.500-1.200M10 5v10"/>', undefined, 1.5),
    msg: ic('<path d="M3 4h14v10H9l-3.500 3v-3H3zM6 7.500h8M6 10.500h5"/>', undefined, 1.6),
    people: ic('<circle cx="7.500" cy="7" r="2.800"/><path d="M2 16c0-2.700 2-4.200 5.500-4.200S13 13.300 13 16zM13 4.500a2.600 2.600 0 0 1 0 5M15.500 12c1.700.600 2.700 2 2.700 4h-2"/>', undefined, 1.6),
    globe: ic('<circle cx="10" cy="10" r="7.500"/><path d="M2.500 10h15M10 2.500c5 4.500 5 10.500 0 15M10 2.500c-5 4.500-5 10.500 0 15"/>', undefined, 1.3),
    burger: ic('<path d="M2.500 4.500h15M2.500 10h15M2.500 15.500h15"/>', undefined, 2.2),
    filter: ic('<path d="M3 3.500h14l-5.500 7v6l-3-2v-4z"/>', undefined, 1.6)
  };

  /* ---------- Content ---------- */
  const SHIP = "LAX-SFO-AirConsol-Oct09-2023", NUM = "1234567890", TOTAL = "USD 833.13";
  const CHARGES = [["Advance at origin", "250.00"], ["Advance at destination", "200.00"], ["Residential origin", "200.00"], ["Air freight", "125.73"], ["Fuel-index", "37.35"], ["Fee for advance at origin", "11.25"], ["Fee advance destination", "8.80"]];
  const REGIONS = {
    US: "Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming".split(","),
    CA: "Alberta,British Columbia,Manitoba,New Brunswick,Newfoundland and Labrador,Northwest Territories,Nova Scotia,Nunavut,Ontario,Prince Edward Island,Quebec,Saskatchewan,Yukon".split(",")
  };
  const LABEL = { US: { region: "State", zip: "Zip Code" }, CA: { region: "Province", zip: "Postal Code" } };
  const ADDR = {
    US: [["2301 Rosecrans Ave", "El Segundo", "California", "90245"], ["13031 W Jefferson Blvd", "Los Angeles", "California", "90094"], ["350 Bush St", "San Francisco", "California", "94109"], ["384 Northyards Blvd NW", "Atlanta", "Georgia", "30313"]],
    CA: [["485 Boulevard des Affaires", "Gatineau", "Quebec", "J8R 3J8"], ["48 Yonge St", "Toronto", "Ontario", "M5E 1G5"], ["1055 Canada Pl", "Vancouver", "British Columbia", "V6C 0C3"]]
  };
  const BOOK = [["Warehouse, El Segundo", "US", 0], ["Gatineau office", "CA", 0]];
  const BRANDS = ["Visa", "Mastercard", "American Express", "Discover", "Diners Club"];
  const brandOf = (n) => /^4/.test(n) ? 0 : /^(5|2)/.test(n) ? 1 : /^3[47]/.test(n) ? 2 : /^6/.test(n) ? 3 : /^3[0689]/.test(n) ? 4 : -1;
  const DECLINED = "4000000000000002";
  const BACK = { confirm: "Back to Confirmation", feed: "Back to Activity Feed", detail: "Back to Booking Detail" };
  const STARTS = [["confirm", "Confirmation"], ["feed", "Activity feed"], ["detail", "Booking detail"], ["email", "Email"]];

  const blank = () => ({ card: "", exp: "", cvv: "", name: "", country: "US", street: "", unit: "", city: "", region: "", zip: "", save: false, enroll: false, account: "", terms: false, mail: "luke.carter@email.com" });
  const fresh = () => ({ view: "confirm", from: "confirm", start: "confirm", paid: false, credit: false, alerts: false, modal: null, notif: false, menu: false, book: false, unit: false, tip: false, busy: false, banner: false, more: false, send: false, sentTo: "", got: "", f: blank(), err: {}, focus: "" });
  let S = fresh();

  /* ---------- Shell ---------- */
  root.innerHTML = `
    <div class="sl-bar pl-bar">
      <div class="pl-bar__row"><span class="pl-bar__label" id="pl-start">Start from</span><div class="sl-seg" role="group" aria-labelledby="pl-start">${STARTS.map(([k, t]) => `<button type="button" data-start="${k}">${t}</button>`).join("")}</div><button class="pl-reset" type="button" data-reset>Start over</button></div>
      <div class="pl-bar__row pl-ctx"></div>
    </div>
    <div class="sl-view pl-view"><div class="pl-page" tabindex="0" role="region" aria-label="UPS Forwarding Hub prototype, scrollable"></div><div class="pl-over"></div><p class="pl-toast" role="status"></p></div>`;
  const view = root.querySelector(".pl-view"), page = root.querySelector(".pl-page"), over = root.querySelector(".pl-over"), toast = root.querySelector(".pl-toast"), ctx = root.querySelector(".pl-ctx");

  /* ---------- Pieces ---------- */
  const btn = (t, act, icon = "", cls = "") => `<button type="button" class="pl-btn ${cls}" ${act}>${t}${icon}</button>`;
  const lnk = (t, act, icon = "", cls = "") => `<button type="button" class="pl-link ${cls}" ${act}>${t}${icon}</button>`;
  const NAV = [["dashboard", "Dashboard", 'data-go="feed"'], ["quote", "Quote", "data-na"], ["book", "Book", 'data-go="confirm"'], ["track", "Track", "data-na"], ["support", "Support", "data-na"]];
  const navOn = () => (S.view === "feed" || S.view === "detail" ? "dashboard" : "book");
  const received = `<span class="pl-recd"><i>${I.check}</i>Payment Received</span>`;

  const chrome = (main) => `
    <div class="pl-util"><span>UPSers Employee Login</span><span>UPS Supply Chain Solutions Website ${I.ext}</span><span>${I.globe} United States – English ${I.chevD}</span></div>
    <div class="pl-top">
      <button type="button" class="pl-burger" data-menu aria-label="Menu" aria-expanded="${S.menu}">${I.burger}</button>
      <img class="pl-shield" src="${IMG}shield.webp" width="36" height="43" style="width:36px;height:43px" alt="UPS">
      <img class="pl-word" src="${IMG}wordmark.webp" width="173" height="20" style="width:173px;height:20px" alt="UPS Forwarding Hub"><span class="pl-word2" aria-hidden="true">UPS<sup>®</sup><br>Forwarding Hub</span>
      <button type="button" class="pl-topbtn" data-notif aria-expanded="${S.notif}" aria-label="Notifications">${I.bell}<b>Notifications</b>${I.chevD}</button>
      <button type="button" class="pl-topbtn" data-na aria-label="My Profile">${I.user}<b>My Profile</b>${I.chevD}</button>
      ${S.notif ? notif() : ""}
    </div>
    <div class="pl-cols"><div class="pl-nav${S.menu ? " is-open" : ""}">${NAV.map(([k, t, a]) => `<button type="button" ${a} class="${navOn() === k ? "is-on" : ""}"${navOn() === k ? ' aria-current="true"' : ""}><img src="${IMG}nav-${k}.webp" width="32" height="32" style="width:32px;height:32px" alt="">${t}</button>`).join("")}</div>
    <div class="pl-main">${main}</div></div>`;

  const notif = () => `<div class="pl-notif" role="dialog" aria-label="Notification Center">
      <div class="pl-notif__head"><b>Notification Center</b><button type="button" data-notif aria-label="Close notifications">${I.x}</button></div>
      <div class="pl-notif__tabs"><span class="is-on">All</span><span>Unread</span><span>Mentions</span></div>
      ${S.paid ? `<div class="pl-note is-new"><i>${I.dollar}</i><p><b>Payment Submitted</b> <small>12:00 PM</small><br>You paid a charge on ${SHIP}.<br>${lnk("Go to Details", 'data-go="detail"', I.chevR)}</p></div>` : ""}
      <div class="pl-note"><i>${I.box}</i><p><b>Booking Requested</b> <small>11:42 AM</small><br>Your booking request for ${SHIP} was submitted.<br>${lnk("Go to Details", 'data-go="detail"', I.chevR)}</p></div>
    </div>`;

  const summary = `<dl class="pl-sum">
      <div><dt>Shipment Number</dt><dd>${NUM}</dd></div><div><dt>Service Type</dt><dd>Air Freight Consolidated</dd></div>
      <div><dt>Origin</dt><dd>LOS ANGELES, CA 90021, US</dd><dd>${lnk("Request an account for this address", "data-na")}</dd></div>
      <div><dt>Destination</dt><dd>SAN FRANCISCO, CA 94109</dd><dd>${lnk("Request an account for this address", "data-na")}</dd></div>
      <div><dt>Quote ID</dt><dd>049250578</dd></div></dl>`;

  /* Send details: opens in place, filled in with the shipper's own email, which can be changed */
  const sendForm = () => S.send ? `<form class="pl-send" novalidate>${inp("mail", "Email Address", "", 'inputmode="email" autocapitalize="off" maxlength="80"')}<button type="submit" class="pl-btn is-key">Send</button>${lnk("Cancel", "data-sendx")}</form>` : S.sentTo ? `<p class="pl-sent" role="status"><i>${I.check}</i><span>Details sent to <b>${esc(S.sentTo)}</b></span></p>` : "";
  const MORE = [["Download Charge Details", "data-dlc"], ["Send Charge Detail", "data-send"], ["Re-Quote", "data-na"], ["Delete", "data-na"]];
  const moreMenu = () => `<span class="pl-more"><button type="button" class="pl-btn is-line" data-more aria-haspopup="menu" aria-expanded="${S.more}">More${I.chevD}</button>${S.more ? `<span class="pl-menu" role="menu" aria-label="More actions">${MORE.map(([x, a]) => `<button type="button" role="menuitem" tabindex="-1" ${a}>${x}</button>`).join("")}</span>` : ""}</span>`;

  const steps = () => {
    const L = [];
    L.push(`<div class="pl-step__tx"><h4>Create, Upload &amp; Print Shipping Documents</h4><p>Don’t wait! These documents are required before your shipment can move.</p>${lnk("Download PDFs", "data-na")}</div><div class="pl-step__act">${btn("Upload Documents", "data-na", I.ext)}</div>`);
    if (S.paid) L.push(`<div class="pl-step__tx is-done"><h4>Payment Submitted</h4><div class="pl-after">${lnk(`<i>${I.dl}</i>${S.got || "Download"}`, "data-dl")}${lnk(`<i>${I.send}</i>Send Details`, `data-send aria-expanded="${S.send}"`)}</div>${sendForm()}</div><div class="pl-step__act"><span class="pl-amt pl-amt--col">${TOTAL}${received}</span></div>`);
    else if (!S.credit) L.push(`<div class="pl-step__tx"><h4>Pay Charges</h4><p>Paying ahead means a quicker, easier process for you.</p>${lnk("What are the benefits of paying now?", 'data-modal="benefits"')}</div><div class="pl-step__act"><span class="pl-amt">${TOTAL}</span>${btn("Pay Now", "data-pay", I.ext, "is-key")}</div>`);
    L.push(`<div class="pl-step__tx"><h4>Print Copies for Driver</h4><p>Printed copies will ensure a smooth pickup experience</p>${lnk("Why do I also need to print?", "data-na")}</div><div class="pl-step__act">${btn("Print Labels", "data-na", I.ext)}</div>`);
    if (!S.alerts) L.push(`<div class="pl-step__tx"><h4>Set Shipment Alerts</h4><p>For real-time updates of this shipment’s milestones.</p></div><div class="pl-step__act">${btn("Manage Alerts", "data-na", I.ext)}</div>`);
    return `<ol class="pl-steps">${L.map((h, i) => `<li><span class="pl-num" aria-hidden="true">${i + 1}</span>${h}</li>`).join("")}</ol>`;
  };

  const V = {};
  V.confirm = () => chrome(`<div class="pl-pad">
      <div class="pl-ok"><i>${I.check}</i><h3 tabindex="-1">${S.paid ? "Payment Submitted! Confirmation #123456789" : "Booking Request Submitted!"}</h3></div>
      <p class="pl-lead">You will receive an email copy of your ${S.paid ? "payment" : "booking request"} shortly. You can also check the status and manage documents on your ${lnk("dashboard", 'data-go="feed"', "", "is-in")}.</p>
      ${summary}<h3 class="pl-h2 pl-bar72">Your Next Steps</h3>${steps()}</div>`);

  const row = (name, price, right, act) => `<article class="pl-row">
      <div class="pl-row__type"><img src="${IMG}plane.webp" width="48" height="48" style="width:48px;height:48px" alt="">Shipment</div>
      <div class="pl-row__main"><h4>${name}</h4>${lnk("Edit", "data-na", "", "pl-edit")}<p>Shipment #${act ? NUM : "8646783100"}<br>Los Angeles, CA to San Francisco, CA</p></div>
      <div class="pl-row__stat"><span class="pl-tag">Confirmed</span><p>Booking Requested</p></div>
      <div class="pl-row__price"><b>${price}</b>${right}</div>
      <div class="pl-row__ico" aria-hidden="true"><i>${I.bell}</i><i>${I.useradd}</i></div>
      <div class="pl-row__foot">${btn("Upload Documents", "data-na", I.chevR)}${btn("More", "data-na", I.chevD, "is-line")}${btn("All Details", act ? 'data-go="detail"' : "data-na", I.chevR, "is-line is-end")}</div></article>`;
  V.feed = () => chrome(`<div class="pl-hero"><h3 tabindex="-1">My Dashboard</h3><p><b>Welcome back, Luke</b>${lnk("Edit Dashboard", "data-na")}</p></div>
      <div class="pl-pad pl-pad--feed"><div class="pl-tabs"><button type="button" data-na>Overview</button><button type="button" class="is-on" aria-current="true">Activity Feed</button></div>
      <h3 class="pl-h3">Activity Feed<button type="button" class="pl-link pl-filter" data-na>Filter ${I.filter}</button></h3>
      <div class="pl-filters" aria-hidden="true">${[["Activity Type", "All Types"], ["Modes of Transit", "All Modes of Transit"], ["Origin Cities", "All Origins"], ["Destination Cities", "All Destinations"], ["Collaborations", "All Types"]].map(([a, b]) => `<span><small>${a}</small>${b}${I.chevD}</span>`).join("")}</div>
      <p class="pl-count"><b>1–10</b> of 20 Results</p>
      <div class="pl-rowhead" aria-hidden="true"><span>Activity Type</span><span>Details</span><span>Status</span><span>Price</span></div>
      ${row(SHIP, TOTAL, S.paid ? received : lnk("Pay Now", "data-pay", I.chevR, "is-key"), true)}${row("LAX-SFO-AirConsol-Sep28-2023", "USD 829.00", received, false)}</div>`);

  const headBar = (back, title, extra = "") => `<div class="pl-head"><div>${back ? lnk(back[1], `data-go="${back[0]}"`, "", "pl-back") : ""}<h3 tabindex="-1">${title}</h3><p>Shipment# ${NUM}<span>${I.cal} Date Created: 10/09/2023</span></p></div>${extra}</div>`;
  V.detail = () => chrome(headBar(["feed", "Back to Activity Feed"], `${SHIP} <span class="pl-tag">Booking Confirmed</span>`, `<div class="pl-head__act">${btn("Upload Documents", "data-na", I.chevR)}${S.paid ? "" : lnk("Pay Now", "data-pay", I.chevR, "is-key")}${moreMenu()}</div>`) + (S.send || S.sentTo ? `<div class="pl-sendbar">${S.send ? "<h4>Send Charge Detail</h4>" : ""}${sendForm()}</div>` : "") + `
      <div class="pl-det"><ul class="pl-det__nav"><li class="is-on">${I.box}Shipment Details</li><li>${I.dollar}Quote Details</li><li>${I.msg}Message Board</li><li>${I.people}Collaborators</li></ul>
      <div class="pl-det__body"><p>Request created on 10/09/2023 by Luke Carter</p><div class="pl-det__grid">
        <div><h4>Pick Up Information</h4><p>UPS picks up from this address</p><p class="is-ink">2301 Rosecrans Ave<br>El Segundo, CA 90245 US</p><p>Residential address<br>Loading dock available</p><h4>Preferred Pickup Date and Time</h4><p>October 11 2023; 2:00PM - 3:00PM</p></div>
        <div><h4>Delivery Information</h4><p>UPS delivers to this address</p><p class="is-ink">350 Bush St. 17th Flr.<br>San Francisco, CA 94109</p><p>Loading dock not available</p><h4>Delivery Notes</h4><p>N/A</p></div>
        <div><h4>Documents</h4><p class="pl-doc">${I.check}SLI</p><p class="pl-doc">${I.check}Commercial Invoice</p><h4>Total Charges</h4><p>${TOTAL}</p><p>${S.paid ? received : lnk("Pay Now", "data-pay", I.chevR, "is-key")}</p><h4>Cargo Information</h4><p>10 boxes: 800 cm3</p><p>Actual Weight: 20 kg</p></div>
      </div></div></div>`);

  V.email = () => `<div class="pl-mail"><div class="pl-mail__in">
      <div class="pl-mail__top"><img src="${IMG}shield.webp" width="36" height="43" style="width:36px;height:43px" alt="UPS"><img src="${IMG}wordmark.webp" width="156" height="18" style="width:156px;height:18px" alt="Forwarding Hub"></div>
      <div class="pl-mail__body"><h3 tabindex="-1">Hello Luke,</h3><p>Thank you for choosing the UPS Forwarding Hub. Let’s get your shipment moving! Before we arrive to pick up your shipment, please ensure that the party at the origin is prepared.</p>
      <p><b>They need the following for the driver:</b><br>Your booking details are provided below and can be accessed from the ${lnk("UPS Forwarding Hub.", 'data-go="feed"', "", "is-in")}</p>
      <p class="is-alert">There was not an account number provided for the Consignee. If the Consignee is not set up to do business with UPS, please pre-pay, or have payment ready at the time of delivery or pickup from a UPS service center.</p>
      <div class="pl-mail__pay"><div><h4>Pay Charges</h4><p>For customers without credit or an account, we encourage pre-paying for convenience. If you book without credit, you'll be asked to pay either at pickup or delivery.</p></div><div><b class="pl-amt">${TOTAL}</b>${btn("Pay Now", 'data-pay="email"', "", "is-key")}</div></div></div>
      <div class="pl-mail__cards"><div><p class="pl-mail__num"><b>Shipment Number:</b> ${NUM}</p><p class="pl-mail__num"><b>Quote ID:</b> 049250578</p><p>Quote Date <span class="is-ink">October 9 2023</span></p></div>
      <div><h3>Origin &amp; Destination Details</h3><h4>Pickup Information</h4><p>UPS picks up from this address</p><p class="is-ink">2301 Rosecrans Ave<br>El Segundo, CA 90245 US</p><h4>Delivery Information</h4><p>UPS delivers to this address</p><p class="is-ink">350 Bush St. 17th Flr.<br>San Francisco, CA 94109</p></div></div></div></div>`;

  /* ---------- Payment form ---------- */
  const errMsg = (k) => (S.err[k] ? `<span class="pl-err" id="pl-e-${k}">${I.warn}${S.err[k]}</span>` : "");
  const attrs = (k) => `data-f="${k}" id="pl-${k}"${S.err[k] ? ` aria-invalid="true" aria-describedby="pl-e-${k}"` : ""}`;
  const shown = (k, on) => {
    const v = S.f[k];
    if (k === "card") { const g = groups(v); return on || v.length < 13 ? g : "**** **** **** " + v.slice(-4); }
    if (k === "cvv") return on ? v : "*".repeat(v.length);
    return v;
  };
  const groups = (v) => (brandOf(v) === 2 ? v.replace(/^(\d{4})(\d{1,6})?(\d{1,5})?.*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(" ")) : v.replace(/(\d{4})(?=\d)/g, "$1 "));
  const inp = (k, label, cls = "", extra = "", after = "") => `<div class="pl-f ${cls}${S.err[k] ? " is-bad" : ""}"><div class="pl-f__box"><input type="text" placeholder=" " autocomplete="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" ${attrs(k)} value="${esc(shown(k, S.focus === k))}" ${extra}><label for="pl-${k}">${label}*</label>${after}</div>${errMsg(k)}</div>`;
  const sel = (k, label, opts, cls = "") => `<div class="pl-f pl-f--sel ${cls}${S.err[k] ? " is-bad" : ""}"><div class="pl-f__box"><select ${attrs(k)}${S.f[k] ? ' class="has"' : ""}>${opts}</select><label for="pl-${k}">${label}*</label>${I.chevD}</div>${errMsg(k)}</div>`;
  const chk = (k, label) => `<label class="pl-chk${S.err[k] ? " is-bad" : ""}"><input type="checkbox" data-f="${k}" id="pl-${k}"${S.f[k] ? " checked" : ""}${S.err[k] ? ` aria-invalid="true" aria-describedby="pl-e-${k}"` : ""}><i>${I.check}</i><span>${label}</span></label>${errMsg(k)}`;
  const brands = () => `<span class="pl-brands" role="img" aria-label="Accepted cards: ${BRANDS.join(", ")}">${BRANDS.map((b, i) => `<i style="background-position:-${i * 35}px 0"></i>`).join("")}</span>`;

  V.pay = () => {
    const f = S.f, L = LABEL[f.country];
    return chrome(headBar(BACK[S.from] ? [S.from, BACK[S.from]] : null, `Pay Charges for ${SHIP}`) + `
      ${S.banner ? `<div class="pl-banner" role="alert"><i>${I.x}</i>39000- Your Shipment can’t be processed at this time, please try again later</div>` : ""}
      <form class="pl-pay" novalidate>
      ${S.banner ? "" : `<div class="pl-info">${I.info}<div><b>Why pay ahead?</b><p>For customers without credit or an account, we encourage pre-paying to reduce a step later (if you book without credit, you'll be asked to pay either at pickup or delivery). If additional payment is needed due to final shipment characteristics, we will email you a separate invoice.</p></div></div>`}
      <h3 class="pl-h28 pl-bar50">Total Charges</h3>
      <table class="pl-ch"><thead><tr><th scope="col">Charges Paid by Shipper</th><th scope="col">Amount</th></tr></thead><tbody>${CHARGES.map(([a, b]) => `<tr><td>${a}</td><td>USD ${b}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">Total Shipment Charges</th><td>${TOTAL}*</td></tr></tfoot></table>
      <div class="pl-cardh"><img src="${IMG}card.webp" width="48" height="48" style="width:48px;height:48px" alt=""><h3 class="pl-h28 pl-bar50">Card Information</h3></div>
      <div class="pl-line">${inp("card", "Card Number", "is-w580", 'inputmode="numeric" maxlength="23"', `<i class="pl-brand" data-brand="${brandOf(f.card)}"></i>`)}${brands()}</div>
      <div class="pl-line pl-line--2">${inp("exp", "Expiration Date", "is-w153 is-exp", 'inputmode="numeric" maxlength="5"', '<em aria-hidden="true">MM/YY</em>')}${inp("cvv", "CVV", "is-w153", 'inputmode="numeric" maxlength="6"')}<span class="pl-tipw"><button type="button" class="pl-tipb" data-tip aria-label="What is a CVV?" aria-expanded="${S.tip}">${I.infoo}</button>${S.tip ? '<span class="pl-tip" role="status">The 3 digits on the back of your card, or 4 on the front of an American Express.</span>' : ""}</span></div>
      ${inp("name", "Cardholder Name", "is-w580")}
      <h3 class="pl-h24">Billing Address</h3>
      <div class="pl-bookw">${lnk("Use Address Book", `data-book aria-expanded="${S.book}"`, "", "pl-iconl")}${S.book ? `<div class="pl-book">${BOOK.map(([n, c, i], x) => `<button type="button" data-bookpick="${x}"><b>${n}</b>${ADDR[c][i].join(", ")}</button>`).join("")}</div>` : ""}</div>
      ${sel("country", "Country or Territory", `<option value="US"${f.country === "US" ? " selected" : ""}>United States</option><option value="CA"${f.country === "CA" ? " selected" : ""}>Canada</option>`, "is-w356")}
      <div class="pl-ac">${inp("street", "Street Address", "is-w580", 'role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pl-aclist"')}<div class="pl-aclist" id="pl-aclist" role="listbox" aria-label="Suggested addresses" hidden></div></div>
      ${lnk(S.unit ? "Remove apartment, suite, unit, etc." : "Add apartment, suite, unit, building, floor, etc.", "data-unit", "", "pl-iconl " + (S.unit ? "is-minus" : "is-plus"))}
      ${S.unit ? `<div class="pl-f is-w580"><div class="pl-f__box"><input type="text" placeholder=" " autocomplete="off" data-f="unit" id="pl-unit" value="${esc(f.unit)}"><label for="pl-unit">Apartment, suite, unit, building, floor</label></div></div>` : ""}
      <div class="pl-line pl-line--3">${inp("city", "City", "is-w290")}${sel("region", L.region, `<option value=""></option>${REGIONS[f.country].map((r) => `<option${r === f.region ? " selected" : ""}>${r}</option>`).join("")}`, "is-w153")}${inp("zip", L.zip, "is-w132", 'maxlength="10"')}</div>
      ${chk("save", "Save to My Address Book")}
      <div class="pl-gap">${chk("enroll", "Enroll me in a billing account using the information provided")}</div>
      ${f.enroll ? inp("account", "Name on Account", "is-w580 is-reveal") : ""}
      <h3 class="pl-h24">Terms and Conditions</h3>
      <div class="pl-terms">${chk("terms", "By creating this shipment, I am agreeing to the UPS Tariff / Terms and Conditions of Service.<br>I will not attempt to ship any items prohibited by UPS, or any UPS-regulated items, without an express written contract with UPS.<br><br>*Card payments may be subject to a convenience fee.")}</div>
      <div class="pl-submit"><button type="submit" class="pl-btn is-key"${S.busy ? ' aria-disabled="true"' : ""}>${S.busy ? "Submitting…" : "Submit Payment"}</button></div></form>`);
  };

  const ctxBar = () => {
    let h;
    if (S.view === "pay") h = `<span class="pl-bar__label">Fill in</span><button type="button" class="cl-chip" data-fill="ok">Sample card</button><button type="button" class="cl-chip" data-fill="bad">Typing mistakes</button><button type="button" class="cl-chip" data-fill="no">Declined card</button><span class="sl-hint">Nothing you type is sent or saved.</span>`;
    else if (S.view === "confirm") h = `<span class="pl-bar__label">Shipper has</span><button type="button" class="cl-chip${S.credit ? " is-on" : ""}" data-tog="credit" aria-pressed="${S.credit}"${S.paid ? " disabled" : ""}>Credit on account</button><button type="button" class="cl-chip${S.alerts ? " is-on" : ""}" data-tog="alerts" aria-pressed="${S.alerts}">Alerts turned on</button><span class="sl-hint">Steps that don’t apply drop out.</span>`;
    else if (S.view === "email") h = `<span class="sl-hint">Pay Now goes straight to the payment page, with no back link.</span>`;
    else h = `<span class="sl-hint">${S.paid ? "Paid: the price now reads Payment Received here too." : "Pay Now sits beside the price until the charges are paid."}</span>`;
    ctx.innerHTML = h;
  };

  /* ---------- Render ---------- */
  const render = (o = {}) => {
    const top = o.top ? 0 : page.scrollTop, a = document.activeElement;
    const keep = !o.focus && page.contains(a) ? (a.id ? "#" + a.id : [...a.attributes].filter((x) => x.name.startsWith("data-")).map((x) => `[${x.name}="${x.value}"]`).join("")) : "";
    page.innerHTML = V[S.view]();
    page.dataset.view = S.view;
    page.scrollTop = top;
    if (keep) { const n = page.querySelector(keep); if (n) n.focus({ preventScroll: true }); }
    over.innerHTML = S.modal ? `<div class="pl-scrim"><div class="pl-modal" role="dialog" aria-modal="true" aria-labelledby="pl-mt"><button type="button" class="pl-modal__x" data-close aria-label="Close">${I.x}</button><h3 class="pl-h28 pl-bar50" id="pl-mt">Information about Payment</h3><p>For customers without credit or an account, we encourage pre-paying for increased speed and efficiency – if actual shipping characteristics require an additional charge, we’ll just email you an invoice for the additional amount. If you do wish to book without credit, you'll be asked to pay either at pickup or delivery.</p>${btn("Okay", "data-close", I.chevR)}</div></div>` : "";
    page.inert = !!S.modal;
    root.querySelectorAll("[data-start]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.start === S.start));
    ctxBar();
    const m = page.querySelector(".pl-menu"); if (m && m.getBoundingClientRect().left < page.getBoundingClientRect().left + 4) m.classList.add("is-left");
    if (o.focus) { const n = root.querySelector(o.focus); if (n) n.focus({ preventScroll: true }); }
  };
  const HEAD = ".pl-page h3[tabindex]";
  const go = (v, focus = true) => { S.view = v; if (v !== "pay") S.start = v; S.notif = S.menu = S.book = S.tip = S.more = S.send = false; S.sentTo = ""; S.modal = null; S.banner = false; S.err = {}; render({ top: true, focus: focus ? HEAD : "" }); };
  const pay = (from) => { if (S.paid) { go("confirm"); return; } S.from = from; S.start = from; go("pay"); };
  let tt; const say = (m) => { toast.textContent = m; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-on"), 2200); };
  const scrollTo = (el) => { if (!el) return; const s = page.getBoundingClientRect().width / page.offsetWidth || 1; page.scrollTo({ top: page.scrollTop + (el.getBoundingClientRect().top - page.getBoundingClientRect().top) / s - 90, behavior: reduced.matches ? "auto" : "smooth" }); };

  /* ---------- Rules ---------- */
  const luhn = (n) => { let t = 0; [...n].reverse().forEach((d, i) => { d = +d; if (i % 2) { d *= 2; if (d > 9) d -= 9; } t += d; }); return t % 10 === 0; };
  const validate = () => {
    const f = S.f, e = {}, L = LABEL[f.country], amex = brandOf(f.card) === 2;
    if (!f.card) e.card = "Card Number is required"; else if (brandOf(f.card) < 0 || f.card.length < 14 || f.card.length > 16 || !luhn(f.card)) e.card = "Card Number format is invalid";
    const m = /^(\d\d)\/(\d\d)$/.exec(f.exp), now = new Date();
    if (!f.exp) e.exp = "Expiration Date is required"; else if (!m || +m[1] < 1 || +m[1] > 12) e.exp = "Expiration Date format is invalid"; else if (new Date(2000 + +m[2], +m[1], 1) <= now) e.exp = "Card has expired";
    const need = amex ? 4 : 3;
    if (!f.cvv) e.cvv = "CVV is required"; else if (f.cvv.length > need) e.cvv = "CVV max length exceeded"; else if (f.cvv.length < need) e.cvv = "CVV format is invalid";
    if (!f.name.trim()) e.name = "Cardholder Name is required";
    if (!f.street.trim()) e.street = "Street Address is required";
    if (!f.city.trim()) e.city = "City is required";
    if (!f.region) e.region = L.region + " is required";
    if (!f.zip.trim()) e.zip = L.zip + " is required"; else if (!(f.country === "US" ? /^\d{5}(-\d{4})?$/ : /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i).test(f.zip.trim())) e.zip = L.zip + " format is invalid";
    if (f.enroll && !f.account.trim()) e.account = "Name on Account is required";
    if (!f.terms) e.terms = "Please agree to the Terms and Conditions";
    return e;
  };
  const submit = () => {
    if (S.busy) return;
    S.focus = ""; S.banner = false; S.err = validate();
    const first = ["card", "exp", "cvv", "name", "street", "city", "region", "zip", "account", "terms"].find((k) => S.err[k]);
    if (first) { render({ focus: "#pl-" + first }); scrollTo(page.querySelector("#pl-" + first)); return; }
    S.busy = true; render();
    const run = S;
    setTimeout(() => {
      if (run !== S) return;
      S.busy = false;
      if (S.view !== "pay") return;
      if (S.f.card === DECLINED) { S.banner = true; render({ top: true, focus: HEAD }); return; }
      S.paid = true; S.f = blank(); S.start = "confirm"; go("confirm");
    }, reduced.matches ? 300 : 1000);
  };
  const setAddr = (c, a) => { Object.assign(S.f, { country: c, street: a[0], city: a[1], region: a[2], zip: a[3] }); ["street", "city", "region", "zip"].forEach((k) => delete S.err[k]); };
  const fill = (kind) => {
    const c = S.f.country, y = String((new Date().getFullYear() + 3) % 100).padStart(2, "0");
    setAddr(c, ADDR[c][0]);
    Object.assign(S.f, { name: "Luke Carter", exp: "09/" + y, cvv: "123", terms: true, card: kind === "no" ? DECLINED : "4242424242424242" });
    if (kind === "bad") Object.assign(S.f, { card: "4242424242427208", exp: "13/" + y, cvv: "123456" });
    if (S.f.enroll) S.f.account = "Luke Carter";
    S.err = {}; S.banner = false; S.focus = "";
    if (kind === "bad") S.err = validate();
    render(); scrollTo(page.querySelector(".pl-cardh"));
  };

  /* ---------- Address suggestions ---------- */
  let acAt = -1, acHits = [];
  const suggest = () => {
    const list = page.querySelector(".pl-aclist"), input = page.querySelector("#pl-street"); if (!list) return;
    const q = S.f.street.trim().toLowerCase();
    acHits = q.length < 1 ? [] : ADDR[S.f.country].filter((a) => a.join(" ").toLowerCase().includes(q) && a[0].toLowerCase() !== q);
    if (q.length === 1) acHits = acHits.filter((a) => a[0].toLowerCase().startsWith(q));
    acAt = -1;
    list.hidden = !acHits.length; input.setAttribute("aria-expanded", !!acHits.length); input.removeAttribute("aria-activedescendant");
    list.innerHTML = acHits.map((a, i) => `<div role="option" id="pl-ac${i}" data-ac="${i}" aria-selected="false"><b>${a[0]}</b> ${a[1]}, ${a[2]} ${a[3]}</div>`).join("");
  };
  const hideAc = () => { const l = page.querySelector(".pl-aclist"); if (l) { l.hidden = true; page.querySelector("#pl-street").setAttribute("aria-expanded", "false"); } acHits = []; };
  const pickAc = (i) => { const a = acHits[i]; if (!a) return; setAddr(S.f.country, a); acHits = []; render({ focus: "#pl-street" }); };

  /* ---------- Events ---------- */
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button, [data-ac]");
    if (S.more && !e.target.closest(".pl-more")) { S.more = false; page.querySelectorAll(".pl-menu").forEach((m) => m.remove()); const b = page.querySelector("[data-more]"); if (b) b.setAttribute("aria-expanded", "false"); }
    if (!t || !root.contains(t)) return;
    const d = t.dataset;
    if (d.start) { if (d.start === "email" || d.start !== S.view) go(d.start, false); return; }
    if ("reset" in d) { S = fresh(); render({ top: true }); return; }
    if (d.tog) { S[d.tog] = !S[d.tog]; render(); const n = ctx.querySelector(`[data-tog="${d.tog}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if (d.fill) { fill(d.fill); return; }
    if ("ac" in d) { pickAc(+d.ac); return; }
    if ("close" in d) { S.modal = null; render({ focus: "[data-modal]" }); return; }
    if (d.modal) { S.modal = d.modal; render({ focus: ".pl-modal .pl-btn" }); return; }
    if ("notif" in d) { S.notif = !S.notif; render({ focus: S.notif ? ".pl-notif [data-notif]" : ".pl-topbtn[data-notif]" }); return; }
    if ("menu" in d) { S.menu = !S.menu; render(); return; }
    if ("pay" in d) { pay(S.view); return; }
    if (d.go) { go(d.go); return; }
    if ("tip" in d) { S.tip = !S.tip; render(); return; }
    if ("book" in d) { S.book = !S.book; render(); return; }
    if (d.bookpick) { const [, c, i] = BOOK[+d.bookpick]; setAddr(c, ADDR[c][i]); S.book = false; render({ focus: "[data-book]" }); return; }
    if ("unit" in d) { S.unit = !S.unit; if (!S.unit) S.f.unit = ""; render({ focus: S.unit ? "#pl-unit" : "[data-unit]" }); return; }
    if ("dl" in d) { S.got = "Downloaded"; render(); return; }
    if ("more" in d) { S.more = !S.more; render({ focus: S.more ? ".pl-menu button" : "[data-more]" }); return; }
    if ("dlc" in d) { S.more = false; render({ focus: "[data-more]" }); say("Charge details downloaded"); return; }
    if ("send" in d) { const was = S.send && S.view !== "detail"; S.more = false; S.sentTo = ""; delete S.err.mail; S.send = !was; render({ focus: S.send ? "#pl-mail" : "[data-send]" }); toast.classList.remove("is-on"); if (S.send) { page.querySelector("#pl-mail").select(); showSend(); } return; }
    if ("sendx" in d) { closeSend(); return; }
    if ("na" in d) say("This step isn’t part of the prototype");
  });
  const sendBack = () => (S.view === "detail" ? "[data-more]" : "[data-send]");
  /* keep the open field, and room for its error, inside the frame */
  const showSend = () => { const n = page.querySelector(".pl-send"); if (!n) return; const s = page.getBoundingClientRect().width / page.offsetWidth || 1, gap = (n.getBoundingClientRect().bottom - page.getBoundingClientRect().bottom) / s + 56; if (gap > 0) page.scrollTo({ top: page.scrollTop + gap, behavior: reduced.matches ? "auto" : "smooth" }); };
  const closeSend = () => { S.send = false; S.f.mail = S.f.mail.trim() || blank().mail; delete S.err.mail; render({ focus: sendBack() }); };
  const sendMail = () => {
    const m = S.f.mail.trim();
    if (!m) S.err.mail = "Email Address is required"; else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) S.err.mail = "Email Address format is invalid"; else delete S.err.mail;
    if (S.err.mail) { render({ focus: "#pl-mail" }); showSend(); return; }
    S.f.mail = m; S.send = false; S.sentTo = m; render({ focus: sendBack() });
  };
  page.addEventListener("submit", (e) => { e.preventDefault(); if (e.target.matches(".pl-send")) sendMail(); else submit(); });
  page.addEventListener("focusin", (e) => {
    const k = e.target.dataset.f; if (!k) return;
    S.focus = k;
    if (k === "card" || k === "cvv") { const v = shown(k, true); if (e.target.value !== v) e.target.value = v; }
  });
  page.addEventListener("focusout", (e) => {
    const k = e.target.dataset.f; if (!k || !e.target.isConnected) return;
    S.focus = "";
    if (k === "card" || k === "cvv") e.target.value = shown(k, false);
    if (k === "street") setTimeout(hideAc, 160);
  });
  /* an error clears as soon as its field is edited */
  const clearErr = (k, el) => { if (!S.err[k]) return; delete S.err[k]; el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); const w = el.closest(".is-bad"); if (w) w.classList.remove("is-bad"); const m = page.querySelector("#pl-e-" + k); if (m) m.remove(); };
  page.addEventListener("input", (e) => {
    const t = e.target, k = t.dataset.f; if (!k || t.type === "checkbox" || t.tagName === "SELECT") return;
    let v = t.value;
    if (k === "card") { const at = t.value.slice(0, t.selectionStart).replace(/\D/g, "").length; S.f.card = v.replace(/\D/g, "").slice(0, 19); t.value = groups(S.f.card); let p = 0, n = 0; while (n < at && p < t.value.length) { if (/\d/.test(t.value[p])) n++; p++; } t.setSelectionRange(p, p); page.querySelector(".pl-brand").dataset.brand = brandOf(S.f.card); }
    else if (k === "exp") { const del = e.inputType && e.inputType.startsWith("delete"); v = v.replace(/\D/g, "").slice(0, 4); if (!del && v.length === 1 && +v > 1) v = "0" + v; t.value = S.f.exp = v.length > 2 || (v.length === 2 && !del) ? v.slice(0, 2) + "/" + v.slice(2) : v; }
    else if (k === "cvv") t.value = S.f.cvv = v.replace(/\D/g, "");
    else if (k === "zip" && S.f.country === "CA") { const p = t.selectionStart; S.f.zip = v.toUpperCase(); t.value = S.f.zip; t.setSelectionRange(p, p); }
    else S.f[k] = v;
    clearErr(k, t);
    if (k === "street") suggest();
  });
  page.addEventListener("change", (e) => {
    const t = e.target, k = t.dataset.f; if (!k) return;
    if (t.type === "checkbox") { S.f[k] = t.checked; clearErr(k, t); if (k === "enroll") { delete S.err.account; render({ focus: "#pl-enroll" }); } return; }
    if (t.tagName !== "SELECT") return;
    S.f[k] = t.value;
    if (k === "country") { Object.assign(S.f, { street: "", city: "", region: "", zip: "" }); ["street", "city", "region", "zip"].forEach((x) => delete S.err[x]); render(); return; }
    t.classList.toggle("has", !!t.value); clearErr(k, t);
  });
  /* keys stay inside the prototype (the carousel listens for arrow keys) */
  root.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.target.id === "pl-street" && acHits.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); acAt = (acAt + (e.key === "ArrowDown" ? 1 : -1) + acHits.length) % acHits.length; page.querySelectorAll("[data-ac]").forEach((x, i) => x.setAttribute("aria-selected", i === acAt)); e.target.setAttribute("aria-activedescendant", "pl-ac" + acAt); return; }
      if (e.key === "Enter" && acAt >= 0) { e.preventDefault(); pickAc(acAt); return; }
      if (e.key === "Escape") { hideAc(); return; }
    }
    if (S.more) {
      const m = [...page.querySelectorAll(".pl-menu button")], i = m.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: m.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); m[(to + m.length) % m.length].focus(); return; }
      if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); S.more = false; render({ focus: "[data-more]" }); return; }
    }
    if (S.modal && e.key === "Tab") { const b = [...over.querySelectorAll("button")], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); return; }
    if (e.key === "Escape") {
      if (S.modal) { S.modal = null; render({ focus: "[data-modal]" }); }
      else if (S.send) closeSend();
      else if (S.notif) { S.notif = false; render({ focus: ".pl-topbtn[data-notif]" }); }
      else if (S.book || S.tip || S.menu) { S.book = S.tip = S.menu = false; render(); }
    }
  });

  /* ---------- Fit: desktop page at 1280px, phone page at 345px, scaled to the slide.
     On phones it also stops short of the full screen height, so there is page to swipe above and below it ---------- */
  const fit = () => {
    const w = view.clientWidth; if (!w) return;
    const narrow = w < 700, W = narrow ? 345 : 1280, s = w / W, H = narrow ? Math.round(Math.min(720, document.documentElement.clientHeight * .7 / s)) : 860;
    view.classList.toggle("is-narrow", narrow);
    [page, over].forEach((n) => { n.style.width = W + "px"; n.style.height = H + "px"; n.style.transform = `scale(${s})`; });
    view.style.height = Math.round(H * s) + "px";
  };
  render(); fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(view); else addEventListener("resize", fit);
})();
