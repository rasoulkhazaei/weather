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
