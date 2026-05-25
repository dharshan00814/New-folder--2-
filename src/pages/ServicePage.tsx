import { FormEvent, useState } from 'react';
import { dealerProfile, featuredCars } from '../data';

const salutations = ['Mr.', 'Ms.'];
const requestOptions = ['None', 'Pickup Only', 'Drop Only', 'Pickup and Drop Only'];
const serviceTypes = ['Periodic Service', 'General Inspection', 'Battery Check', 'AC Service'];
const states = ['Tamil Nadu', 'Karnataka', 'Kerala', 'Telangana', 'Andhra Pradesh'];
const cities = ['Chennai', 'Bengaluru', 'Kochi', 'Hyderabad', 'Vijayawada'];
const dealerNames = ['Apex Hyundai Motors', 'City Hyundai Service', 'A1 Hyundai Care'];
const STORAGE_KEY = 'hyundai-service-bookings';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

type BookingRecord = {
  salutation: string;
  name: string;
  email: string;
  mobile: string;
  model: string;
  serviceType: string;
  state: string;
  city: string;
  dealerName: string;
  requestFor: string;
  appointmentDate: string;
  appointmentHour: string;
  appointmentMinute: string;
  vinNumber: string;
  registrationNo: string;
  odometer: string;
  serviceRequirement: string;
  additionalRequirement: string;
  consentAccepted: boolean;
  savedAt: string;
};

