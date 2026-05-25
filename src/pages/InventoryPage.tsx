import { Link } from 'react-router-dom';
import { featuredCars } from '../data';

export function InventoryPage() {
  return (
    <section className="section-block">
      <div className="section-heading">
        <p className="eyebrow">Inventory</p>
        <h3>Shop Hyundai models by price and use case.</h3>
      </div>
      <div className="grid cards-grid cards-grid--inventory">
        {featuredCars.map((car) => (
          <Link key={car.name} to={`/inventory/${encodeURIComponent(car.name)}`} className="card vehicle-card vehicle-card--detail">
            <div className="vehicle-card__top">
              <span>{car.tag}</span>
              <strong>{car.price}</strong>
            </div>
            <div className="vehicle-illustration vehicle-illustration--photo">
              <img src={car.image} alt={car.imageAlt} />
              <span>{car.name}</span>
            </div>
            <h4>{car.name}</h4>
            <p>{car.description}</p>
            <div className="vehicle-meta">
              <span>{car.fuel}</span>
              <span>{car.transmission}</span>
            </div>
            <div className="vehicle-card__actions">
              <span className="ghost-link">View details</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
