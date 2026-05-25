import { useParams, Link, useNavigate } from 'react-router-dom';
import { featuredCars } from '../data';

export function VehicleDetail() {
  const { model } = useParams();
  const navigate = useNavigate();
  const name = model ? decodeURIComponent(model) : '';
  const car = featuredCars.find((c) => c.name === name);

  if (!car) {
    return (
      <section className="section-block">
        <p>Vehicle not found.</p>
        <p>
          <Link to="/inventory">Back to inventory</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="section-block">
      <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', marginBottom: 18 }}>
        <button className="ghost-link" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <div>
          <p className="eyebrow">{car.tag}</p>
          <h2>{car.name}</h2>
        </div>
      </div>

      <div className="card" style={{ padding: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div>
            <img src={car.image} alt={car.imageAlt} style={{ width: '100%', borderRadius: 12 }} />
          </div>
          <div>
            <h3>Price: {car.price}</h3>
            <p>{car.description}</p>

            <div style={{ marginTop: 12 }}>
              <strong>Fuel:</strong> {car.fuel}
            </div>
            <div>
              <strong>Transmission:</strong> {car.transmission}
            </div>

            <div style={{ marginTop: 18 }}>
              <Link to="/contact" className="primary-btn">
                Get on-road quote
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
