import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthUser, Roles } from '../auth/auth.types';

export interface Project {
  id: number;
  name: string;
  ownerId: string;
}

@Controller('projects')
export class ProjectsController {
  private projects: Project[] = [{ id: 1, name: 'Website relaunch', ownerId: 'u1' }];
  private nextId = 2;

  @Get()
  @Roles('viewer', 'editor', 'admin')
  list(): Project[] {
    return this.projects;
  }

  @Post()
  @Roles('editor', 'admin')
  create(@Body() body: { name?: unknown }, @Req() request: Request & { user: AuthUser }): Project {
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (name.length < 3 || name.length > 100) {
      throw new BadRequestException('name must be 3-100 characters');
    }
    const project = { id: this.nextId++, name, ownerId: request.user.sub };
    this.projects.push(project);
    return project;
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    const before = this.projects.length;
    this.projects = this.projects.filter((p) => p.id !== id);
    if (this.projects.length === before) {
      throw new NotFoundException('Project ' + id + ' not found');
    }
  }
}
