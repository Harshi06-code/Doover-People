const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');
const env = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8').split(/\r?\n/).reduce((acc, line) => {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) acc[m[1]] = m[2].replace(/^"|"$/g, '');
  return acc;
}, {});
(async () => {
  const token = { sub: 'test-user', role: 'ADMIN', id: 'test-user' };
  const encoded = await encode({ token, secret: env.NEXTAUTH_SECRET });
  console.log(encoded);
})();
