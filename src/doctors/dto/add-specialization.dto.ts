import { IsArray, IsString, IsUUID } from 'class-validator';

export class AddSpecializationDto {
  @IsUUID()
  doctorId: string;

  @IsArray()
  @IsString({ each: true })
  specializations: string[];
}
