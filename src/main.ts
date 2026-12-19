import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({
    transform: true,           // 自动将请求体转换为 DTO 实例
    whitelist: true,           // 剥离 DTO 中未声明的字段
    forbidNonWhitelisted: true, // 传入未声明字段时直接报错
  }));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
