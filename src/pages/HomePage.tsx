import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { dealerProfile, featuredCars } from '../data';

const TEST_DRIVE_STORAGE_KEY = 'hyundai-test-drive-requests';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

type TestDriveRequest = {
  name: string;
  mobile: string;
  email: string;
  model: string;
  consentAccepted: boolean;
  savedAt: string;
};

export function HomePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [announce, setAnnounce] = useState('');
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      if (!paused) {
        setActiveIndex((i) => (i + 1) % featuredCars.length);
      }
    }, 3000);

    return () => clearInterval(id);
  }, [paused]);

  // Pause autoplay when tab is not visible
  useEffect(() => {
    function handleVisibility() {
      setPaused(document.hidden);
    }

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Announce slide changes for screen readers
  useEffect(() => {
    const car = featuredCars[activeIndex];
    setAnnounce(`${car.name} — ${car.tag}. Slide ${activeIndex + 1} of ${featuredCars.length}`);
  }, [activeIndex]);

  // Touch handlers for swipe support
  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (touchStartX.current == null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  }

  function handleTouchEnd() {
    const delta = touchDeltaX.current;
    touchStartX.current = null;
    touchDeltaX.current = 0;
    const threshold = 60; // px
    if (delta > threshold) {
      setActiveIndex((i) => (i - 1 + featuredCars.length) % featuredCars.length);
    } else if (delta < -threshold) {
      setActiveIndex((i) => (i + 1) % featuredCars.length);
    }
  }

  const [savedMessage, setSavedMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleTestDriveSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const request: TestDriveRequest = {
      name: String(formData.get('name') ?? ''),
      mobile: String(formData.get('mobile') ?? ''),
      email: String(formData.get('email') ?? ''),
      model: String(formData.get('model') ?? ''),
      consentAccepted: formData.get('consentAccepted') === 'on',
      savedAt: new Date().toISOString(),
    };

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/test-drive-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Unable to save test drive request.');
      }

      const result = (await response.json()) as { message?: string };
      setSavedMessage(result.message || 'Test drive request saved.');
      event.currentTarget.reset();
    } catch {
      const existingRequests = JSON.parse(localStorage.getItem(TEST_DRIVE_STORAGE_KEY) ?? '[]') as TestDriveRequest[];
      existingRequests.unshift(request);
      localStorage.setItem(TEST_DRIVE_STORAGE_KEY, JSON.stringify(existingRequests));
      setSavedMessage('Backend unavailable, so the test drive request was saved in this browser only.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="models-page card">
        <div className="models-head">
          <p className="eyebrow">Models</p>
          <h2>Browse our Hyundai model line-up</h2>
        </div>

        <div
          className="model-carousel"
          aria-roledescription="carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <button
            className="model-strip__arrow"
            type="button"
            aria-label="Previous model"
            onClick={() => setActiveIndex((i) => (i - 1 + featuredCars.length) % featuredCars.length)}
          >
            ‹
          </button>

          <div className="carousel-stage">
            {featuredCars.map((car, index) => (
              <figure
                key={car.name}
                className={`carousel-slide ${index === activeIndex ? 'carousel-slide--active' : ''}`}
                aria-hidden={index !== activeIndex}
              >
                <img src={car.image} alt={car.imageAlt} />
                <figcaption className="model-tile__caption">
                  <span>{car.name}</span>
                  <strong>{car.tag}</strong>
                </figcaption>
              </figure>
            ))}
          </div>

          <button
            className="model-strip__arrow"
            type="button"
            aria-label="Next model"
            onClick={() => setActiveIndex((i) => (i + 1) % featuredCars.length)}
          >
            ›
          </button>

          <div className="carousel-dots">
            {featuredCars.map((_, i) => (
              <button
                key={i}
                className={`carousel-dot ${i === activeIndex ? 'active' : ''}`}
                onClick={() => setActiveIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
          <div aria-live="polite" className="sr-only" role="status">
            {announce}
          </div>
        </div>

        <div className="model-strip__links">
          <Link className="ghost-link" to="/inventory">
            View all models
          </Link>
          <Link className="ghost-link" to="/contact">
            Request a test drive
          </Link>
        </div>
      </section>

      <section className="test-drive card" id="test-drive">
        <div className="test-drive__header">
          <p className="eyebrow">Request a Test Drive</p>
          <h3>Book your Hyundai test drive in a few steps</h3>
        </div>

        <form className="test-drive-form" onSubmit={handleTestDriveSubmit}>
          <label>
            Name*
            <input type="text" name="name" placeholder="Name*" required />
          </label>
          <label>
            Mobile*
            <input type="tel" name="mobile" placeholder="Mobile*" required />
          </label>
          <label>
            Email address*
            <input type="email" name="email" placeholder="Email*" required />
          </label>
          <label>
            Car Model
            <select name="model" defaultValue={featuredCars[0].name}>
              {featuredCars.map((car) => (
                <option key={car.name} value={car.name}>
                  {car.name}
                </option>
              ))}
            </select>
          </label>
          <label className="test-drive-form__check">
            <input type="checkbox" name="consentAccepted" defaultChecked />
            <span>I accept the Terms &amp; Conditions</span>
          </label>
          <button className="primary-btn test-drive-form__submit" type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Submit'}
          </button>
          {savedMessage ? <p className="test-drive-form__saved">{savedMessage}</p> : null}
        </form>
      </section>

      <section className="showroom-info card">
        <div>
          <p className="eyebrow">Showroom Address</p>
          <h3>{dealerProfile.ownerName}</h3>
          <p>{dealerProfile.address}</p>
        </div>
        <div>
          <p className="eyebrow">Business Hours</p>
          <h3>10:00 AM - 07:00 PM</h3>
        </div>
        <div>
          <p className="eyebrow">Review</p>
          <h3>Facebook</h3>
        </div>
      </section>

      {/* Footer moved to global layout to avoid duplicates */}
    </>
  );
}
