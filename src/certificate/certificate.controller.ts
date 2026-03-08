import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CertificateService } from './certificate.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

@ApiTags('Certificates')
@Controller('certificates')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Issue a new certificate' })
  @ApiResponse({ status: 201, description: 'Certificate issued successfully' })
  create(@Body() createCertificateDto: CreateCertificateDto) {
    return this.certificateService.create(createCertificateDto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Get all certificates' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'levelId', required: false })
  @ApiResponse({ status: 200, description: 'List of certificates' })
  findAll(@Query('userId') userId?: string, @Query('levelId') levelId?: string) {
    return this.certificateService.findAll(userId, levelId);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my certificates' })
  @ApiResponse({ status: 200, description: 'My certificates' })
  getMyCertificates(@CurrentUser() user: any) {
    return this.certificateService.getMyCertificates(user.id);
  }

  @Get('verify/:certificateNumber')
  @ApiOperation({ summary: 'Verify certificate by number' })
  @ApiResponse({ status: 200, description: 'Certificate details' })
  @ApiResponse({ status: 404, description: 'Certificate not found' })
  verifyCertificate(@Param('certificateNumber') certificateNumber: string) {
    return this.certificateService.findByCertificateNo(certificateNumber);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get certificate by ID' })
  @ApiResponse({ status: 200, description: 'Certificate details' })
  @ApiResponse({ status: 404, description: 'Certificate not found' })
  findOne(@Param('id') id: string) {
    return this.certificateService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Update certificate' })
  @ApiResponse({ status: 200, description: 'Certificate updated successfully' })
  update(@Param('id') id: string, @Body() updateCertificateDto: UpdateCertificateDto) {
    return this.certificateService.update(id, updateCertificateDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Delete certificate' })
  @ApiResponse({ status: 200, description: 'Certificate deleted successfully' })
  remove(@Param('id') id: string) {
    return this.certificateService.remove(id);
  }
}
