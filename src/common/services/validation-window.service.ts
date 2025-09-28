import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type ValidationType =
  | 'metar'
  | 'tafor'
  | 'rafor'
  | 'otherdata'
  | 'warning'
  | 'pendag';

export interface ValidationWindowConfig {
  validCheck: boolean;
  validationTimeSeconds: number;
  thresholdTimeSeconds: number;
}

@Injectable()
export class ValidationWindowService {
  constructor(private readonly configService: ConfigService) {}

  getConfigFor(type: ValidationType): ValidationWindowConfig {
    const prefix = type.toUpperCase();
    const validCheckRaw = this.configService.get<string>(`${prefix}_VALID_CHECK`);
    const validationTimeRaw = this.configService.get<string>(
      `${prefix}_VALIDATION_TIME`,
    );
    const thresholdTimeRaw = this.configService.get<string>(
      `${prefix}_TRESHOLD_TIME`,
    );

    const validCheck = String(validCheckRaw ?? 'true').toLowerCase() === 'true';
    const validationTimeSeconds = Number(validationTimeRaw ?? 3600) || 3600;
    const thresholdTimeSeconds = Number(thresholdTimeRaw ?? 600) || 600;

    return { validCheck, validationTimeSeconds, thresholdTimeSeconds };
  }

  shouldAccept(type: ValidationType, reportTime: Date, nowMs?: number): boolean {
    const { validCheck, validationTimeSeconds } = this.getConfigFor(type);
    if (!validCheck) return true;
    const now = nowMs ?? Date.now();
    const diffSeconds = Math.abs(now - reportTime.getTime()) / 1000;
    return diffSeconds <= validationTimeSeconds;
  }

  isBeyondThreshold(
    type: ValidationType,
    reportTime: Date,
    nowMs?: number,
  ): boolean {
    const { validationTimeSeconds, thresholdTimeSeconds } =
      this.getConfigFor(type);
    const now = nowMs ?? Date.now();
    const diffSeconds = Math.abs(now - reportTime.getTime()) / 1000;
    return diffSeconds > validationTimeSeconds + thresholdTimeSeconds;
  }
}


