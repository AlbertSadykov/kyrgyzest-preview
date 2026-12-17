import React from "react";
import mountains from "../gallery-originals/IMG_8519.JPG";
import { tours } from "./data/content";

// Illustrative starting prices per person. Never use these estimates for invoices.
const rates = { autumn: 85000, grand: 99000, horse: 75000, expedition: 125000, private: 110000 };
const exampleSomPerDollar = 87.5;
const operator = {
  name: "ОсОО «Кыргызэст Турс»",
  taxId: "00812202510347",
  okpo: "34458383",
  address: "Кыргызская Республика, г. Бишкек, Свердловский район, ул. Курманжан Датка, 103",
};
const base = import.meta.env.BASE_URL;
export const pages = new Map([
  ["payment", "Card payments"],
  ["refunds", "Cancellations & refunds"],
  ["offer", "Public offer"],
  ["privacy", "Privacy policy"],
  ["contacts", "Operator & contacts"],
]);

const headers = {
  payment: ["bank-card", "Tour prices, payment steps and what to expect after booking."],
  refunds: ["calendar-check", "How to change your plans and request a refund."],
  offer: ["file-text", "The terms of your journey with Kyrgyzest Tours."],
  privacy: ["shield-check", "What you share with us and how we use it."],
  contacts: ["map-pin", "Reach our team in Bishkek and find our registration details."],
};

export function rate(id, count = 1) {
  const total = rates[id] * count;
  if (!Number.isSafeInteger(total) || total <= 0) return "Request a quote in KGS";
  return <span className="trip-price">
    <b>From ${Math.round(total / exampleSomPerDollar).toLocaleString("en-US")}</b>
    {" · "}{total.toLocaleString("en-US")} KGS
    <small>Estimate {count === 1 ? "per person" : "for " + count + " travellers"}</small>
  </span>;
}

export function InfoLinks({ current }) {
  return <nav className="info-links" aria-label="Booking information">
    {Array.from(pages, ([key, title]) =>
      <a key={key} aria-current={current === key ? "page" : undefined} href={base + "?info=" + key}>
        {current && <i aria-hidden="true" className={"ri-" + headers[key][0] + "-line"} />}{title}
      </a>
    )}
  </nav>;
}

export function CardBrands() {
  return <div className="card-brands" aria-label="Planned card networks">
    {["Visa", "Mastercard", "Elkart"].map(name =>
      <img key={name} alt={name} src={base + "assets/" + name.toLowerCase() + ".svg"} />
    )}
  </div>;
}

