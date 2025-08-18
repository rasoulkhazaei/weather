# Weather
## Description
 ### Endpoints (Groups)
- [Geojson](#geojson)
- [Station](#station)
- [Region](#region)
- [Phenomenons](#phenomenons)
- [Metar](#metar)
- [Synop](#synop)
##
### Sub-Endpoints + Descriptions
### Geojson
```bash
/api/geojson #POST : uploading Geojson file to use in Creating a new Region
```
### Station
```bash
/api/stations #POST : Create a new Station
/api/stations #GET : Read all Stations
/api/stations/{stationno} #GET : Read a Station by it's ID
/api/stations/{stationno} #PATCH : Edit a Station by it's ID
/api/stations/{stationno} #Delete : Delete a Station by it's ID

```

### Region
```bash
/api/regions #POST : Create a new Region
/api/regions #GET : Read all Regions
/api/regions/{region_id} #GET : Get a Region by it's ID
/api/regions/{region_id} #PATCH : Edit a Region by it's ID
/api/regions/{region_id} #DELETE : Delete a Region by it's ID
```
### Phenomenons
```bash
/api/phenomenons #POST : Create a Phenomenon
/api/phenomenons #GET : Read all Phenomenons
/api/phenomenons #GET : Read a Phenomenon by it's ID
/api/phenomenons #PATCH : Edit a Phenomenon by it's ID
/api/phenomenons #DELETE : Delete a Phenomenon by it's ID
```

### Metar
```bash
/api/metar/report #GET : Get Latest Data for Metar table (Realtime data)
/api/metar/{stationId} #GET : Read all data for inputed station
/api/metar/columns-name #GET : Read all Columns names
/api/metar/columns-data #POST : Read all data from inputed column(s)
/api/metar/log #GET : Get archived METAR reports with optional filtering
/api/metar/filter #POST : Filter and optionally update current METAR reports
/api/metar/log/filter #POST : Filter and optionally update archived METAR reports
/api/metar/cleanup #POST : Manually trigger cleanup of old METARs
/api/metars/parser #GET : Decoding Metar Data
```

#### Advanced METAR Filtering & Updates

The METAR endpoints now support powerful filtering with optional data updates. Each filter endpoint accepts an `action` parameter:

- **`filter`** (default): Only filter and return matching records
- **`update`**: Only update matching records without returning data
- **`filter-and-update`**: Both filter and update in one request

#### Filter Operators (`op` parameter)

The `op` field defines how to compare column values:

| Operator | Symbol | Description | Example |
|----------|--------|-------------|---------|
| `eq` | `=` | Equals | `{"column": "stationId", "op": "eq", "value": "OIII"}` |
| `ne` | `!=` | Not equals | `{"column": "temperature", "op": "ne", "value": 0}` |
| `gt` | `>` | Greater than | `{"column": "temperature", "op": "gt", "value": 20}` |
| `gte` | `>=` | Greater than or equal | `{"column": "windSpeed", "op": "gte", "value": 15}` |
| `lt` | `<` | Less than | `{"column": "visibility", "op": "lt", "value": 5000}` |
| `lte` | `<=` | Less than or equal | `{"column": "pressure", "op": "lte", "value": 1013}` |
| `in` | `IN` | In array | `{"column": "stationId", "op": "in", "values": ["OIII", "OISL"]}` |
| `between` | `BETWEEN` | Range (inclusive) | `{"column": "temperature", "op": "between", "from": 10, "to": 30}` |
| `like` | `LIKE` | Pattern match | `{"column": "rawText", "op": "like", "value": "%TS%"}` |
| `ilike` | `ILIKE` | Case-insensitive pattern | `{"column": "stationNameFarsi", "op": "ilike", "value": "%تهران%"}` |
| `isNull` | `IS NULL` | Check if null | `{"column": "temperature", "op": "isNull"}` |
| `isNotNull` | `IS NOT NULL` | Check if not null | `{"column": "temperature", "op": "isNotNull"}` |
| `regex` | `~` | Regular expression | `{"column": "rawText", "op": "regex", "value": "TS.*RA"}` |
| `iregex` | `~*` | Case-insensitive regex | `{"column": "rawText", "op": "iregex", "value": "ts.*ra"}` |

#### Data Type Conversion (`dataType` parameter)

The `dataType` field allows you to specify how values should be converted before filtering:

| Data Type | Description | Example |
|-----------|-------------|---------|
| `auto` | Auto-detect based on column metadata (default) | `{"dataType": "auto"}` |
| `string` | Convert to string | `{"dataType": "string"}` |
| `number` | Convert to number | `{"dataType": "number"}` |
| `boolean` | Convert to boolean | `{"dataType": "boolean"}` |
| `date` | Convert to Date object | `{"dataType": "date"}` |
| `json` | Parse as JSON | `{"dataType": "json"}` |
| `array` | Convert to array | `{"dataType": "array"}` |

**Smart Type Conversion Examples:**
- `"25"` with `dataType: "number"` → `25`
- `"2025-08-17"` with `dataType: "date"` → `Date object`
- `"true"` with `dataType: "boolean"` → `true`
- `"1,2,3"` with `dataType: "array"` → `["1", "2", "3"]`

#### Example Filter Requests

**Basic Filtering:**
```bash
# Get all METARs with temperature > 20°C
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "temperature", "op": "gt", "value": 20}
    ]
  }'
```

**Multiple Conditions:**
```bash
# Get METARs from specific stations with high wind speed
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "stationId", "op": "in", "values": ["OIII", "OISL"]},
      {"column": "windSpeed", "op": "gt", "value": 20}
    ]
  }'
```

**Filter and Update:**
```bash
# Update all METARs with temperature > 25°C to set isCAVOK = true
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "temperature", "op": "gt", "value": 25}
    ],
    "updates": {
      "isCAVOK": true
    },
    "action": "update"
  }'
```

**Historical Data Filtering:**
```bash
# Update archived METARs from last week for specific station
curl -X POST "http://localhost:3000/api/metar/log/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "stationId", "op": "eq", "value": "OIII"}
    ],
    "start": "2025-08-11T00:00:00Z",
    "end": "2025-08-18T23:59:59Z",
    "updates": {
      "stationNameFarsi": "تهران",
      "isCenter": true
    },
    "action": "filter-and-update"
  }'
```

**Column Selection:**
```bash
# Get only specific columns for temperature > 15°C
curl -X POST "http://localhost:3000/api/metar/columns-data" \
  -H "Content-Type: application/json" \
  -d '{
    "columnNames": ["temperature", "stationId", "reportTime", "windSpeed"]
  }'
```

**Data Type Conversion Examples:**
```bash
# Convert string "25" to number for temperature comparison
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "temperature", "op": "gt", "value": "25", "dataType": "number"}
    ]
  }'
```

**Date Type Conversion:**
```bash
# Convert string date to Date object for time range filtering
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {
        "column": "reportTime", 
        "op": "between", 
        "from": "2025-08-17T00:00:00Z", 
        "to": "2025-08-18T23:59:59Z",
        "dataType": "date"
      }
    ]
  }'
```

**Boolean Type Conversion:**
```bash
# Convert string "true" to boolean for CAVOK filtering
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "isCAVOK", "op": "eq", "value": "true", "dataType": "boolean"}
    ]
  }'
```

**Array Type Conversion:**
```bash
# Convert comma-separated string to array for phenomenons
curl -X POST "http://localhost:3000/api/metar/filter" \
  -H "Content-Type: application/json" \
  -d '{
    "conditions": [
      {"column": "phenomenons", "op": "in", "values": "TS,RA,BR", "dataType": "array"}
    ]
  }'
```

**Get Column Information:**
```bash
# Get metadata about all columns including available data types
curl -X GET "http://localhost:3000/api/metar/columns/info"
```
### Synop
```bash
/api/synop/report #GET : Get Latest Data for Synop table (Realtime data)
/api/synop/{stationId} #GET : Read all data for inputed station
/api/synop/columns-name #GET : Read all Columns names
/api/synop/columns-data #POST : Read all data from inputed column(s)
# /api/synop/log : Comming soon
/api/synop/decode #POST : Decoding Synop Data
```

### Unified Reports System

The system now provides unified endpoints for managing multiple report types:

#### Reports Lookup
```bash
/api/reports/lookup #GET : Lookup reports by type with optional filtering
```

#### Reports Upload
```bash
/api/reports/upload #POST : Upload JSON data for various report types
/api/reports/upload-file #POST : Upload report files for parsing
```

#### Reports Generator
```bash
/api/reports/generate #POST : Generate example report files for testing
```

### Other Report Types

#### TAFOR (Terminal Aerodrome Forecast)
```bash
/api/tafor/parse #GET : Parse and decode TAFOR reports
```

#### RAFOR (Route Forecast)
```bash
/api/rafor/parse #GET : Parse and decode RAFOR reports
```

#### SIGMET/AIRMET (Other Data)
```bash
/api/otherdata/parse #GET : Parse and decode SIGMET/AIRMET reports
```

#### Warnings
```bash
/api/warning/parse #GET : Parse and decode weather warnings
```

#### Pendag
```bash
/api/pendag/parse #GET : Parse and decode Pendag reports
```

#### Boltan Reports
```bash
/api/boltan #GET/POST : Manage Boltan reports
/api/boltan/regions #GET : Get available regions
/api/boltan/regions/lookup #GET : Lookup regions by Farsi name
/api/boltan/upload #POST : Upload Boltan report data

/api/fasha-boltan #GET/POST : Manage Fasha Boltan reports
/api/fasha-boltan/regions #GET : Get available regions
/api/fasha-boltan/regions/lookup #GET : Lookup regions by Farsi name
/api/fasha-boltan/upload #POST : Upload Fasha Boltan report data

/api/boltan_5d #GET/POST : Manage 5-day Boltan reports
/api/boltan_5d/regions #GET : Get available regions
```

### PDF Report Management

```bash
/api/pdf #GET : List PDF reports with optional type filtering
/api/pdf/upload #POST : Upload PDF report files
/api/pdf/download/{filename} #GET : Download PDF report files
```

### Report Requests

```bash
/api/report-requests #GET/POST : Manage report requests
```



##
## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```
NOTE: there should be a folder called metar containing *.metar files in the main folder (make one if there isnt)

## Data Management & Logging

### METAR Data Archiving System

The METAR system now implements intelligent data archiving:

- **Current METAR Table**: Contains only reports within the validation time window (24 hours by default)
- **METAR Log Table**: Stores all historical METAR reports that have aged out
- **Automatic Cleanup**: Hourly cron job moves old reports to the log table
- **Manual Cleanup**: Available via `/api/metar/cleanup` endpoint

### Global Logging System

All API requests and responses are automatically logged to the `request_log` table, providing comprehensive audit trails.

### Report-Specific Logging

Each report parsing operation is logged to the `report_log` table with detailed information about:
- Report type and content
- Processing results
- Validation outcomes
- Timestamps and metadata

## Validation and Threshold controls

Environment variables control time-window validation for parsing jobs. Defaults are provided in `example.env`.

- METAR_VALID_CHECK=true
- METAR_VALIDATION_TIME=3600
- METAR_TRESHOLD_TIME=600

- TAFOR_VALID_CHECK=true
- TAFOR_VALIDATION_TIME=3600
- TAFOR_TRESHOLD_TIME=600

- RAFOR_VALID_CHECK=true
- RAFOR_VALIDATION_TIME=3600
- RAFOR_TRESHOLD_TIME=600

- OTHERDATA_VALID_CHECK=true
- OTHERDATA_VALIDATION_TIME=3600
- OTHERDATA_TRESHOLD_TIME=600

- WARNING_VALID_CHECK=true
- WARNING_VALIDATION_TIME=3600
- WARNING_TRESHOLD_TIME=600

- PENDAG_VALID_CHECK=true
- PENDAG_VALIDATION_TIME=3600
- PENDAG_TRESHOLD_TIME=600

Behavior when VALID_CHECK=true:
- If a report’s timestamp is older than VALIDATION_TIME seconds relative to now, it is skipped.
- TRESHOLD_TIME is reserved for delayed/placeholder handling (mirrors METAR behavior; can be extended similarly per service if needed).

## Queries for Postgres

adding geom column into station table
```sql
ALTER TABLE station ADD COLUMN geom geometry(Point, 4326);
```

create a function to convert lat and lon to geom
```sql
CREATE OR REPLACE FUNCTION set_geom()
RETURNS TRIGGER AS $$
BEGIN
  NEW.geom := ST_SetSRID(ST_MakePoint(NEW.lon, NEW.lat), 4326);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```
create a triger before insert executes
```sql
CREATE TRIGGER station_geom_trigger
BEFORE INSERT ON station
FOR EACH ROW
EXECUTE FUNCTION set_geom();
```

## Common Services & Utilities

### Filter Service

The system includes a generic `FilterService` that can be used across all report types to build dynamic WHERE clauses. This service supports:

- **Dynamic Conditions**: Build complex filter queries at runtime
- **Multiple Operators**: Support for all standard comparison operators (14 total)
- **Smart Type Conversion**: Automatic and manual data type conversion
- **Type Safety**: Built-in validation and type checking
- **Column Metadata**: Access to column information and available data types
- **Reusability**: Can be extended to other report types

**Enhanced Features:**
- **Data Type Conversion**: Convert values between string, number, boolean, date, JSON, and array types
- **Auto-Detection**: Smart type detection based on column metadata and value content
- **Validation**: Built-in condition validation with detailed error messages
- **New Operators**: Added `isNull`, `isNotNull`, `regex`, and `iregex` operators
- **Case Sensitivity**: Control over case sensitivity for string operations

### Validation Window Service

Centralized service for managing time-based validation across all report types:

- **Configurable Windows**: Set validation times per report type
- **Environment Variables**: Easy configuration via `.env` files
- **Consistent Behavior**: Same validation logic across all services

### Report Log Service

Generic logging service for all report parsing operations:

- **Standardized Format**: Consistent log structure across report types
- **Metadata Tracking**: Comprehensive information about each operation
- **Performance Monitoring**: Track processing times and success rates
