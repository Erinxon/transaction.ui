import { isAxiosError } from 'axios';
import api from '../../api/axios';

export interface Passkey {
  credentialId: string;
  name: string;
  createdAt: string;
}

interface CredentialDescriptorJson extends Omit<PublicKeyCredentialDescriptor, 'id'> {
  id: string;
}

interface RegistrationOptionsJson extends Omit<PublicKeyCredentialCreationOptions, 'challenge' | 'user' | 'excludeCredentials'> {
  challenge: string;
  user: Omit<PublicKeyCredentialUserEntity, 'id'> & { id: string };
  excludeCredentials?: CredentialDescriptorJson[];
}

interface AssertionOptionsJson extends Omit<PublicKeyCredentialRequestOptions, 'challenge' | 'allowCredentials'> {
  challenge: string;
  allowCredentials?: CredentialDescriptorJson[];
}

export interface PasskeyLoginResponse {
  accessToken: string;
  refreshToken: string;
  requiresTwoFactor: boolean;
  message: string;
}

export type PasskeyLoginStage = 'options' | 'device' | 'verification';

export class PasskeyLoginError extends Error {
  readonly stage: PasskeyLoginStage;
  readonly httpStatus?: number;
  readonly errorName?: string;
  readonly hasNoHttpResponse: boolean;

  constructor(
    stage: PasskeyLoginStage,
    cause: unknown,
  ) {
    super('Passkey login failed.');
    this.name = 'PasskeyLoginError';
    this.stage = stage;
    this.httpStatus = isAxiosError(cause) ? cause.response?.status : undefined;
    this.hasNoHttpResponse = isAxiosError(cause) && !cause.response;
    this.errorName = cause instanceof Error ? cause.name : undefined;
  }
}

interface CredentialResponse {
  credentialId: string;
  name: string;
  createdAt: string;
}

interface CredentialEnvelope {
  credentialJson: string;
}

interface PasskeyRegistrationRequest extends CredentialEnvelope {
  name: string;
}

const fromBase64Url = (value: string): Uint8Array => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
};

const toBase64Url = (value: ArrayBuffer): string => {
  const bytes = new Uint8Array(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const assertWebAuthnAvailable = (): void => {
  if (!window.isSecureContext || !navigator.credentials || !window.PublicKeyCredential) {
    throw new Error('WebAuthn is unavailable in this browser or context.');
  }
};

const serializeCredential = (credential: PublicKeyCredential): string => {
  const clientExtensionResults = credential.getClientExtensionResults();

  if (credential.response instanceof AuthenticatorAttestationResponse) {
    const response = credential.response;
    return JSON.stringify({
      id: credential.id,
      rawId: toBase64Url(credential.rawId),
      type: credential.type,
      response: {
        attestationObject: toBase64Url(response.attestationObject),
        clientDataJSON: toBase64Url(response.clientDataJSON),
        transports: response.getTransports?.() ?? [],
      },
      clientExtensionResults,
    });
  }

  if (credential.response instanceof AuthenticatorAssertionResponse) {
    const response = credential.response;
    return JSON.stringify({
      id: credential.id,
      rawId: toBase64Url(credential.rawId),
      type: credential.type,
      response: {
        authenticatorData: toBase64Url(response.authenticatorData),
        clientDataJSON: toBase64Url(response.clientDataJSON),
        signature: toBase64Url(response.signature),
        userHandle: response.userHandle ? toBase64Url(response.userHandle) : null,
      },
      clientExtensionResults,
    });
  }

  throw new Error('Unsupported WebAuthn credential response.');
};

export const registerPasskey = async (
  name: string,
  onRequestBody?: (requestBody: PasskeyRegistrationRequest) => void,
): Promise<CredentialResponse> => {
  assertWebAuthnAvailable();
  const optionsResponse = await api.post<RegistrationOptionsJson>(
    '/auth/passkeys/registration-options',
    undefined,
    { withCredentials: true },
  );
  const options = optionsResponse.data;
  const publicKey: PublicKeyCredentialCreationOptions = {
    ...options,
    challenge: fromBase64Url(options.challenge),
    user: { ...options.user, id: fromBase64Url(options.user.id) },
    excludeCredentials: (options.excludeCredentials ?? []).map(({ id, ...descriptor }) => ({
      ...descriptor,
      id: fromBase64Url(id),
    })),
  };

  const credential = await navigator.credentials.create({ publicKey });
  if (!(credential instanceof PublicKeyCredential)) {
    throw new Error('No WebAuthn credential was created.');
  }

  const requestBody = { credentialJson: serializeCredential(credential), name };
  onRequestBody?.(requestBody);
  const saved = await api.post<CredentialResponse>(
    '/auth/passkeys/register',
    requestBody,
    { withCredentials: true },
  );
  return saved.data;
};

export const loginWithPasskey = async (): Promise<PasskeyLoginResponse> => {
  let stage: PasskeyLoginStage = 'device';

  try {
    assertWebAuthnAvailable();
    stage = 'options';
    const optionsResponse = await api.post<AssertionOptionsJson>(
      '/auth/passkeys/login/options',
      undefined,
      { withCredentials: true },
    );
    const options = optionsResponse.data;
    const publicKey: PublicKeyCredentialRequestOptions = {
      ...options,
      challenge: fromBase64Url(options.challenge),
      allowCredentials: (options.allowCredentials ?? []).map(({ id, ...descriptor }) => ({
        ...descriptor,
        id: fromBase64Url(id),
      })),
    };

    stage = 'device';
    const credential = await navigator.credentials.get({ publicKey });
    if (!(credential instanceof PublicKeyCredential)) {
      throw new Error('No WebAuthn credential was obtained.');
    }

    stage = 'verification';
    const login = await api.post<PasskeyLoginResponse>(
      '/auth/passkeys/login',
      { credentialJson: serializeCredential(credential) } satisfies CredentialEnvelope,
      { withCredentials: true },
    );
    return login.data;
  } catch (error) {
    throw new PasskeyLoginError(stage, error);
  }
};

export const getPasskeys = async (): Promise<Passkey[]> => {
  const response = await api.get<Passkey[]>('/auth/passkeys');
  return response.data;
};

export const deletePasskey = async (credentialId: string): Promise<void> => {
  await api.delete(`/auth/passkeys/${encodeURIComponent(credentialId)}`);
};
