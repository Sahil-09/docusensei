import {
  Controller,
  Post,
  Req,
  Res,
  Next,
  UseGuards,
  Get,
} from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { expressHandler } from '@genkit-ai/express';
import { genericFlow } from './genericFlow';
import { ClerkAuthGuard } from '../auth';
import type { AuthenticatedRequest } from '../auth/clerk-auth.guard';
import { propagateAttributes } from '@langfuse/tracing';
import { UtilService } from '../shared/util.service';

@Controller()
export class GenkitController {
  private readonly handleGeneric = expressHandler(genericFlow);

  constructor(private readonly utilService: UtilService) {}

  @UseGuards(ClerkAuthGuard)
  @Post('genericFlow')
  generic(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
  ) {
    const user = (req as AuthenticatedRequest).user;
    return user
      ? propagateAttributes({ userId: user.id }, () =>
          this.handleGeneric(req, res, next),
        )
      : this.handleGeneric(req, res, next);
  }

  @Get('eval')
  evalGeneric() {
    return this.utilService.runEvalSuite();
  }
}
