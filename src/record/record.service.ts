import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma';
import { RecordDTO, RecordId } from './record';
import { Paginated } from '../common/types';

@Injectable()
export class RecordService {
    constructor(private readonly prisma: PrismaService) {}

    async getRecords(page = 1, limit = 20): Promise<Paginated<RecordDTO>> {
        const skip = (page - 1) * limit;

        const [records, total] = await this.prisma.$transaction([
            this.prisma.record.findMany({
                skip,
                take: limit,
                orderBy: { releaseDate: 'desc' },
            }),
            this.prisma.record.count(),
        ]);

        return {
            items: records,
            count: total,
            page,
            limit,
        };
    }

    async getRecord(id: RecordId): Promise<RecordDTO> {
        const record = await this.prisma.record.findUnique({
            where: { id }
        })

        if(!record) {
            throw new NotFoundException('No record found.');
        }

        return record
    }

    async createRecord(data: RecordDTO): Promise<RecordId> {
        const { id: createdRecordId } = await this.prisma.record.create({
            data: {
                ...data,
                releaseDate: new Date(data.releaseDate),
            }
        })

        return createdRecordId;
    }

    async deleteRecord(id: RecordId): Promise<RecordId> {
        const { id: deletedRecordId } = await this.prisma.record.delete({
            where: { id },
        });

        return deletedRecordId;
    }

    async updateRecord(id: RecordId, data: Partial<RecordDTO>): Promise<RecordId> {
        const { id: updatedRecordId } = await this.prisma.record.update({
            where: { id },
            data: {
                ...data,
                releaseDate: data.releaseDate
            }
        });

        return updatedRecordId;
    }
}