import { useCallback, useEffect, useMemo, useState } from 'react';

type BookingRow = {
  id: number;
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
  consentAccepted: number | boolean;
  createdAt: string;
  emailSent: number | boolean;
  emailError: string | null;
};

type ApiResponse = {
  ok: boolean;
  bookings: BookingRow[];
  message?: string;
};



const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';
const STORAGE_KEY = 'hyundai-service-bookings';

type LocalBookingRecord = Omit<BookingRow, 'id' | 'createdAt' | 'emailSent' | 'emailError'> & {
  savedAt: string;
};

function readLocalBookings(): LocalBookingRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as LocalBookingRecord[];
  } catch {
    return [];
  }
}

function writeLocalBookings(bookings: LocalBookingRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function localBookingToRow(booking: LocalBookingRecord, index: number): BookingRow {
  return {
    id: -(index + 1),
    salutation: booking.salutation,
    name: booking.name,
    email: booking.email,
    mobile: booking.mobile,
    model: booking.model,
    serviceType: booking.serviceType,
    state: booking.state,
    city: booking.city,
    dealerName: booking.dealerName,
    requestFor: booking.requestFor,
    appointmentDate: booking.appointmentDate,
    appointmentHour: booking.appointmentHour,
    appointmentMinute: booking.appointmentMinute,
    vinNumber: booking.vinNumber,
    registrationNo: booking.registrationNo,
    odometer: booking.odometer,
    serviceRequirement: booking.serviceRequirement,
    additionalRequirement: booking.additionalRequirement,
    consentAccepted: booking.consentAccepted,
    createdAt: booking.savedAt,
    emailSent: false,
    emailError: 'Saved in browser only.',
  };
}


export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      const baseUrl = API_BASE_URL.replace(/\/$/, '');
      const serviceResult = await fetch(`${baseUrl}/api/service-bookings`);

      let serviceError = '';

      if (serviceResult.ok) {
        const data = (await serviceResult.json()) as ApiResponse;
        setBookings(data.bookings ?? []);
      } else {
        setBookings(readLocalBookings().map(localBookingToRow));
        serviceError = 'Service bookings are unavailable right now.';
      }

      setError(serviceError || '');
    } catch (loadError) {
        setBookings(readLocalBookings().map(localBookingToRow));
        setError(loadError instanceof Error ? loadError.message : 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function deleteBooking(id: number) {
    const confirmed = window.confirm('Delete this booking?');
    if (!confirmed) {
      return;
    }

    setSaving(true);
    setActionMessage('');

    try {
      if (id < 0) {
        const localBookings = readLocalBookings();
        const index = Math.abs(id) - 1;

        if (!localBookings[index]) {
          throw new Error('Booking not found.');
        }

        localBookings.splice(index, 1);
        writeLocalBookings(localBookings);
        setActionMessage('Booking deleted from this browser.');
        await loadBookings();
        return;
      }

      const response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/service-bookings/${id}`, {
        method: 'DELETE',
      });

      const data = (await response.json()) as { ok: boolean; message?: string };

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete booking.');
      }

      // removed edit state cleanup

      setActionMessage(data.message || 'Booking deleted.');
      await loadBookings();
    } catch (deleteError) {
      setActionMessage(deleteError instanceof Error ? deleteError.message : 'Unable to delete booking.');
    } finally {
      setSaving(false);
    }
  }

  const summary = useMemo(() => {
    const total = bookings.length;
    const emailed = bookings.filter((booking) => Boolean(booking.emailSent)).length;
    const pending = total - emailed;
    return { total, emailed, pending };
  }, [bookings]);

  return (
    <section className="section-block bookings-page">
      <div className="section-heading">
        <p className="eyebrow">Admin</p>
        <h3>Service bookings database view</h3>
        <p className="bookings-page__intro">
          Live requests from the service form appear here from the local database endpoint.
        </p>
      </div>

      <div className="stats-row bookings-stats">
        <article className="card stat bookings-stat">
          <strong>{summary.total}</strong>
          <span>Total bookings</span>
        </article>
        <article className="card stat bookings-stat">
          <strong>{summary.emailed}</strong>
          <span>Emailed via Gmail</span>
        </article>
        <article className="card stat bookings-stat">
          <strong>{summary.pending}</strong>
          <span>Pending email</span>
        </article>
        {/* Test-drive stat removed */}
      </div>

      {actionMessage ? <p className="bookings-banner">{actionMessage}</p> : null}

      {/* Inline booking editor removed to simplify admin. */}

      <article className="card bookings-panel">
        {loading ? <p className="bookings-state">Loading bookings...</p> : null}
        {error ? <p className="bookings-state bookings-state--error">{error}</p> : null}

        {!loading && !error && bookings.length === 0 ? (
          <p className="bookings-state">No bookings yet.</p>
        ) : null}

        {!loading && bookings.length > 0 ? (
          <div className="bookings-table-wrap">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Vehicle</th>
                  <th>Service</th>
                  <th>Appointment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>{booking.salutation} {booking.name}</strong>
                      <span>{booking.city}, {booking.state}</span>
                    </td>
                    <td>
                      <strong>{booking.mobile}</strong>
                      <span>{booking.email}</span>
                    </td>
                    <td>
                      <strong>{booking.model}</strong>
                      <span>{booking.registrationNo || 'No registration'}</span>
                    </td>
                    <td>
                      <strong>{booking.serviceType}</strong>
                      <span>{booking.requestFor}</span>
                    </td>
                    <td>
                      <strong>{booking.appointmentDate}</strong>
                      <span>{booking.appointmentHour}:{booking.appointmentMinute}</span>
                    </td>
                    <td>
                      <span className={`booking-pill ${Boolean(booking.emailSent) ? 'booking-pill--ok' : 'booking-pill--warn'}`}>
                        {Boolean(booking.emailSent) ? 'Emailed' : 'Pending'}
                      </span>
                      <span className="booking-note">
                        {booking.emailError || 'Saved in database'}
                      </span>
                    </td>
                    <td>
                      <div className="booking-actions">
                        <button
                          type="button"
                          className="booking-action booking-action--danger"
                          onClick={() => deleteBooking(booking.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </article>

      {/* Test Drive Leads removed per user request. */}
    </section>
  );
}