import { Module } from '@nestjs/common';
import { LevelChatService } from './level-chat.service';
import { LevelChatController } from './level-chat.controller';
import { PrismaModule } from '@/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [LevelChatController],
  providers: [LevelChatService],
  exports: [LevelChatService],
})
export class LevelChatModule {}
