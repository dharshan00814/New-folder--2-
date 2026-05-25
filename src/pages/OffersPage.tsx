export function OffersPage() {
  return (
    <section className="section-block">
      <div className="section-heading">
        <p className="eyebrow">Offers</p>
        <h3>Seasonal deals and ownership support.</h3>
      </div>
      <div className="split-section">
        <article className="card feature-card feature-card--accent">
          <h3>Current dealership offers</h3>
          <p>
            Exchange bonus support, low EMI guidance, and finance assistance are available across
            selected models.
          </p>
          <ul>
            <li>Up to exchange bonus on eligible cars</li>
            <li>Flexible loan and EMI planning</li>
            <li>Insurance and registration support</li>
          </ul>
        </article>
        <article className="card feature-card">
          <h3>Why buyers choose us</h3>
          <p>
            A focused buying flow, transparent pricing, and easy follow-up from booking to
            delivery.
          </p>
          <div className="service-list">
            <div className="service-item">
              <span className="service-dot" aria-hidden="true" />
              <span>Same-day quote response</span>
            </div>
            <div className="service-item">
              <span className="service-dot" aria-hidden="true" />
              <span>Pre-approved finance assistance</span>
            </div>
            <div className="service-item">
              <span className="service-dot" aria-hidden="true" />
              <span>Accessory and insurance add-ons</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
