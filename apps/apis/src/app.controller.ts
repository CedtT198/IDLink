import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller()
export class AppController {
    @Get()
    getRoot() {
        return {
            message: 'IDLink API is running',
        };
    }
  
  // redirect to another endpoint
  // @Get()
  // @Redirect('/users')
  // redirectToUsers() {}
}
