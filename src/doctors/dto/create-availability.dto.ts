import {
  IsString,
  IsUUID,
  IsInt,
  Min,
  IsEnum,
  IsOptional,
} from 'class-validator';

export enum SchedulingType {
  STREAM = 'STREAM',
  WAVE = 'WAVE',
}

export class CreateAvailabilityDto {
  @IsUUID()
  doctorId: string;

  @IsString()
  date: string;

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;

  @IsInt()
  @Min(1)
  capacity: number;

  @IsOptional()
  @IsEnum(SchedulingType)
  schedulingType?: SchedulingType;
}
