import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly config: ConfigService) {
    const baseUrl = config.get<string>('KEYCLOAK_BASE_URL');
    const realm = config.get<string>('KEYCLOAK_REALM');
    const audience = config.get<string>('KEYCLOAK_AUDIENCE');

    if (!baseUrl || !realm) {
      super({});
      return;
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      issuer: `${baseUrl}/realms/${realm}`,
      audience: audience ? audience.split(',') : undefined,
      algorithms: ['RS256'],
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: `${baseUrl}/realms/${realm}/protocol/openid-connect/certs`,
      }),
    });
  }

  validate(payload: unknown) {
    return payload;
  }
}
