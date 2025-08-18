import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

import * as geoJsonValidation from 'geojson-validation';

// Type declarations for geojson-validation functions
const isLineString = (geoJsonValidation as any).isLineString;
const isPoint = (geoJsonValidation as any).isPoint;

@ValidatorConstraint({ name: 'IsPoint' })
export class IsPoint implements ValidatorConstraintInterface {
  validate(value: any): Promise<boolean> | boolean {
    return isPoint(value);
  }
}
