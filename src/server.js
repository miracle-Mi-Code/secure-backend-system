const app = require('./app');
const env = require('./config/env');

app.listen(env.PORT, () => {
  console.log(`🔒 Hardened Server executing securely on interface port: ${env.PORT}`);
});

