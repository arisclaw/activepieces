import { createAction, Property } from '@activepieces/pieces-framework';
import { serviceNowAuth } from '../../common';
import axios from 'axios';

export const findRecord = createAction({
  name: 'find_record',
  displayName: 'Find Record',
  description: 'Searches for records in a ServiceNow table',
  props: {
    auth: serviceNowAuth,
    tableName: Property.ShortText({
      displayName: 'Table Name',
      description: 'The name of the table (e.g. incident, change_request)',
      required: true,
    }),
    query: Property.ShortText({
      displayName: 'Sysparm Query',
      description: 'The query to filter records (e.g. active=true^priority=1)',
      required: false,
    }),
    limit: Property.Number({
      displayName: 'Limit',
      description: 'Maximum number of records to return (default: 10)',
      required: false,
      defaultValue: 10,
    }),
    offset: Property.Number({
      displayName: 'Offset',
      description: 'Pagination offset (default: 0)',
      required: false,
      defaultValue: 0,
    }),
  },
  async run(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName, query, limit, offset } = context.propsValue;

    const params: Record<string, any> = {
      sysparm_limit: limit,
      sysparm_offset: offset,
      sysparm_query: query,
    };

    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params,
        auth: {
          username,
          password,
        },
        headers: {
          Accept: 'application/json',
        },
      }
    );

    return response.data.result;
  },
});
