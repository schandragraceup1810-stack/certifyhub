import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEmail, IsString, MinLength, ValidateNested } from 'class-validator';

class ParticipantEntryDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsEmail()
  email: string;
}

export class AddParticipantsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ParticipantEntryDto)
  participants: ParticipantEntryDto[];
}
