import { Module } from '@nestjs/common'
import { FavoriteController } from './student-favorite.controller'
import { FavoriteService } from './student-favorite.service'

@Module({
  controllers: [FavoriteController],
  providers: [FavoriteService],
})
export class StudentFavoriteModule {}
