import { createTrigger, TriggerStrategy, Property } from '@activepieces/pieces-framework';
import { serviceNowAuth } from '../../common';
import axios from 'axios';

export const updatedRecord = createTrigger({
  name: 'updated_record',
  displayName: 'Updated Record',
  description: 'Triggers when a record is updated',
  props: {
    auth: serviceNowAuth,
    tableName: Property.ShortText({
      displayName: 'Table Name',
      description: 'The name of the table (e.g. incident)',
      required: true,
    }),
  },
  type: TriggerStrategy.POLLING,
  async onEnable(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName } = context.propsValue;
    
    // Fetch latest updated record
    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params: {
          sysparm_limit: 1,
          sysparm_query: 'ORDERBYDESCsys_updated_on',
        },
        auth: {
          username,
          password,
        },
      }
    );
    
    const records = response.data.result || [];
    if (records.length > 0) {
       await context.store.put('lastFetchTime', records[0].sys_updated_on);
    }
  },
  async onDisable(context) {
    return;
  },
  async run(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName } = context.propsValue;
    const lastFetchTime = (await context.store.get<string>('lastFetchTime')) ?? '1970-01-01 00:00:00';

    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params: {
          sysparm_query: `sys_updated_on>${lastFetchTime}^ORDERBYsys_updated_on`,
          sysparm_limit: 10,
        },
        auth: {
          username,
          password,
        },
      }
    );

    const records = response.data.result || [];
    if (records.length > 0) {
      const newLastFetchTime = records[records.length - 1].sys_updated_on;
      await context.store.put('lastFetchTime', newLastFetchTime);
    }

    return records.map((record: any) => record);
  },
  async test(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName } = context.propsValue;

    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params: {
          sysparm_limit: 5,
          sysparm_query: 'ORDERBYDESCsys_updated_on',
        },
        auth: {
          username,
          password,
        },
      }
    );

    return response.data.result || [];
  },
  sampleData: {},
});
