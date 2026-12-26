import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBookingHandlers } from '../handlers/booking.js';
import { jwtSecret } from '../utils/jwtSecret.js';

const id = '0123456789abcdef01234567';
function response() { return { code: 200, body: null, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } }; }
function setup() {
  const writes = [];
  const parking = { _id: id, availableSlots: 1, totalSlots: 2, pricePerHour2W: 20, pricePerHour4W: 40,
    async save() { writes.push('parking'); } };
  const booking = { customer: 'alice', parking, status: 'active', vehicleType: '4W', startAt: new Date(),
    async save() { writes.push('booking'); } };
  const handlers = createBookingHandlers({
    Booking: { findById: () => ({ populate: async () => booking }), create: async data => { writes.push('create'); return data; } },
    Parking: { findById: async () => parking },
  });
  return { handlers, writes, parking, booking };
}
const next = error => { throw error; };

test('another customer cannot close a booking or change inventory', async () => {
  const { handlers, writes } = setup(); const res = response();
  await handlers.vacate({ params: { id }, body: {}, user: { _id: 'bob' } }, res, next);
  assert.equal(res.code, 403); assert.deepEqual(writes, []);
});
test('owner of booking can close it with a minimum one-hour charge', async () => {
  const { handlers, parking, booking } = setup(); const res = response();
  await handlers.vacate({ params: { id }, body: {}, user: { _id: 'alice' } }, res, next);
  assert.equal(res.code, 200); assert.equal(booking.actualPrice, 40); assert.equal(parking.availableSlots, 2);
});
test('a second sequential close does not release inventory twice', async () => {
  const { handlers, parking } = setup(); const req = { params: { id }, body: {}, user: { _id: 'alice' } };
  await handlers.vacate(req, response(), next); const res = response();
  await handlers.vacate(req, res, next); assert.equal(res.code, 400); assert.equal(parking.availableSlots, 2);
});
test('invalid payment method is rejected before writes', async () => {
  const { handlers, writes } = setup(); const res = response();
  await handlers.vacate({ params: { id }, body: { paymentMethod: 'unverified' }, user: { _id: 'alice' } }, res, next);
  assert.equal(res.code, 400); assert.deepEqual(writes, []);
});
test('invalid duration, vehicle type and parking ID cannot consume a slot', async () => {
  for (const body of [{ parkingId: id, durationHours: -1 }, { parkingId: id, durationHours: '2' }, { parkingId: id, vehicleType: 'truck' }, { parkingId: 'bad' }]) {
    const { handlers, writes } = setup(); const res = response();
    await handlers.create({ body, user: { role: 'customer', _id: 'alice' } }, res, next);
    assert.equal(res.code, 400); assert.deepEqual(writes, []);
  }
});
test('non-customer role cannot make bookings', async () => {
  const { handlers, writes } = setup(); const res = response();
  await handlers.create({ body: { parkingId: id }, user: { role: 'owner' } }, res, next);
  assert.equal(res.code, 403); assert.deepEqual(writes, []);
});
test('valid booking prices the selected vehicle and duration', async () => {
  const { handlers } = setup(); const res = response();
  await handlers.create({ body: { parkingId: id, vehicleType: '2W', durationHours: 2 }, user: { role: 'customer', _id: 'alice' } }, res, next);
  assert.equal(res.code, 201); assert.equal(res.body.booking.totalPrice, 40);
});
test('database errors reach Express error handling', async () => {
  const failure = new Error('Database unavailable'); let received;
  const handlers = createBookingHandlers({ Booking: {}, Parking: { findById: async () => { throw failure; } } });
  await handlers.create({ body: { parkingId: id }, user: { role: 'customer' } }, response(), error => { received = error; });
  assert.equal(received, failure);
});
test('JWT signing has no default secret', () => {
  assert.throws(() => jwtSecret({}), /JWT_SECRET/);
  assert.throws(() => jwtSecret({ JWT_SECRET: 'short' }), /JWT_SECRET/);
  assert.throws(() => jwtSecret({ JWT_SECRET: 'replace_with_a_random_secret_at_least_32_characters' }), /JWT_SECRET/);
  assert.equal(jwtSecret({ JWT_SECRET: 'test-only-secret-value-with-32-characters' }), 'test-only-secret-value-with-32-characters');
});
