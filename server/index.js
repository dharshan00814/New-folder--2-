import http from 'node:http';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.SERVICE_PORT ?? 3001);
const DB_PATH = process.env.SERVICE_DB_PATH ?? path.resolve('data', 'service-bookings.db');
const GMAIL_USER = process.env.GMAIL_USER ?? '';
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD ?? '';
const SERVICE_NOTIFY_TO = process.env.SERVICE_NOTIFY_TO ?? GMAIL_USER;

mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS service_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    salutation TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    mobile TEXT NOT NULL,
    model TEXT NOT NULL,
    service_type TEXT NOT NULL,
    state TEXT NOT NULL,
    city TEXT NOT NULL,
    dealer_name TEXT NOT NULL,
    request_for TEXT NOT NULL,
    appointment_date TEXT NOT NULL,
    appointment_hour TEXT NOT NULL,
    appointment_minute TEXT NOT NULL,
    vin_number TEXT,
    registration_no TEXT,
    odometer TEXT,
    service_requirement TEXT,
    additional_requirement TEXT,
    consent_accepted INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    email_sent INTEGER NOT NULL DEFAULT 0,
    email_error TEXT
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS test_drive_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    email TEXT NOT NULL,
    model TEXT NOT NULL,
    consent_accepted INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )
`);

const insertBooking = db.prepare(`
  INSERT INTO service_bookings (
    salutation,
    name,
    email,
    mobile,
    model,
    service_type,
    state,
    city,
    dealer_name,
    request_for,
    appointment_date,
    appointment_hour,
    appointment_minute,
    vin_number,
    registration_no,
    odometer,
    service_requirement,
    additional_requirement,
    consent_accepted,
    created_at,
    email_sent,
    email_error
  ) VALUES (
    @salutation,
    @name,
    @email,
    @mobile,
    @model,
    @service_type,
    @state,
    @city,
    @dealer_name,
    @request_for,
    @appointment_date,
    @appointment_hour,
    @appointment_minute,
    @vin_number,
    @registration_no,
    @odometer,
    @service_requirement,
    @additional_requirement,
    @consent_accepted,
    @created_at,
    @email_sent,
    @email_error
  )
`);

const insertTestDrive = db.prepare(`
  INSERT INTO test_drive_requests (
    name,
    mobile,
    email,
    model,
    consent_accepted,
    created_at
  ) VALUES (
    @name,
    @mobile,
    @email,
    @model,
    @consent_accepted,
    @created_at
  )
`);

const listTestDrives = db.prepare(`
  SELECT
    id,
    name,
    mobile,
    email,
    model,
    consent_accepted AS consentAccepted,
    created_at AS createdAt
  FROM test_drive_requests
  ORDER BY id DESC
`);

const updateEmailStatus = db.prepare(`
  UPDATE service_bookings
  SET email_sent = @email_sent,
      email_error = @email_error
  WHERE id = @id
`);

const updateBooking = db.prepare(`
  UPDATE service_bookings
  SET salutation = @salutation,
      name = @name,
      email = @email,
      mobile = @mobile,
      model = @model,
      service_type = @service_type,
      state = @state,
      city = @city,
      dealer_name = @dealer_name,
      request_for = @request_for,
      appointment_date = @appointment_date,
      appointment_hour = @appointment_hour,
      appointment_minute = @appointment_minute,
      vin_number = @vin_number,
      registration_no = @registration_no,
      odometer = @odometer,
      service_requirement = @service_requirement,
      additional_requirement = @additional_requirement,
      consent_accepted = @consent_accepted,
      email_sent = @email_sent,
      email_error = @email_error
  WHERE id = @id
`);

const deleteBooking = db.prepare('DELETE FROM service_bookings WHERE id = ?');

const getBookingById = db.prepare(`
  SELECT
    id,
    salutation,
    name,
    email,
    mobile,
    model,
    service_type AS serviceType,
    state,
    city,
    dealer_name AS dealerName,
    request_for AS requestFor,
    appointment_date AS appointmentDate,
    appointment_hour AS appointmentHour,
    appointment_minute AS appointmentMinute,
    vin_number AS vinNumber,
    registration_no AS registrationNo,
    odometer,
    service_requirement AS serviceRequirement,
    additional_requirement AS additionalRequirement,
    consent_accepted AS consentAccepted,
    created_at AS createdAt,
    email_sent AS emailSent,
    email_error AS emailError
  FROM service_bookings
  WHERE id = ?
