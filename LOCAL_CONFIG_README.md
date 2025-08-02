# Local Configuration Setup

This project has been updated to use local configuration instead of an external config server.

## Changes Made

### 1. Removed External Config Server Dependencies
- Removed `cloud-config-client` dependency
- Updated `ConfigServerModule` to use local configuration
- Created `LocalConfigService` for managing local configuration

### 2. Configuration Files
- **`src/config/local.config.ts`**: Main configuration file with all settings
- **`example.env`**: Updated environment variables template
- **`src/bootstrap/config-server/local-config.service.ts`**: Service for managing local configuration

### 3. Environment Variables
The following environment variables are now supported:

#### Database Configuration
- `DB_POSTGRES_HOST`: Database host (default: localhost)
- `DB_POSTGRES_PORT`: Database port (default: 5432)
- `DB_POSTGRES_USERNAME`: Database username (default: postgres)
- `DB_POSTGRES_PASSWORD`: Database password
- `DB_POSTGRES_NAME`: Database name (default: weather_db)

#### Application Configuration
- `APP_NAME`: Application name (default: Weather-backend)
- `APP_PORT`: Application port (default: 3000)
- `NODE_ENV`: Environment (default: development)

#### Authentication Configuration
- `AUTH_SERVER_URL`: Authentication server URL
- `AUTH_REALM`: Authentication realm
- `AUTH_CLIENT_ID`: Authentication client ID
- `AUTH_CLIENT_SECRET`: Authentication client secret
- `basic.username`: Basic auth username (default: admin)
- `basic.password`: Basic auth password (default: admin)

#### HTTP Configuration
- `HTTP_TIMEOUT`: HTTP timeout in milliseconds (default: 5000)
- `HTTP_MAX_REDIRECTS`: Maximum redirects (default: 5)

#### METAR Configuration
- `METAR_VALIDATION_TIME`: METAR validation time in seconds (default: 3600)
- `METAR_TRESHOLD_TIME`: METAR threshold time in seconds (default: 600)
- `VALLID_CHECK`: Enable strict validation (default: true)

#### RAFOR Configuration
- `RAFOR_VALID_CHECK`: RAFOR validation check (default: true)
- `RAFOR_VALIDATION_TIME`: RAFOR validation time in seconds (default: 3600)

#### TAFOR Configuration
- `TAFOR_VALID_CHECK`: TAFOR validation check (default: true)
- `TAFOR_VALIDATION_TIME`: TAFOR validation time in seconds (default: 3600)

#### Warning Configuration
- `WARNING_VALID_CHECK`: Warning validation check (default: true)
- `WARNING_VALIDATION_TIME`: Warning validation time in seconds (default: 3600)

#### Other Data Configuration
- `OTHERDATA_VALID_CHECK`: Other data validation check (default: true)
- `OTHERDATA_VALIDATION_TIME`: Other data validation time in seconds (default: 3600)

#### Gateway Configuration
- `gateway.url`: Gateway URL for Swagger (default: http://localhost:3000)

## Usage

### 1. Environment Setup
Copy the example environment file and configure your settings:

```bash
cp example.env .env
```

Edit `.env` with your specific configuration values.

### 2. Using Configuration in Services
The configuration can be accessed in two ways:

#### Option 1: Using ConfigService (Recommended)
```typescript
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MyService {
  constructor(private configService: ConfigService) {}
  
  someMethod() {
    const dbHost = this.configService.get('DB_POSTGRES_HOST');
    const appPort = this.configService.get('APP_PORT');
  }
}
```

#### Option 2: Using LocalConfigService
```typescript
import { LocalConfigService } from '../bootstrap/config-server/local-config.service';

@Injectable()
export class MyService {
  constructor(private localConfigService: LocalConfigService) {}
  
  someMethod() {
    const dbConfig = this.localConfigService.get('database');
    const appName = this.localConfigService.get('app.name');
  }
}
```

### 3. Configuration Structure
The configuration is organized in a hierarchical structure:

```typescript
{
  database: {
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: '',
    name: 'weather_db'
  },
  app: {
    name: 'Weather-backend',
    port: 3000
  },
  // ... other configurations
}
```

### 4. Development vs Production
- **Development**: Uses local configuration from environment variables and `local.config.ts`
- **Production**: Can still use environment variables, but now without external config server dependency

## Benefits

1. **No External Dependencies**: No need for external config server
2. **Faster Startup**: No network calls during application startup
3. **Simpler Setup**: Just environment variables and local config
4. **Better Development Experience**: Easy to modify and test configurations
5. **Backward Compatibility**: Existing ConfigService usage remains unchanged

## Migration Notes

- All existing services using `ConfigService` will continue to work without changes
- The `cloud-config-client` dependency can be removed from `package.json`
- External config server environment variables are no longer needed
- Configuration is now loaded from environment variables and local config files 