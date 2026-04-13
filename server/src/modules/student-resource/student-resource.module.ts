import { Module } from '@nestjs/common'
import { ResourceController } from './student-resource.controller'
import { ResourceService } from './student-resource.service'

@Module({
  controllers: [ResourceController],
  providers: [ResourceService],
})
export class StudentResourceModule {}
