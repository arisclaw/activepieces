import { createAction, Property } from '@activepieces/pieces-framework';
import { serviceNowAuth } from '../../common';
import axios from 'axios';

export const createRecord = createAction({
  name: 'create_record',
  displayName: 'Create Record',
  description: 'Creates a record in a ServiceNow table',
  props: {
    auth: serviceNowAuth,
    tableName: Property.ShortText({
      displayName: 'Table Name',
      description: 'The name of the table (e.g. incident, change_request)',
      required: true,
    }),
    data: Property.Object({
      displayName: 'Record Data',
      description: 'The fields to set on the new record (JSON)',
      required: true,
    }),
  },
  async run(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName, data } = context.propsValue;

    const response = await axios.post(
      `${instance_url}/api/now/table/${tableName}`,
      data,
      {
        auth: {
          username,
          password,
        },
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      }
    );

    return response.data.result;
  },
});
