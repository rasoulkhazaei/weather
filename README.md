# Weather
## Description
 ### Endpoints (Groups)
- Geojson
- Station
- Region
- Phenomenons
- Metar (Decode)
- Synop (Decode)
- Metar-Reports
- Synop-Reports
##
### Sub-Endpoints + Descriptions
- ### Geojson
```bash
/api/geojson #POST : uploading Geojson file to use in Creating a new Region
```
- ### Station
```bash
/api/stations #POST : Create a new Station
/api/stations #GET : Read all Stations
/api/stations/{stationno} #GET : Read a Station by it's ID
/api/stations/{stationno} #PATCH : Edit a Station by it's ID
/api/stations/{stationno} #Delete : Delete a Station by it's ID

```
- ### Region
```bash
/api/regions #POST : Create a new Region
/api/regions #GET : Read all Regions
/api/regions/{region_id} #GET : Get a Region by it's ID
/api/regions/{region_id} #PATCH : Edit a Region by it's ID
/api/regions/{region_id} #DELETE : Delete a Region by it's ID
```
- ### Phenomenons
```bash
/api/phenomenons #POST : Create a Phenomenon
/api/phenomenons #GET : Read all Phenomenons
/api/phenomenons #GET : Read a Phenomenon by it's ID
/api/phenomenons #PATCH : Edit a Phenomenon by it's ID
/api/phenomenons #DELETE : Delete a Phenomenon by it's ID
```
- ### Metar (Decode)
```bash
/api/metars/parser #GET : Decoding Metar Data
```

- ### Synop (Decode)
```bash
/api/synop/decode #POST : Decoding Synop Data
```
- ### Metar-Reports
```bash
/api/metar/report #GET : Get Latest Data for Metar table (Realtime data)
/api/metar/{stationId} #GET : Read all data for inputed station
/api/metar/columns-name #GET : Read all Columns names
/api/metar/columns-data #POST : Read all data from inputed column(s)
# /api/metar/log : Comming soon

```
- ### Synop-Reports
```bash
/api/synop/report #GET : Get Latest Data for Synop table (Realtime data)
/api/synop/{stationId} #GET : Read all data for inputed station
/api/synop/columns-name #GET : Read all Columns names
/api/synop/columns-data #POST : Read all data from inputed column(s)
# /api/synop/log : Comming soon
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
