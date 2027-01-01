import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service.js';

describe('PrismaService', () => {
  let service: PrismaService;
  const getOrThrow = vi.fn();

  beforeEach(async () => {
    // Never reached: $connect and $disconnect are mocked below.
    getOrThrow.mockReturnValue('postgresql://test:test@localhost:5432/test');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaService,
        { provide: ConfigService, useValue: { getOrThrow } },
      ],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads the connection string from DATABASE_URL', () => {
    expect(service).toBeDefined();
    expect(getOrThrow).toHaveBeenCalledWith('DATABASE_URL');
  });

  it('connects when the module starts', async () => {
    const connect = vi.spyOn(service, '$connect').mockResolvedValue();

    await service.onModuleInit();

    expect(connect).toHaveBeenCalledOnce();
  });

  it('disconnects when the module stops', async () => {
    const disconnect = vi.spyOn(service, '$disconnect').mockResolvedValue();

    await service.onModuleDestroy();

    expect(disconnect).toHaveBeenCalledOnce();
  });
});
