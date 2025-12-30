import { IsString, IsUUID } from 'class-validator';

export class CreateAvailabilityDto {
  @IsUUID()
  doctorId: string;

  @IsString()
  day: string;

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;
}
