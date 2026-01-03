import {
  IsUUID,
  IsArray,
  ArrayNotEmpty,
  IsString,
  IsDateString,
  IsInt,
  Min,
  Matches,
} from 'class-validator';

export class CreateRecurringAvailabilityDto {
  // 🔹 Doctor ID (UUID)
  @IsUUID()
  doctorId: string;

  // 🔹 Days of week (MON, TUE, ...)
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  days: string[];
  /*
    Allowed values (to be validated in service if needed):
    MON, TUE, WED, THU, FRI, SAT, SUN
  */

  // 🔹 Recurring start date (YYYY-MM-DD)
  @IsDateString()
  startDate: string;

  // 🔹 Recurring end date (YYYY-MM-DD)
  @IsDateString()
  endDate: string;

  // 🔹 Daily start time (HH:mm)
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
  startTime: string;

  // 🔹 Daily end time (HH:mm)
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
  endTime: string;

  // 🔹 Max patients per day
  @IsInt()
  @Min(1)
  capacity: number;
}
