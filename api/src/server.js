'use strict';
const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
  console.log(`api nghe o cong ${config.port}`);
});

for (const tin of ['SIGTERM', 'SIGINT']) {
  process.on(tin, () => server.close(() => process.exit(0)));
}
