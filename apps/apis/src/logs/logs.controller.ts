import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { LogsService } from './logs.service';
import { QueryLogsDto } from './logs-query.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Log } from './logs.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
    constructor(private readonly logsService: LogsService) {}

    @Get()
    @ApiOperation({ summary: 'Get paginated list of logs based on given filter(s)' })
    findAll(@Query() query: QueryLogsDto): Promise<PaginatedResult<Log>> {
        const result =  this.logsService.findAll(query);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get details of one log' })
    findOne(@Param('id', ParseIntPipe) idLog: string): Promise<Log> {
        const result = this.logsService.findOne(idLog);
        return toApiResponse<Promise<Log>>(result);
    }
}