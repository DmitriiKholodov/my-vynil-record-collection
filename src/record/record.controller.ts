import { Body, Controller, Delete, Post, Param, Patch, Get, Query } from '@nestjs/common';
import { RecordDTO, RecordId } from './record';
import { RecordService } from './record.service';

@Controller('records')
export class RecordController {
    constructor(private readonly recordService: RecordService) {}

    @Get()
    async getRecords(@Query('page') page: number, @Query('limit') limit: number) {
        return await this.recordService.getRecords(page, limit);
    }

    @Get(':id')
    async get(@Param('id') id: RecordId) {
        return await this.recordService.getRecord(id);
    }

    @Post()
    async create(@Body() dto: RecordDTO) {
        const recordId = await this.recordService.createRecord(dto)

        return await this.recordService.getRecord(recordId)
    }

    @Delete(':id')
    async delete(@Param('id') id: RecordId) {
        return await this.recordService.deleteRecord(id)
    }

    @Patch(':id')
    async update(@Body() dto: Partial<RecordDTO>, @Param('id') id: RecordId) {
        const recordId = await this.recordService.updateRecord(id, dto)

        return await this.recordService.getRecord(recordId)
    }
}