`);

const listBookings = db.prepare(`
  SELECT
    id,
    salutation,
    name,
    email,
    mobile,
    model,
    service_type AS serviceType,
    state,
    city,
    dealer_name AS dealerName,
    request_for AS requestFor,
    appointment_date AS appointmentDate,
    appointment_hour AS appointmentHour,
    appointment_minute AS appointmentMinute,
    vin_number AS vinNumber,
    registration_no AS registrationNo,
    odometer,
    service_requirement AS serviceRequirement,
    additional_requirement AS additionalRequirement,
    consent_accepted AS consentAccepted,
    created_at AS createdAt,
    email_sent AS emailSent,
    email_error AS emailError
  FROM service_bookings
  ORDER BY id DESC
`);

const mailTransport =
  GMAIL_USER && GMAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: GMAIL_USER,
          pass: GMAIL_APP_PASSWORD,
        },
      })
    : null;

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? '/', 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/api/health') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/service-bookings') {
    sendJson(res, 200, { ok: true, bookings: listBookings.all() });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/test-drive-requests') {
    sendJson(res, 200, { ok: true, requests: listTestDrives.all() });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/service-bookings') {
    try {
      const booking = await readJsonBody(req);
      validateBooking(booking);

      const createdAt = new Date().toISOString();
      const insertResult = insertBooking.run({
        salutation: booking.salutation,
        name: booking.name,
        email: booking.email,
        mobile: booking.mobile,
        model: booking.model,
        service_type: booking.serviceType,
        state: booking.state,
        city: booking.city,
        dealer_name: booking.dealerName,
        request_for: booking.requestFor,
        appointment_date: booking.appointmentDate,
        appointment_hour: booking.appointmentHour,
        appointment_minute: booking.appointmentMinute,
        vin_number: booking.vinNumber ?? '',
        registration_no: booking.registrationNo ?? '',
        odometer: booking.odometer ?? '',
        service_requirement: booking.serviceRequirement ?? '',
        additional_requirement: booking.additionalRequirement ?? '',
        consent_accepted: booking.consentAccepted ? 1 : 0,
        created_at: createdAt,
        email_sent: 0,
        email_error: null,
      });

      let emailSent = false;
      let emailError = '';

      if (mailTransport && SERVICE_NOTIFY_TO) {
        try {
          await mailTransport.sendMail({
            from: GMAIL_USER,
            to: SERVICE_NOTIFY_TO,
            subject: `Service request from ${booking.name}`,
            text: buildEmailText(booking, createdAt),
          });
          emailSent = true;
        } catch (error) {
          emailError = error instanceof Error ? error.message : 'Unable to send Gmail notification.';
        }
      } else {
        emailError = 'Gmail is not configured.';
      }

      updateEmailStatus.run({
        id: Number(insertResult.lastInsertRowid),
        email_sent: emailSent ? 1 : 0,
        email_error: emailSent ? null : emailError,
      });

      sendJson(res, 201, {
        ok: true,
        bookingId: Number(insertResult.lastInsertRowid),
        emailSent,
        message: emailSent
          ? 'Booking saved in the database and emailed through Gmail.'
          : 'Booking saved in the database, but Gmail was not sent.',
      });
      return;
    } catch (error) {
      sendJson(res, 400, {
        ok: false,
        message: error instanceof Error ? error.message : 'Unable to save booking.',
      });
      return;
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/test-drive-requests') {
    try {
      const request = await readJsonBody(req);
      validateTestDriveRequest(request);

      const createdAt = new Date().toISOString();
      const result = insertTestDrive.run({
        name: request.name,
        mobile: request.mobile,
        email: request.email,
        model: request.model,
        consent_accepted: request.consentAccepted ? 1 : 0,
        created_at: createdAt,
      });

      sendJson(res, 201, {
        ok: true,
        requestId: Number(result.lastInsertRowid),
        message: 'Test drive request saved in the database.',
      });
      return;
    } catch (error) {
      sendJson(res, 400, {
        ok: false,
        message: error instanceof Error ? error.message : 'Unable to save test drive request.',
      });
      return;
    }
  }

  if (req.method === 'PATCH' && url.pathname.startsWith('/api/service-bookings/')) {
    try {
      const id = Number(url.pathname.split('/').pop());
      if (!Number.isFinite(id)) {
        throw new Error('Invalid booking id.');
      }

      const existing = getBookingById.get(id);
      if (!existing) {
        sendJson(res, 404, { ok: false, message: 'Booking not found.' });
        return;
      }

      const booking = await readJsonBody(req);
      validateBooking(booking);

      updateBooking.run({
        id,
        salutation: booking.salutation,
        name: booking.name,
        email: booking.email,
        mobile: booking.mobile,
        model: booking.model,
        service_type: booking.serviceType,
        state: booking.state,
        city: booking.city,
        dealer_name: booking.dealerName,
        request_for: booking.requestFor,
        appointment_date: booking.appointmentDate,
        appointment_hour: booking.appointmentHour,
        appointment_minute: booking.appointmentMinute,
        vin_number: booking.vinNumber ?? '',
        registration_no: booking.registrationNo ?? '',
        odometer: booking.odometer ?? '',
        service_requirement: booking.serviceRequirement ?? '',
        additional_requirement: booking.additionalRequirement ?? '',
        consent_accepted: booking.consentAccepted ? 1 : 0,
        email_sent: 0,
        email_error: null,
      });

      let emailSent = false;
      let emailError = '';

      if (mailTransport && SERVICE_NOTIFY_TO) {
        try {
          await mailTransport.sendMail({
            from: GMAIL_USER,
            to: SERVICE_NOTIFY_TO,
            subject: `Updated service request from ${booking.name}`,
            text: buildEmailText(booking, existing.createdAt),
          });
          emailSent = true;
        } catch (error) {
          emailError = error instanceof Error ? error.message : 'Unable to send Gmail notification.';
        }
      } else {
        emailError = 'Gmail is not configured.';
      }

      updateEmailStatus.run({
        id,
        email_sent: emailSent ? 1 : 0,
        email_error: emailSent ? null : emailError,
      });

      sendJson(res, 200, {
        ok: true,
        bookingId: id,
        emailSent,
        message: emailSent
          ? 'Booking updated in the database and emailed through Gmail.'
          : 'Booking updated in the database, but Gmail was not sent.',
      });
      return;
    } catch (error) {
      sendJson(res, 400, {
        ok: false,
        message: error instanceof Error ? error.message : 'Unable to update booking.',
      });
      return;
    }
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/service-bookings/')) {
    const id = Number(url.pathname.split('/').pop());

    if (!Number.isFinite(id)) {
      sendJson(res, 400, { ok: false, message: 'Invalid booking id.' });
      return;
    }

    const result = deleteBooking.run(id);

    if (result.changes === 0) {
      sendJson(res, 404, { ok: false, message: 'Booking not found.' });
      return;
    }

    sendJson(res, 200, { ok: true, message: 'Booking deleted.' });
    return;
  }

  sendJson(res, 404, { ok: false, message: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Service API running at http://localhost:${PORT}`);
});

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', (chunk) => {
      raw += chunk;

      if (raw.length > 1_000_000) {
        reject(new Error('Request body too large.'));
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Request body must be valid JSON.'));
      }
    });

    req.on('error', reject);
  });
}

