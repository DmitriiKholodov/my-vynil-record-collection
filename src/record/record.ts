import { IsDateString, IsString } from 'class-validator';

export type RecordId = string;

export class RecordDTO {
  @IsString()
  name: string;

  @IsString()
  author: string;

  @IsString()
  label: string;

  @IsString()
  cover: string;

  @IsString()
  description: string;

  @IsDateString()
  releaseDate: Date;
}