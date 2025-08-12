import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import * as geoJsonValidation from 'geojson-validation';

@ValidatorConstraint({ name: 'IsPoint' })
export class IsPoint implements ValidatorConstraintInterface {
  validate(value: any): Promise<boolean> | boolean {
    return geoJsonValidation.isPoint(value);
  }
}
