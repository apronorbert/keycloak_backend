import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { randomBytes } from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  refresh_expires_in?: number;
  token_type: string;
  id_token?: string;
  scope?: string;
};

@Injectable()
export class AuthService {
  private readonly stateStore = new Map<string, number>();

  constructor(private readonly config: ConfigService) {}

  private get baseUrl() {
    return this.config.get<string>('KEYCLOAK_BASE_URL');
  }

  private get realm() {
    return this.config.get<string>('KEYCLOAK_REALM');
  }

  private get clientId() {
    return this.config.get<string>('KEYCLOAK_CLIENT_ID');
  }

  private get clientSecret() {
    return this.config.get<string>('KEYCLOAK_CLIENT_SECRET');
  }

  private get tokenUrl() {
    return `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
  }

  private get authUrl() {
    return `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/auth`;
  }

  private createState(): string {
    const state = randomBytes(16).toString('hex');
    this.stateStore.set(state, Date.now() + 5 * 60 * 1000);
    return state;
  }

  private consumeState(state?: string): void {
    if (!state) {
      throw new BadRequestException('Missing state');
    }

    const expiresAt = this.stateStore.get(state);
    if (!expiresAt || expiresAt < Date.now()) {
      throw new BadRequestException('Invalid or expired state');
    }

    this.stateStore.delete(state);
  }

  private async postForm<T>(url: string, data: Record<string, string>) {
    const body = new URLSearchParams(data);
    const response = await axios.post<T>(url, body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return response.data;
  }

  async loginWithPassword(dto: LoginDto): Promise<TokenResponse> {
    if (!this.baseUrl || !this.realm || !this.clientId) {
      throw new BadRequestException('Keycloak config is missing');
    }

    const payload: Record<string, string> = {
      grant_type: 'password',
      client_id: this.clientId,
      username: dto.username,
      password: dto.password,
    };

    if (this.clientSecret) {
      payload.client_secret = this.clientSecret;
    }

    return this.postForm<TokenResponse>(this.tokenUrl, payload);
  }

  async refreshToken(dto: RefreshDto): Promise<TokenResponse> {
    if (!this.baseUrl || !this.realm || !this.clientId) {
      throw new BadRequestException('Keycloak config is missing');
    }

    const payload: Record<string, string> = {
      grant_type: 'refresh_token',
      client_id: this.clientId,
      refresh_token: dto.refresh_token,
    };

    if (this.clientSecret) {
      payload.client_secret = this.clientSecret;
    }

    return this.postForm<TokenResponse>(this.tokenUrl, payload);
  }

  createSsoLoginUrl(redirectUri?: string) {
    if (!this.baseUrl || !this.realm || !this.clientId) {
      throw new BadRequestException('Keycloak config is missing');
    }

    const state = this.createState();
    const callback =
      redirectUri ?? this.config.get<string>('KEYCLOAK_REDIRECT_URI');

    if (!callback) {
      throw new BadRequestException('Missing redirect uri');
    }

    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: callback,
      response_type: 'code',
      scope: 'openid profile email',
      state,
    });

    return { url: `${this.authUrl}?${params.toString()}`, state };
  }

  async exchangeCodeForToken(code: string, state?: string, redirectUri?: string) {
    if (!this.baseUrl || !this.realm || !this.clientId) {
      throw new BadRequestException('Keycloak config is missing');
    }

    this.consumeState(state);

    const callback =
      redirectUri ?? this.config.get<string>('KEYCLOAK_REDIRECT_URI');
    if (!callback) {
      throw new BadRequestException('Missing redirect uri');
    }

    const payload: Record<string, string> = {
      grant_type: 'authorization_code',
      client_id: this.clientId,
      code,
      redirect_uri: callback,
    };

    if (this.clientSecret) {
      payload.client_secret = this.clientSecret;
    }

    return this.postForm<TokenResponse>(this.tokenUrl, payload);
  }
}
