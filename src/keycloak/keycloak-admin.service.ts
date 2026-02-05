import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import KcAdminClient from '@keycloak/keycloak-admin-client';

@Injectable()
export class KeycloakAdminService {
  private readonly client: KcAdminClient;
  private tokenExpiresAt = 0;

  constructor(private readonly config: ConfigService) {
    const baseUrl = this.config.get<string>('KEYCLOAK_BASE_URL');
    const realm = this.config.get<string>('KEYCLOAK_ADMIN_REALM');
    const targetRealm = this.config.get<string>('KEYCLOAK_REALM');

    this.client = new KcAdminClient({
      baseUrl,
      realmName: realm ?? targetRealm,
    });
  }

  private async ensureAuth() {
    const clientId = this.config.get<string>('KEYCLOAK_ADMIN_CLIENT_ID');
    const clientSecret = this.config.get<string>(
      'KEYCLOAK_ADMIN_CLIENT_SECRET',
    );

    if (!clientId || !clientSecret) {
      throw new Error('Missing Keycloak admin client credentials');
    }

    if (Date.now() < this.tokenExpiresAt - 5000) {
      return;
    }

    const token = await this.client.auth({
      grantType: 'client_credentials',
      clientId,
      clientSecret,
    });

    if (token?.expires_in) {
      this.tokenExpiresAt = Date.now() + token.expires_in * 1000;
    }
  }

  async getClient() {
    await this.ensureAuth();
    return this.client;
  }
}
