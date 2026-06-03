const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');

(async () => {
  const env = fs
    .readFileSync(path.join(process.cwd(), '.env'), 'utf8')
    .split(/\r?\n/)
    .reduce((acc, line) => {
      const m = line.match(/^([^=]+)=(.*)$/);
      if (m) acc[m[1]] = m[2].replace(/^"|"$/g, '');
      return acc;
    }, {});

  const token = await encode({ token: { sub: 'test-user', role: 'ADMIN', id: 'test-user' }, secret: env.NEXTAUTH_SECRET });
  const cookie = `next-auth.session-token=${token}`;
  const urls = [
    'http://localhost:3000/api/bookings?q=Studio',
    'http://localhost:3000/api/bookings?locationType=ON_SITE',
    'http://localhost:3000/api/bookings?pickupStatus=PICKUP_ARRANGED',
  ];

  for (const url of urls) {
    const res = await fetch(url, { headers: { Cookie: cookie } });
    const data = await res.json();
    console.log(url, 'STATUS', res.status, 'LENGTH', Array.isArray(data) ? data.length : '?');
    console.log(JSON.stringify(Array.isArray(data) ? data.slice(0, 3) : data, null, 2));
  }
})();
