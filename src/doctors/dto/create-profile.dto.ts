import { IsInt, IsString, IsUUID } from 'class-validator';

export class CreateProfileDto {
  @IsUUID()
  doctorId: string;

  @IsInt()
  experience: number;

  @IsString()
  consultationHours: string;

  @IsString()
  bio: string;
}
