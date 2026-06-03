const { PrismaClient } = require('@prisma/client');
(async () => {
  const p = new PrismaClient();
  try {
    const logs = await p.jobLog.findMany({ orderBy: { runAt: 'desc' } });
    console.log('JOBLOGS', logs.length);
    logs.slice(0, 10).forEach((l) => console.log(l));
  } catch (e) {
    console.error(e);
  } finally {
    await p.$disconnect();
  }
})();
