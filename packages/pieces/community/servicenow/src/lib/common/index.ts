import { Property, PieceAuth } from '@activepieces/pieces-framework';

export const serviceNowAuth = PieceAuth.CustomAuth({
  description: 'Authenticate with your ServiceNow instance',
  props: {
    instance_url: Property.ShortText({
      displayName: 'Instance URL',
      description: 'The URL of your ServiceNow instance (e.g. https://dev12345.service-now.com)',
      required: true,
    }),
    username: Property.ShortText({
      displayName: 'Username',
      description: 'Your ServiceNow username',
      required: true,
    }),
    password: PieceAuth.SecretText({
      displayName: 'Password',
      description: 'Your ServiceNow password',
      required: true,
    }),
  },
  required: true,
});
