import { createAction, Property } from '@activepieces/pieces-framework';
import { serviceNowAuth } from '../../common';
import axios from 'axios';

export const updateRecord = createAction({
  name: 'update_record',
  displayName: 'Update Record',
  description: 'Updates a record in a ServiceNow table',
  props: {
    auth: serviceNowAuth,
    tableName: Property.ShortText({
      displayName: 'Table Name',
      description: 'The name of the table (e.g. incident, change_request)',
      required: true,
    }),
    sysId: Property.ShortText({
      displayName: 'Sys ID',
      description: 'The unique sys_id of the record to update',
      required: true,
    }),
    data: Property.Object({
      displayName: 'Record Data',
      description: 'The fields to update on the record (JSON)',
      required: true,
    }),
  },
  async run(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName, sysId, data } = context.propsValue;

    const response = await axios.patch(
      `${instance_url}/api/now/table/${tableName}/${sysId}`,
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
