import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import * as geoJsonValidation from 'geojson-validation';

@ValidatorConstraint({ name: 'IsLineString' })
export class IsLineString implements ValidatorConstraintInterface {
  validate(value: any): Promise<boolean> | boolean {
    return geoJsonValidation.isLineString(value);
  }
}
