(async () => {
  const base = process.env.BASE_URL || 'http://localhost:3004';
  const log = (k, v) => console.log(`${k}:`, JSON.stringify(v, null, 2));

  try {
    console.log('Phase 4 E2E test starting...');

    // Create artist
    const emailSuffix = Date.now();
    let res = await fetch(`${base}/api/artists`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Auto Test Artist', email: `artist+${emailSuffix}@test.local`, active: true }) });
    const artist = await res.json();
    log('createdArtist', artist);
    if (!artist?.id) throw new Error('Artist creation failed');

    // Find a booking with services
    res = await fetch(`${base}/api/bookings`);
    const bookings = await res.json();
    log('bookingsCount', bookings.length);
    const booking = bookings.find(b => (b.services || []).length > 0);
    if (!booking) throw new Error('No booking with services found');

    const bookingService = booking.services[0];
    log('selectedBooking', { bookingId: booking.id, bookingServiceId: bookingService.id, serviceName: bookingService.service?.name });

    // Create assignment
    res = await fetch(`${base}/api/assignments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookingId: booking.id, bookingServiceId: bookingService.id, artistId: artist.id }) });
    const assignment = await res.json();
    log('assignmentCreated', assignment);
    if (!assignment?.id) throw new Error('Assignment creation failed');

    // Submit work
    res = await fetch(`${base}/api/assignments/${assignment.id}/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artistId: artist.id, notes: 'Completed via automated test' }) });
    const submitted = await res.json();
    log('submissionResult', submitted);

    // Check earnings
    res = await fetch(`${base}/api/earnings?artistId=${encodeURIComponent(artist.id)}`);
    const earnings = await res.json();
    log('earnings', earnings);

    // Create settlement request for summary amount
    const total = earnings.reduce((s, e) => s + Number(e.amount || 0), 0);
    res = await fetch(`${base}/api/settlements`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artistId: artist.id, periodStart: new Date().toISOString().slice(0,10), periodEnd: new Date().toISOString().slice(0,10), amount: total }) });
    const settlement = await res.json();
    log('settlementCreated', settlement);

    console.log('Phase 4 E2E test completed successfully.');
  } catch (err) {
    console.error('Phase 4 E2E test failed:', err);
    process.exitCode = 1;
  }
})();
