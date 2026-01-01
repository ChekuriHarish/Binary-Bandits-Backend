import { IsString, IsUUID, IsInt, Min } from 'class-validator';

export class CreateAvailabilityDto {
  @IsUUID()
  doctorId: string;

  // Custom date (YYYY-MM-DD)
  @IsString()
  date: string;

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;

  // Daily patient limit
  @IsInt()
  @Min(1)
  capacity: number;
}
