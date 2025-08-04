export const localConfig = {
  // Database configuration
  database: {
    host: process.env.DB_POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.DB_POSTGRES_PORT || '5432'),
    username: process.env.DB_POSTGRES_USERNAME || 'postgres',
    password: process.env.DB_POSTGRES_PASSWORD || '',
    name: process.env.DB_POSTGRES_NAME || 'weather_db',
  },
  
  // Application configuration
  app: {
    name: process.env.APP_NAME || 'Weather-backend',
    port: parseInt(process.env.APP_PORT || '3000'),
  },
  
  // Authentication configuration
  auth: {
    serverUrl: process.env.AUTH_SERVER_URL || '',
    realm: process.env.AUTH_REALM || '',
    clientId: process.env.AUTH_CLIENT_ID || '',
    clientSecret: process.env.AUTH_CLIENT_SECRET || '',
  },
  
  // HTTP configuration
  http: {
    timeout: parseInt(process.env.HTTP_TIMEOUT || '5000'),
    maxRedirects: parseInt(process.env.HTTP_MAX_REDIRECTS || '5'),
  },
  
  // METAR configuration
  metar: {
    validationTime: parseInt(process.env.METAR_VALIDATION_TIME || '3600'),
    thresholdTime: parseInt(process.env.METAR_TRESHOLD_TIME || '600'),
    validCheck: process.env.VALLID_CHECK === 'true',
  },
  
  // RAFOR configuration
  rafor: {
    validCheck: process.env.RAFOR_VALID_CHECK === 'true',
    validationTime: parseInt(process.env.RAFOR_VALIDATION_TIME || '3600'),
  },
  
  // TAFOR configuration
  tafor: {
    validCheck: process.env.TAFOR_VALID_CHECK === 'true',
    validationTime: parseInt(process.env.TAFOR_VALIDATION_TIME || '3600'),
  },
  
  // Warning configuration
  warning: {
    validCheck: process.env.WARNING_VALID_CHECK === 'true',
    validationTime: parseInt(process.env.WARNING_VALIDATION_TIME || '3600'),
  },
  
  // Other data configuration
  otherdata: {
    validCheck: process.env.OTHERDATA_VALID_CHECK === 'true',
    validationTime: parseInt(process.env.OTHERDATA_VALIDATION_TIME || '3600'),
  },
  
  // Basic authentication
  basic: {
    username: process.env['basic.username'] || 'admin',
    password: process.env['basic.password'] || 'admin',
  },
  
  // Gateway configuration (for swagger)
  gateway: {
    url: process.env['gateway.url'] || 'http://localhost:3000',
  },
  
  // Config server profile (for swagger)
  CONFIG_SERVER_PROFILES: process.env.CONFIG_SERVER_PROFILE || 'dev',
  
  // Environment
  environment: process.env.NODE_ENV || 'development',
}; 