export function ServicePage() {
  const [savedMessage, setSavedMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const booking: BookingRecord = {
      salutation: String(formData.get('salutation') ?? ''),
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      mobile: String(formData.get('mobile') ?? ''),
      model: String(formData.get('model') ?? ''),
      serviceType: String(formData.get('serviceType') ?? ''),
      state: String(formData.get('state') ?? ''),
      city: String(formData.get('city') ?? ''),
      dealerName: String(formData.get('dealerName') ?? ''),
      requestFor: String(formData.get('requestFor') ?? ''),
      appointmentDate: String(formData.get('appointmentDate') ?? ''),
      appointmentHour: String(formData.get('appointmentHour') ?? ''),
      appointmentMinute: String(formData.get('appointmentMinute') ?? ''),
      vinNumber: String(formData.get('vinNumber') ?? ''),
      registrationNo: String(formData.get('registrationNo') ?? ''),
      odometer: String(formData.get('odometer') ?? ''),
      serviceRequirement: String(formData.get('serviceRequirement') ?? ''),
      additionalRequirement: String(formData.get('additionalRequirement') ?? ''),
      consentAccepted: formData.get('consentAccepted') === 'on',
      savedAt: new Date().toISOString(),
    };

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/service-bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(booking),
      });

      if (!response.ok) {
        throw new Error('Service API rejected the booking.');
      }

      const result = (await response.json()) as { emailSent?: boolean };
      setSavedMessage(
        result.emailSent
          ? 'Booking sent by Gmail and saved in the database.'
          : 'Booking saved in the database. Gmail is not configured yet.'
      );
      form.reset();
    } catch {
      const existingBookings = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as BookingRecord[];
      existingBookings.unshift(booking);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingBookings));
      setSavedMessage('Backend unavailable, so the booking was saved in this browser only.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="service-page">
      <div className="service-hero card">
        <div className="service-hero__crumbs">
          <span>Home</span>
          <span>&gt;</span>
          <span>Connect to Service</span>
          <span>&gt;</span>
          <span>Book a Service</span>
        </div>

        <div className="service-hero__brand">
          <span className="service-hero__brand-main">myHyundaiCare</span>
          <span className="service-hero__brand-sub">Aisi Care Nowhere</span>
        </div>

        <div className="service-hero__banner">
          <div className="service-hero__copy">
            <p>Book Hyundai service online.</p>
            <span>Schedule your service appointment, select pickup options, and share your car details.</span>
          </div>
          <img
            src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1400&q=80"
            alt="Person using a laptop while relaxing on a couch"
          />
        </div>
      </div>

      <div className="service-form card">
        <div className="service-form__intro">
          <h2>Book a Service</h2>
          <p>
            You can book your car service appointment by filling up the form given below. Ensure
            expert care and genuine maintenance for your Hyundai car to keep it running smoothly.
          </p>
        </div>

        <form className="service-booking-form" onSubmit={handleSubmit}>
          <fieldset>
            <legend>Salutation*</legend>
            <div className="inline-options">
              {salutations.map((item, index) => (
                <label key={item} className="radio-option">
                  <input type="radio" name="salutation" value={item} defaultChecked={index === 0} />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label>
            Name*
            <input type="text" name="name" placeholder="Name" required />
          </label>

          <label>
            Email*
            <input type="email" name="email" placeholder="Email Id" required />
          </label>

          <label>
            Mobile*
            <input type="tel" name="mobile" placeholder="Mobile Number" required />
          </label>

          <label>
            Model*
            <select name="model" defaultValue={featuredCars[0].name}>
              {featuredCars.map((car) => (
                <option key={car.name} value={car.name}>
                  {car.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Service Type*
            <select name="serviceType" defaultValue={serviceTypes[0]}>
              {serviceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label>
            State*
            <select name="state" defaultValue={states[0]}>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>

          <label>
            City*
            <select name="city" defaultValue={cities[0]}>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <label>
            Dealer Name*
            <select name="dealerName" defaultValue={dealerNames[0]}>
              {dealerNames.map((dealer) => (
                <option key={dealer} value={dealer}>
                  {dealer}
                </option>
              ))}
            </select>
          </label>

          <fieldset>
            <legend>Request For</legend>
            <div className="inline-options inline-options--wrap">
              {requestOptions.map((item, index) => (
                <label key={item} className="radio-option">
                  <input type="radio" name="requestFor" value={item} defaultChecked={index === 0} />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label>
            Service Appointment Date*
            <input type="date" name="appointmentDate" required />
          </label>

          <div className="service-time-grid">
            <label>
              Service Appointment Time*
              <select name="appointmentHour" defaultValue="Hour">
                {['Hour', '08', '09', '10', '11', '12'].map((hour) => (
                  <option key={hour} value={hour}>
                    {hour}
                  </option>
                ))}
              </select>
            </label>
            <label className="service-time-grid__minute">
              <span>&nbsp;</span>
              <select name="appointmentMinute" defaultValue="Minute">
                {['Minute', '00', '15', '30', '45'].map((minute) => (
                  <option key={minute} value={minute}>
                    {minute}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            VIN Number (eg.MALAA82HR4M123456)
            <input type="text" name="vinNumber" placeholder="VIN Number" />
          </label>

          <label>
            Registration No.
            <input type="text" name="registrationNo" placeholder="Registration No" />
          </label>

          <label>
            Odometer(Km's)
            <input type="text" name="odometer" placeholder="Odometer(Km's)" />
          </label>

          <label>
            Service Requirement
            <textarea name="serviceRequirement" rows={5} placeholder="Service Requirement" />
          </label>

          <label>
            Additional Requirement (if any)
            <textarea
              name="additionalRequirement"
              rows={5}
              placeholder="Additional Requirement (if any)"
            />
          </label>

          <div className="service-booking-form__consent">
            <label className="radio-option">
              <input type="checkbox" name="consentAccepted" />
              <span>I'm not a robot</span>
            </label>
            <p>
              I agree to receive calls, e-mail and SMS from Hyundai Motor India Limited, its agents,
              and its dealers for service communication.
            </p>
          </div>

          <button className="primary-btn service-booking-form__submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
          {savedMessage ? <p className="service-booking-form__saved">{savedMessage}</p> : null}
        </form>
      </div>

      <div className="service-footer card">
        <div>
          <p className="eyebrow">Showroom Address</p>
          <h3>{dealerProfile.ownerName}</h3>
          <p>{dealerProfile.address}</p>
        </div>
        <div>
          <p className="eyebrow">Business Hours</p>
          <h3>10:00 AM - 07:00 PM</h3>
          <p>Monday to Sunday</p>
        </div>
        <div>
          <p className="eyebrow">Review</p>
          <h3>Facebook</h3>
          <p>Check service reviews and updates.</p>
        </div>
      </div>
    </section>
  );
}
