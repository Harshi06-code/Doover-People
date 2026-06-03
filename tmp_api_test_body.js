const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');
(async () => {
  const env = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8').split(/\r?\n/).reduce((acc, line) => {
    const m = line.match(/^([^=]+)=(.*)$/);
    if (m) acc[m[1]] = m[2].replace(/^"|"$/g, '');
    return acc;
  }, {});
  const token = await encode({ token: { sub: 'test-user', role: 'ADMIN', id: 'test-user' }, secret: env.NEXTAUTH_SECRET });
  const url = process.argv[2];
  const method = process.argv[3] || 'GET';
  const bodyFile = process.argv[4];
  let body;
  if (bodyFile) {
    body = JSON.parse(fs.readFileSync(path.join(process.cwd(), bodyFile), 'utf8'));
  }
  const headers = { Cookie: `next-auth.session-token=${token}` };
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  console.log('STATUS', res.status);
  console.log(await res.text());
})();
