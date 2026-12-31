import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { existsSync, createReadStream } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { UsersService } from './users.service';

const DOSSIER_AVATARS = './uploads';
const TYPES_IMAGE = ['image/png', 'image/jpeg', 'image/webp'];

const storage = diskStorage({
  destination: DOSSIER_AVATARS,
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `avatar-${unique}${extname(file.originalname)}`);
  },
});

const urlAvatar = (req: Request, id: number, fichier: string | null) =>
  fichier
    ? `${req.protocol}://${req.get('host')}/users/${id}/avatar?v=${fichier}`
    : null;

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id/profile')
  async getProfile(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    const { avatar, ...profil } = await this.usersService.getProfile(id);
    return { ...profil, avatarUrl: urlAvatar(req, id, avatar) };
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.usersService.update(id, body);
  }

  @Post(':id/avatar')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage,
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) =>
        cb(null, TYPES_IMAGE.includes(file.mimetype)),
    }),
  )
  async uploadAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: { filename: string } | undefined,
    @Req() req: Request,
  ) {
    if (!file) {
      throw new BadRequestException('Image PNG, JPEG ou WebP attendue');
    }
    await this.usersService.setAvatar(id, file.filename);
    return { avatarUrl: urlAvatar(req, id, file.filename) };
  }

  @Get(':id/avatar')
  async getAvatar(@Param('id', ParseIntPipe) id: number) {
    const fichier = await this.usersService.getAvatar(id);
    const chemin = fichier && join(DOSSIER_AVATARS, fichier);
    if (!chemin || !existsSync(chemin)) {
      throw new NotFoundException('Aucune photo');
    }
    const extension = extname(chemin).toLowerCase();
    const type =
      extension === '.png'
        ? 'image/png'
        : extension === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
    return new StreamableFile(createReadStream(chemin), { type });
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
