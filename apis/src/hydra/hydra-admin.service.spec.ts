import { BadRequestException, GoneException, HttpException, UnauthorizedException } from '@nestjs/common';
import { OAuth2Api } from '@ory/client';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { HydraAdminService } from './hydra-admin.service';

