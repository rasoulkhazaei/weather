import { Global, Module } from '@nestjs/common';
import { BootstrapModule } from './bootstrap/bootstrap.module';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpExceptionFilter } from './common/exceptions/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { MetarModule } from './modules/metar.module';
import { GeojsonModule } from './modules/geojson.module';
// import { PeriodReportModule } from './modules/period-report.module';
import { RegionsModule } from './modules/regions.module';
import { MetarReportModule } from './modules/metar.report.module';
import { StationsModule } from './modules/station.module';
import { SynopModule } from './modules/synop.module';
import { PhenomenonsModule } from './modules/phenomenons.module';
import { FileReaderModule } from './modules/file-reader.module';
import { OtherDataModule } from './modules/otherdata.module';
import { RaforModule } from './modules/rafor.module';
import { TaforModule } from './modules/tafor.module';
import { WarningModule } from './modules/warning.module';
import { BoltanModule } from './modules/boltan.module';
import { FashaBoltanModule } from './modules/fasha-boltan.module';
import { PendagModule } from './modules/pendag.module';
import { ReportRequestModule } from './modules/report-request.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestLog } from './entities/request-log.entity';
import { Boltan5dModule } from './modules/boltan-5d.module';
import { ScheduleModule } from '@nestjs/schedule';
import { LookupModule } from './modules/lookup.module';
import { UploadModule } from './modules/upload.module';
import { ReportsLookupModule } from './modules/reports-lookup.module';
import { ReportsUploadModule } from './modules/reports-upload.module';
import { ReportsFileUploadModule } from './modules/reports-file-upload.module';
import { ReportsGeneratorModule } from './modules/reports-generator.module';
import { PdfModule } from './modules/pdf.module';
import { ReportLogModule } from './modules/report-log.module';
import { FileReader2Module } from './modules/file-reader2.module';

@Global()
@Module({
  imports: [
    BootstrapModule,
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([RequestLog]),
    MetarModule,
    GeojsonModule,
    RegionsModule,
    StationsModule,
    SynopModule,
    PhenomenonsModule,
    FileReaderModule,
    FileReader2Module,
    OtherDataModule,
    RaforModule,
    TaforModule,
    WarningModule,
    MetarReportModule,
    BoltanModule,
    FashaBoltanModule,
    PendagModule,
    ReportRequestModule,
    Boltan5dModule,
    LookupModule,
    UploadModule,
    ReportsLookupModule,
    ReportsUploadModule,
    ReportsFileUploadModule,
    ReportsGeneratorModule,
    PdfModule,
    ReportLogModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: LoggingInterceptor,
    // },
  ],
  exports: [BootstrapModule],
})
export class AppModule {}
