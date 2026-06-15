require('dotenv').config();
const { z } = require('zod');

// Schema specifying structural constraints for critical production parameters
const envSchema = z.object({
  PORT: z.string().default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  ALLOWED_ORIGINS: z.string().transform((val) => val.split(',')),
});

const parseEnv = () => {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ CRITICAL CONFIGURATION ERROR: Missing or invalid environment variables:');
    console.error(JSON.stringify(result.error.format(), null, 2));
    // Immediately crash process execution before establishing vulnerable networks
    process.exit(1);
  }

  return result.data;
};

module.exports = parseEnv();