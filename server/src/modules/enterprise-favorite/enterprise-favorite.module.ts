import { Module } from '@nestjs/common'
import { EnterpriseFavoriteController } from './enterprise-favorite.controller'
import { EnterpriseFavoriteService } from './enterprise-favorite.service'

@Module({
  controllers: [EnterpriseFavoriteController],
  providers: [EnterpriseFavoriteService],
})
export class EnterpriseFavoriteModule {}