function validateBooking(booking) {
  const requiredFields = [
    'salutation',
    'name',
    'email',
    'mobile',
    'model',
    'serviceType',
    'state',
    'city',
    'dealerName',
    'requestFor',
    'appointmentDate',
    'appointmentHour',
    'appointmentMinute',
  ];

  for (const field of requiredFields) {
    if (typeof booking?.[field] !== 'string' || booking[field].trim() === '') {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  if (typeof booking.consentAccepted !== 'boolean') {
    throw new Error('Missing required field: consentAccepted');
  }
}

function validateTestDriveRequest(request) {
  const requiredFields = ['name', 'mobile', 'email', 'model'];

  for (const field of requiredFields) {
    if (typeof request?.[field] !== 'string' || request[field].trim() === '') {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  if (typeof request.consentAccepted !== 'boolean') {
    throw new Error('Missing required field: consentAccepted');
  }
}

function buildEmailText(booking, createdAt) {
  return [
    'New Hyundai service booking',
    `Created at: ${createdAt}`,
    `Name: ${booking.salutation} ${booking.name}`,
    `Email: ${booking.email}`,
    `Mobile: ${booking.mobile}`,
    `Model: ${booking.model}`,
    `Service Type: ${booking.serviceType}`,
    `Location: ${booking.city}, ${booking.state}`,
    `Dealer: ${booking.dealerName}`,
    `Request For: ${booking.requestFor}`,
    `Appointment: ${booking.appointmentDate} ${booking.appointmentHour}:${booking.appointmentMinute}`,
    `VIN: ${booking.vinNumber || '-'}`,
    `Registration No: ${booking.registrationNo || '-'}`,
    `Odometer: ${booking.odometer || '-'}`,
    `Service Requirement: ${booking.serviceRequirement || '-'}`,
    `Additional Requirement: ${booking.additionalRequirement || '-'}`,
    `Consent Accepted: ${booking.consentAccepted ? 'Yes' : 'No'}`,
  ].join('\n');
}