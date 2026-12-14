import type { Server } from 'node:http';
import {
  environment,
  type AppEnvironment,
} from './config/environment';
import {
  AppModule,
  createApplicationLogger,
} from './app.module';
import type { Logger } from './shared/logger';

export interface BootstrapOptions {
  readonly environment?: AppEnvironment;
  readonly logger?: Logger;
  readonly registerSignalHandlers?: boolean;
}

export interface RunningApplication {
  readonly server: Server;
  readonly appModule: AppModule;
}

function resolvePort(runtimeEnvironment: AppEnvironment): number {
  const configuredPort = runtimeEnvironment.port;

  return typeof configuredPort === 'number' &&
    Number.isInteger(configuredPort) &&
    configuredPort > 0 &&
    configuredPort <= 65_535
    ? configuredPort
    : 3000;
}

function registerShutdownHandlers(
  server: Server,
  logger: Logger,
): void {
  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    logger.info('Shutdown signal received.', { signal });

    const forceCloseTimer = setTimeout(() => {
      logger.warn(
        'Shutdown grace period elapsed; closing remaining connections.',
        { signal },
      );
      server.closeIdleConnections();
      server.closeAllConnections();
    }, 10_000);

    forceCloseTimer.unref();

    server.close((error?: Error) => {
      clearTimeout(forceCloseTimer);

      if (error !== undefined) {
        logger.error('HTTP server closed with an error.', error);
        process.exitCode = 1;
        return;
      }

      logger.info('HTTP server stopped.', { signal });
    });

    server.closeIdleConnections();
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

export async function bootstrap(
  options: BootstrapOptions = {},
): Promise<RunningApplication> {
  const runtimeEnvironment = options.environment ?? environment;
  const logger =
    options.logger ??
    createApplicationLogger(runtimeEnvironment, 'server');
  const appModule = new AppModule(runtimeEnvironment, logger);
  const host = '0.0.0.0';
  const port = resolvePort(runtimeEnvironment);

  // El arranque no espera conexiones de DynamoDB ni de otros servicios externos.
  const server = appModule.application.listen(port, host, () => {
    logger.info('HTTP server listening.', {
      host,
      port,
      environment: runtimeEnvironment.nodeEnv,
      service: runtimeEnvironment.serviceName,
    });
  });

  server.on('error', (error: Error) => {
    logger.error('HTTP server error.', error);
    process.exitCode = 1;
  });

  if (options.registerSignalHandlers !== false) {
    registerShutdownHandlers(server, logger);
  }

  return { server, appModule };
}

export async function startServer(
  options: BootstrapOptions = {},
): Promise<Server> {
  const runningApplication = await bootstrap(options);

  return runningApplication.server;
}

if (require.main === module) {
  const logger = createApplicationLogger(environment, 'server');

  void bootstrap({ logger }).catch((error: unknown) => {
    logger.error('HTTP server failed to start.', error);
    process.exitCode = 1;
  });
}