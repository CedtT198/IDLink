import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { LogsService } from './logs.service';
import { FilterLogsDto } from './logs-filter.dto';
import { ApiOperation, ApiTags, } from '@nestjs/swagger';
import { Log } from './logs.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { ApiPaginatedResponse } from '../utils/api-paginated-response.decorator';

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
    constructor(private readonly logsService: LogsService) {}

    @Get()
    @ApiOperation({ summary: 'Get paginated list of logs based on given filter(s)' })
    @ApiPaginatedResponse(Log)
    findAll(@Query() filter: FilterLogsDto): Promise<PaginatedResult<Log>> {
        console.log(filter);
        const result =  this.logsService.findAll(filter);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get details of one log' })
    findOne(@Param('id', ParseUUIDPipe) idLog: string): Promise<Log> {
        const result = this.logsService.findOne(idLog);
        return toApiResponse<Promise<Log>>(result);
    }
}