export function BookingInfo({ page, quoteButton, children }) {
  const [, description] = headers[page];
  const words = pages.get(page).split(" ");
  const accent = words.pop();
  return <main className="booking-info">
    <section className="single-tour-hero info-hero">
      <img className="single-tour-hero-image" src={mountains} alt="" fetchPriority="high" />
      <div className="max-container single-tour-intro">
        <a className="single-tour-back" href={base}><i className="ri-arrow-left-line" aria-hidden="true" /> Home</a>
        <div className="single-tour-hero-copy">
          <h1>{words.join(" ")} <em>{accent}</em></h1>
          <p>{description}</p>
        </div>
      </div>
    </section>
    <div className="max-container info-wrap">
    <InfoLinks current={page} />
    <div className="info-layout">
      <article>
        {page === "payment" && <>
          <CardBrands />
          <p><strong>Online payments are coming soon.</strong> You can request a quote today. Sending an enquiry is free.</p>
          <h2>How card payments will work</h2>
          <ol>
            <li>Choose your tour, dates and group size. We’ll confirm availability, inclusions, cancellation terms and the amount due in Kyrgyz som (KGS).</li>
            <li>After you agree, we’ll send a personal Freedom Pay invoice. Check the merchant, booking reference and amount before paying.</li>
            <li>Enter your card details only on the payment page. Choose an available card network and complete any verification requested by your bank.</li>
            <li>Save the receipt and wait for written booking confirmation. If the status is unclear, contact us before trying again.</li>
          </ol>
          <h2>Tour rates in Kyrgyz som</h2>
          <p>Prices are estimates. USD amounts use an illustrative rate of 1 USD = {exampleSomPerDollar} KGS. We confirm your final price in Kyrgyz som after checking dates, group size and accommodation.</p>
          {tours.map(t => <a className="rate-row" key={t.id} href={t.href}>
            <img src={t.img} alt="" loading="lazy" />
            <div><strong>{t.title} ↗</strong><p>{t.days} · {t.season}</p>{t.sub}</div>
            {rate(t.id)}
          </a>)}
          {quoteButton}
        </>}
        {page === "refunds" && <>
          <p><strong>Draft for review only.</strong> The figures below are examples. Please check the terms in your written quote before booking.</p>
          <h2>If you cancel</h2>
          <p>This example uses the date we receive your email in Bishkek and counts calendar days before departure. Percentages apply to the amount already paid.</p>
          <dl className="refund-schedule">
            <dt>30 days or more</dt><dd>100% refund</dd>
            <dt>15–29 days</dt><dd>75% refund</dd>
            <dt>7–14 days</dt><dd>50% refund</dd>
            <dt>Under 7 days or no-show</dt><dd>0% refund</dd>
          </dl>
          <h2>If we cancel</h2>
          <p>You can choose a full refund or agree to a new departure date. We’ll confirm any change in writing.</p>
          <h2>Request a cancellation</h2>
          <p>Email us from the address used for booking. Include the lead traveller’s name, tour, departure date, booking reference and reason for your request. For a duplicate charge, include both transaction references.</p>
          <p>Do not send card numbers, security codes or banking passwords.</p>
          <h2>Refund amount and timing</h2>
          <p>Under this draft, we would review your request within five business days, email the calculation in KGS and initiate an approved refund to the original payment method within ten business days of approval. Your bank may need additional time to credit the funds.</p>
          <a href="mailto:kyrgyzest.tour@gmail.com?subject=Cancellation%20or%20refund">Email a refund request ↗</a>
        </>}
        {page === "offer" && <>
          <p><strong>Draft for review. This page is not yet an active offer.</strong></p>
          <h2>Tour services</h2>
          <p>Tour operator: <a href={base + "?info=contacts"} lang="ru">{operator.name}</a> · INN {operator.taxId}</p>
          <p>Kyrgyzest Tours arranges guided travel in Kyrgyzstan. The written itinerary and quote specify dates, group size, accommodation, meals, transfers, activities, exclusions and the total in KGS.</p>
          <h2>Booking and payment</h2>
          <p>An enquiry does not reserve a place. Review the operator details, itinerary, deposit, balance deadline and cancellation schedule before accepting the written terms. Keep your booking confirmation and payment receipts.</p>
          <h2>Changes and disputes</h2>
          <p>Send changes or complaints in writing with your booking reference. Ask for written confirmation of any revised route, dates or costs. Applicable rights under the laws of the Kyrgyz Republic are preserved.</p>
          <a href={base + "?info=refunds"}>Cancellations & refunds →</a>
        </>}
        {page === "privacy" && <>
          <p>Enquiries are handled by <a href={base + "?info=contacts"} lang="ru">{operator.name}</a>.</p>
          <h2>Booking enquiries</h2>
          <p>The form prepares a WhatsApp link containing your name, email, travel preferences, group size and notes. Opening the link passes these details to WhatsApp, even before you send the message. The link may remain in your browser history.</p>
          <p>Kyrgyzest Tours uses enquiries to answer questions, check availability and prepare quotes. Avoid including passport, health or payment details. You can also contact us by email.</p>
          <h2>Other services</h2>
          <p>Hosting, map and media providers may receive your IP address and browser information when content loads. Messaging and email providers may process information outside Kyrgyzstan. This website does not collect card details.</p>
          <h2>Your choices</h2>
          <p>Contact us to ask what data we hold, how long it is kept, request access, correction or deletion, or withdraw consent. Some records may need to be retained by law.</p>
        </>}
        {page === "contacts" && <>
          <h2 lang="ru">{operator.name}</h2>
          <p>Tax ID (ИНН) <strong>{operator.taxId}</strong><br />OKPO (ОКПО) <strong>{operator.okpo}</strong></p>
          <h2>Registered address</h2>
          <p lang="ru">{operator.address}</p>
          <p>103 Kurmanjan Datka Street, Sverdlov District, Bishkek, Kyrgyz Republic</p>
        </>}
      </article>
      <aside>{children}</aside>
    </div>
    </div>
  </main>;
}
